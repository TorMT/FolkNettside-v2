#!/usr/bin/env python3
"""Create a cache-busted static deployment tree for GitHub Pages."""

from __future__ import annotations

import argparse
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / ".deploy"
COPY_DIRS = ("assets", "src", "config", "data", "examples", "games", "proff")
COPY_FILES = ("index.html",)
# Explicit allowlist: never publish the complete scripts/ source tree.
PUBLIC_SCRIPT_FILES = ("scripts/fusion_export_folknet.py",)

STATIC_IMPORT = re.compile(
    r'(?P<prefix>(?:from\s*|import\s*\(\s*)["\'])(?P<path>\.{1,2}/[^"\']+?\.js)(?P<suffix>["\'])'
)
WORKER_URL = re.compile(
    r'(?P<prefix>new\s+URL\(\s*["\'])(?P<path>\.{1,2}/[^"\']+?\.js)(?P<suffix>["\']\s*,\s*import\.meta\.url\s*\))'
)

def with_version(path: str, version: str) -> str:
    if "?v=" in path:
        return path
    separator = "&" if "?" in path else "?"
    return f"{path}{separator}v={version}"

def stamp_js(text: str, version: str) -> str:
    def replace(match: re.Match[str]) -> str:
        return f"{match.group('prefix')}{with_version(match.group('path'), version)}{match.group('suffix')}"
    text = STATIC_IMPORT.sub(replace, text)
    text = WORKER_URL.sub(replace, text)
    return text

def stamp_index(text: str, version: str) -> str:
    text = re.sub(
        r'(<script\s+type="module"\s+src=")(\./src/app\.js)(?=")',
        lambda m: m.group(1) + with_version(m.group(2), version),
        text,
    )
    # Version every locally served stylesheet, not only style.css. Otherwise
    # updated CAD/viewer/mobile CSS can stay stale after a Pages deployment.
    text = re.sub(
        r'(<link\s+rel="stylesheet"\s+href=")(\./assets/[^"?#]+\.css)(?=")',
        lambda m: m.group(1) + with_version(m.group(2), version),
        text,
    )
    return text

# Static `import ... from "./x.js?v=..."` and bare `import "./x.js?v=..."` in stamped output.
# Dynamic import() is deliberately not matched: those modules are loaded on demand.
PRELOAD_IMPORT = re.compile(
    r'(?:^|[;\n}])\s*(?:import|export)\s*(?:[^"\';()]*?\bfrom\s*)?["\'](?P<path>\.{1,2}/[^"\']+?\.js(?:\?[^"\']*)?)["\']'
)

def static_module_urls(output: Path, entry: str = "src/app.js") -> list[str]:
    """Every module the entrypoint imports statically, as ./-relative URLs with their query.

    The browser otherwise discovers the ~200 modules level by level (four network round
    trips on this app). Listing them as modulepreload links lets it fetch them all at once.
    A preload only helps when its URL is exactly the one the importing module resolves to,
    so the version query is kept as written in the stamped files.
    """
    root = output.resolve()
    seen: dict[str, str] = {}
    queue = [entry]
    while queue:
        relative = queue.pop()
        text = (root / relative).read_text(encoding="utf-8")
        for match in PRELOAD_IMPORT.finditer(text):
            path, _, query = match.group("path").partition("?")
            target = ((root / relative).parent / path).resolve()
            if not target.is_file() or not target.is_relative_to(root):
                continue
            key = target.relative_to(root).as_posix()
            if key not in seen:
                seen[key] = "./" + key + ("?" + query if query else "")
                queue.append(key)
    return [seen[key] for key in sorted(seen)]

def add_modulepreload(index_text: str, urls: list[str]) -> str:
    """Insert modulepreload links before the entry module script. Idempotent."""
    if 'rel="modulepreload"' in index_text or not urls:
        return index_text
    links = "".join(f'<link rel="modulepreload" href="{url}">\n' for url in urls)
    marker = re.search(r'<script\s+type="module"\s+src="\./src/app\.js[^"]*"', index_text)
    if not marker:
        raise ValueError("index.html has no ./src/app.js module script to preload for")
    return index_text[:marker.start()] + links + index_text[marker.start():]

def validate_sources_for_publish() -> None:
    """Do not copy sensitive filenames or follow symlinks into the public site."""
    import runpy
    check = runpy.run_path(str(ROOT / "scripts" / "audit_public_assets.py"))["resource_violations"]
    for name in COPY_FILES + COPY_DIRS + PUBLIC_SCRIPT_FILES:
        source = ROOT / name
        if source.is_symlink():
            raise ValueError(f"Refusing symbolic link in public source: {name}")
        if not source.exists():
            raise FileNotFoundError(f"Missing public source: {name}")
        paths = source.rglob("*") if source.is_dir() else [source]
        for path in paths:
            relative = path.relative_to(ROOT).as_posix()
            if path.is_symlink():
                raise ValueError(f"Refusing symbolic link in public source: {relative}")
            if path.is_file():
                violations = check(relative)
                if violations:
                    raise ValueError(f"Refusing private/secret-like public file: {relative} ({', '.join(violations)})")


def build(version: str, output: Path) -> None:
    output = output.absolute()
    if not version or any(c in version for c in "\r\n"):
        raise ValueError("Build version must be a non-empty, single-line identifier")
    if output.is_symlink() or output == ROOT or ROOT.is_relative_to(output):
        raise ValueError("Unsafe Pages build destination")
    if any(output == ROOT / name or output.is_relative_to(ROOT / name) for name in COPY_DIRS):
        raise ValueError("Cannot build inside a public source directory")
    if output.exists():
        if not output.is_dir() or (any(output.iterdir()) and not (output / "build.txt").is_file()):
            raise ValueError("Refusing to overwrite an unmarked nonempty directory")
    validate_sources_for_publish()
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)

    for filename in COPY_FILES:
        shutil.copy2(ROOT / filename, output / filename)

    # Fusion script downloads must resolve on Pages, while SiteUpdater,
    # internal security checks and any future private scripts stay excluded.
    for filename in PUBLIC_SCRIPT_FILES:
        dest = output / filename
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / filename, dest)

    for dirname in COPY_DIRS:
        shutil.copytree(ROOT / dirname, output / dirname)

    for path in (output / "src").rglob("*.js"):
        path.write_text(stamp_js(path.read_text(encoding="utf-8"), version), encoding="utf-8")

    index = output / "index.html"
    index.write_text(
        add_modulepreload(stamp_index(index.read_text(encoding="utf-8"), version), static_module_urls(output)),
        encoding="utf-8",
    )

    # A clean copy is not sufficient: reject missing locally reachable
    # CSS, JS, worker, image and other static asset references before publish.
    # External URLs, computed JS imports and NTNU course file URLs remain
    # outside this offline check.
    import runpy
    audit = runpy.run_path(str(ROOT / "scripts" / "audit_preview_links.py"))["audit_preview_links"]
    problems = audit(output)
    if problems:
        raise ValueError("Broken local links in Pages preview:\n" + "\n".join(problems[:20]))

    (output / "build.txt").write_text(version + "\n", encoding="utf-8")
    (output / ".nojekyll").write_text("", encoding="utf-8")

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", required=True)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()
    output = args.output if args.output.is_absolute() else ROOT / args.output
    build(args.version.strip(), output)
    print(f"Built {output.relative_to(ROOT)} with version {args.version}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
