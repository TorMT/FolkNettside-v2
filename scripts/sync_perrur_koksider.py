#!/usr/bin/env python3
"""Read perrur's public list of study sites and store it as reviewed-shape JSON.

Only two fixed public files are fetched. The JavaScript is parsed as text and
never executed. Descriptions, ratings and classes are perrur's own; the V2 page
credits him. The file is rewritten only when the list itself has changed.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener

SOURCES = {
    "active": ("https://perrur.folk.ntnu.no/script.js", "pages"),
    "closed": ("https://perrur.folk.ntnu.no/graveyard.js", "graveyardPages"),
}
MAX_BYTES = 1_000_000
USERNAME = re.compile(r"[a-z][a-z0-9_-]{1,19}")
STRING = r"(?:`([^`]*)`|\"((?:[^\"\\]|\\.)*)\"|'((?:[^'\\]|\\.)*)')"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError("Unexpected redirect")


def fetch(url):
    request = Request(url, headers={"User-Agent": "FolkNettside-v2 monthly list sync"})
    with build_opener(NoRedirect).open(request, timeout=30) as response:
        data = response.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Source file is too large")
    return data.decode("utf-8")


def text_field(block, key, required=True):
    match = re.search(rf"\b{key}\s*:\s*{STRING}", block)
    if not match:
        if required:
            raise ValueError(f"Missing {key}")
        return ""
    return " ".join(next(g for g in match.groups() if g is not None).split())


def number_field(block, key):
    # Strings are removed first so a description can never supply a number.
    match = re.search(rf"\b{key}\s*:\s*(\d+(?:\.\d+)?)", re.sub(STRING, '""', block))
    if not match:
        raise ValueError(f"Missing {key}")
    value = float(match.group(1))
    return int(value) if value.is_integer() else value


def parse_list(source, variable, status):
    start = re.search(rf"\bconst\s+{variable}\s*=\s*\[", source)
    if not start:
        raise ValueError(f"List {variable} not found")
    token = re.compile(rf"{STRING}|[{{}}\]]")
    items, opened, position = [], None, start.end()
    while True:
        match = token.search(source, position)
        if not match:
            raise ValueError("List is not closed")
        position, char = match.end(), match.group(0)
        if char == "{":
            if opened is not None:
                raise ValueError("Nested object in list")
            opened = position
        elif char == "}":
            items.append(source[opened:match.start()])
            opened = None
        elif char == "]" and opened is None:
            break
    result = []
    for block in items:
        title = text_field(block, "title")
        username = title.lower()
        rating, year = number_field(block, "rating"), number_field(block, "year")
        if not USERNAME.fullmatch(username):
            raise ValueError(f"Unexpected user name {title!r}")
        if not 0 <= rating <= 10 or not 0 <= year <= 99:
            raise ValueError(f"Value out of range for {title}")
        result.append({
            "name": title, "username": username, "status": status,
            "specialization": text_field(block, "specialization", False)[:100],
            "cohort": str(year), "rating": rating,
            "description": text_field(block, "description", False)[:1500],
        })
    return result


def build(active_source, closed_source):
    items = parse_list(active_source, SOURCES["active"][1], "active")
    seen = {item["username"] for item in items}
    items += [i for i in parse_list(closed_source, SOURCES["closed"][1], "closed")
              if i["username"] not in seen]
    names = [item["username"] for item in items]
    if len(names) != len(set(names)):
        raise ValueError("Duplicate user name in list")
    return sorted(items, key=lambda item: item["username"])


def guard(old, new):
    """A broken page must not empty the published directory."""
    if len(new) < 10 or (old and len(new) < 0.7 * len(old)):
        raise ValueError(f"List shrank from {len(old)} to {len(new)}; not updating")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("data/diverse/kok-perrur.json"))
    args = parser.parse_args(argv)
    old = json.loads(args.output.read_text("utf-8"))["items"] if args.output.exists() else []
    new = build(*(fetch(SOURCES[key][0]) for key in ("active", "closed")))
    guard(old, new)
    before, after = ({i["username"]: i for i in rows} for rows in (old, new))
    print("New:", ", ".join(sorted(after.keys() - before.keys())) or "none")
    print("Removed:", ", ".join(sorted(before.keys() - after.keys())) or "none")
    print("Changed:", ", ".join(sorted(k for k in after.keys() & before.keys()
                                       if after[k] != before[k])) or "none")
    if old == new:
        print("No change; file left as is.")
        return 0
    args.output.write_text(json.dumps({
        "schemaVersion": 1, "source": "perrur.folk.ntnu.no",
        "sourceUrl": "https://perrur.folk.ntnu.no/",
        "changedOn": dt.date.today().isoformat(), "items": new,
    }, ensure_ascii=False, indent=2) + "\n", "utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
