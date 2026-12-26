#!/usr/bin/env python3
"""Add an approved "Meld inn en folk-side" issue to data/diverse/kok-ntnu.json.

The issue text comes from the public, so it is read from the event file as data,
checked field by field and never passed to a shell.
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

REGISTER = Path("data/diverse/kok-ntnu.json")
USERNAME = re.compile(r"[a-z][a-z0-9_-]{1,19}")
CODES = {
    "Marin teknikk": "MTMART", "Maskin- og energiteknologi": "MTMASKIN",
    "Fysikk og matematikk": "MTFYMA", "Kjemi og bioteknologi": "MTKJ",
    "Kjemi, realfag": "KJEMI", "Annet": "",
}
PLAIN = {
    "Bygg- og miljøteknikk", "Datateknologi", "Elektronisk systemdesign", "Energi og miljø",
    "Industriell økonomi", "Kybernetikk og robotikk", "Materialteknologi", "Nanoteknologi",
}


def fields(body):
    parts = re.split(r"^### (.+?)\s*$", body.replace("\r", ""), flags=re.M)
    values = {}
    for key, value in zip(parts[1::2], parts[2::2]):
        value = " ".join(value.split())
        values.setdefault(key.strip(), "" if value == "_No response_" else value)
    return values


def entry(body):
    form = fields(body)
    username = form.get("Brukernavn", "").lower()
    username = re.sub(r"^https?://", "", username).rstrip("/")
    username = re.sub(r"\.folk\.ntnu\.no$|^folk\.ntnu\.no/", "", username)
    if not USERNAME.fullmatch(username):
        raise ValueError("Ugyldig brukernavn")
    study = form.get("Studie", "")
    if study not in CODES and study not in PLAIN:
        raise ValueError("Ukjent studie")
    cohort = form.get("Klasse", "")
    if cohort and not re.fullmatch(r"(?:20)?\d{2}", cohort):
        raise ValueError("Klasse må være to siffer")
    rating = form.get("Mengde fagstoff", "")
    if rating != "Vet ikke" and not re.fullmatch(r"\d|10", rating):
        raise ValueError("Ugyldig rating")
    return {
        "name": username.capitalize(), "username": username, "type": "student",
        "url": f"https://{username}.folk.ntnu.no/", "study": CODES.get(study, study),
        "specialization": "", "cohort": cohort[-2:],
        "rating": None if rating == "Vet ikke" else int(rating), "ratingScale": 10,
        "description": form.get("Hva finnes på siden?", "")[:300],
    }


def known(directory):
    names = set()
    for file in ("kok-sites.json", "kok-perrur.json", "kok-ntnu.json"):
        for item in json.loads((directory / file).read_text("utf-8"))["items"]:
            names.add((item.get("username") or item["name"]).lower())
    return names


def main():
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text("utf-8"))
    try:
        item = entry(event["issue"]["body"] or "")
        if item["username"] in known(REGISTER.parent):
            raise ValueError("Siden står i registeret fra før")
    except ValueError as error:
        print(f"::error::{error}")
        return 1
    register = json.loads(REGISTER.read_text("utf-8"))
    register["items"].append(item)
    REGISTER.write_text(json.dumps(register, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"La til {item['username']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
