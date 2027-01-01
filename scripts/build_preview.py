#!/usr/bin/env python3
"""Create a cache-busted static deployment tree for GitHub Pages."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / ".deploy"
COPY_DIRS = ("assets", "src", "config", "data", "examples", "games", "proff")
COPY_FILES = ("index.html", "sw.js", "manifest.webmanifest")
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

# Use without a net (sw.js, docs/OFFLINE.md). The build lists what the worker stores at
# install ("shell") and the groups a visitor can choose to save.
SHELL_DATA = (
    "config/site.json", "config/ntnu-display-names.json", "config/ntnu-course-visibility.json",
    "data/content-manifest.json", "data/demo-model.json", "data/gunnerus-model.json",
    "data/projects.json", "data/updates.json", "data/ntnu-autocatalog.json",
    "manifest.webmanifest", "assets/icons/icon-192.png", "assets/icons/icon-512.png",
    "assets/icons/apple-touch-180.png",
)
# Loaded on demand, but needed to choose what to save.
SHELL_MODULES = ("src/settings/offline-panel.js", "src/settings/offline-store.js")
# Parts of the site that are not tools: they are kept when visited, not saved as a group.
NOT_TOOLS = ("src/dykking/", "src/diverse/", "src/games/", "src/verksted/", "src/utveksling/", "src/settings/offline-")


def local_file(output: Path, base: Path, reference: str) -> str | None:
    """A literal reference as a ./-free address relative to the site, with its query."""
    path, _, query = reference.partition("#")[0].partition("?")
    target = (base / path).resolve()
    if not path or not target.is_file() or not target.is_relative_to(output):
        return None
    return target.relative_to(output).as_posix() + ("?" + query if query else "")


def closure(output: Path, entries: list[str], skip: tuple[str, ...] = ()) -> set[str]:
    """The entries and everything their literal imports and new URL() calls reach."""
    audit = __import__("runpy").run_path(str(ROOT / "scripts" / "audit_preview_links.py"))
    seen: set[str] = set()
    queue = list(entries)
    while queue:
        item = queue.pop()
        name = item.partition("?")[0]
        if item in seen or name.startswith(skip):
            continue
        seen.add(item)
        if not name.endswith((".js", ".mjs")) or name.startswith("src/vendor/pyodide/"):
            continue
        text = (output / name).read_text(encoding="utf-8")
        for reference in audit["static_js_references"](text):
            found = local_file(output, (output / name).parent, reference)
            if found:
                queue.append(found)
    return seen


def with_vendor_folders(output: Path, files: set[str]) -> set[str]:
    """A vendor wrapper (src/vendor/x-runtime.js or x.js) loads its folder by computed names."""
    names = {item.partition("?")[0] for item in files}
    result = set(files)
    for name in names:
        match = re.fullmatch(r"src/vendor/([a-z0-9]+?)(?:-runtime)?\.js", name)
        if match and (output / "src/vendor" / match.group(1)).is_dir():
            for path in (output / "src/vendor" / match.group(1)).rglob("*"):
                relative = path.relative_to(output).as_posix()
                if path.is_file() and relative not in names:
                    result.add(relative)
    return result


def offline_files(output: Path, version: str) -> dict:
    output = output.resolve()
    index = (output / "index.html").read_text(encoding="utf-8")
    shell = {url[2:] for url in static_module_urls(output)}
    shell.add(f"src/app.js?v={version}")
    shell.update(f"{name}?v={version}" for name in SHELL_MODULES)
    shell.update(url[2:] for url in re.findall(r'href="(\./assets/[^"]+\.css[^"]*)"', index))
    shell.update(name for name in SHELL_DATA if (output / name).is_file())

    stamp = f"?v={version}"
    tools = closure(output, [f"src/app.js{stamp}"], NOT_TOOLS)
    # The Python core: its worker and runtime load these by computed names.
    tools.add(f"src/viewers/python-runtime-init.py{stamp}")
    tools.update(path.relative_to(output).as_posix() for path in (output / "src/vendor/pyodide").rglob("*")
                 if path.is_file() and path.suffix != ".md")
    tools = with_vendor_folders(output, tools)
    tools.update(path.relative_to(output).as_posix() for folder in ("examples", "data/engineering")
                 for path in (output / folder).rglob("*") if path.is_file())
    tools.add("data/periodic-table.json")
    # Pictures the pages show, and the example board of the gerber viewer (not the file downloads).
    tools.update(path.relative_to(output).as_posix() for path in (output / "assets/engineering").rglob("*") if path.is_file())
    tools.update(path.relative_to(output).as_posix() for path in (output / "assets/scenes").glob("*.webp")
                 if not path.name.startswith("dykking-"))
    gerber = output / "src/engineering/gerber-viewer.js"
    for reference in re.findall(r'src:\s*"(\./assets/[^"?#]+\.zip)"', gerber.read_text(encoding="utf-8")):
        found = local_file(output, output, reference)
        if found:
            tools.add(found)

    builds = [path.relative_to(output).as_posix() for path in (output / "assets/builds").rglob("*") if path.is_file()]
    pages = [f"src/projects/project-scene.js{stamp}", f"src/home/home-page.js{stamp}",
             f"src/verksted/verksted-page.js{stamp}"]
    projects = closure(output, builds + pages)
    data = (output / "data/projects.json").read_text(encoding="utf-8")
    for reference in re.findall(r'"(\./assets/[^"?#]+\.(?:glb|webp|png|jpe?g|svg))"', data):
        found = local_file(output, output, reference)
        if found:
            projects.add(found)
    projects.update(path.relative_to(output).as_posix() for pattern in ("models/*.glb", "scenes/*.webp")
                    for path in (output / "assets").glob(pattern)
                    if not path.name.startswith(("dykking-", "munin-")))
    projects = with_vendor_folders(output, projects)

    def listed(files: set[str]) -> list[list]:
        rows = []
        for item in sorted(files):
            body = (output / item.partition("?")[0]).read_bytes()
            rows.append([item, len(body), hashlib.sha256(body).hexdigest()[:16]])
        return rows

    return {
        "build": version,
        "shell": listed(shell),
        "groups": {"tools": {"files": listed(tools - shell)}, "projects": {"files": listed(projects - shell)}},
    }


def add_offline(output: Path, version: str, enabled: bool | None = None) -> None:
    """Switch the service worker on, or ship the one that removes itself (config/offline.json)."""
    if enabled is None:
        enabled = json.loads((ROOT / "config/offline.json").read_text(encoding="utf-8")).get("enabled") is True
    worker = output / "sw.js"
    text = worker.read_text(encoding="utf-8")
    for marker in ('const BUILD="dev";', "const ENABLED=true;"):
        if text.count(marker) != 1:
            raise ValueError(f"sw.js must contain {marker} once")
    text = text.replace('const BUILD="dev";', f"const BUILD={json.dumps(version)};")
    if not enabled:
        worker.write_text(text.replace("const ENABLED=true;", "const ENABLED=false;"), encoding="utf-8")
        return
    worker.write_text(text, encoding="utf-8")
    index = output / "index.html"
    html = index.read_text(encoding="utf-8")
    index.write_text(html.replace("</head>", f'<meta name="folk-offline" content="{version}">\n</head>', 1),
                     encoding="utf-8")
    (output / "offline-files.json").write_text(
        json.dumps(offline_files(output, version), separators=(",", ":")), encoding="utf-8")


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


def build(version: str, output: Path, offline: bool | None = None) -> None:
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

    add_offline(output, version, offline)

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
