#!/usr/bin/env python3
"""Write Fylke, Kommune and Innland_km (only if over 1 km) on Norwegian dive sites. Safe to run again.

Usage: assign_norwegian_places.py Kommuner-M.geojson Fylker-M.geojson
Boundaries: https://github.com/robhop/fylker-og-kommuner (Kartverket, CC BY 4.0).
They stop at the coast, so a site at sea gets the nearest municipality. That is
a search aid, not a legal boundary. Needs: pip install shapely
"""
import json, math, re, sys
from pathlib import Path
from shapely import affinity
from shapely.geometry import Point, shape
from shapely.ops import unary_union

DATA = Path(__file__).resolve().parent.parent / "data" / "diving"
SAMI_FIRST = {"Gáivuotna": "Kåfjord", "Unjárga": "Nesseby", "Deatnu": "Tana", "Loabák": "Lavangen", "Snåase": "Snåsa",
              "Kárášjohka": "Karasjok", "Guovdageaidnu": "Kautokeino", "Raarvihke": "Røyrvik", "Aarborte": "Hattfjelldal",
              "Hábmer": "Hamarøy", "Dielddanuorri": "Tjeldsund"}

def norwegian(name):
    first = name.split(" - ")[0].strip()
    return SAMI_FIRST.get(first, first)

def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))["features"]

def main(municipality_path, county_path):
    counties = {f["properties"]["fylkesnummer"]: norwegian(f["properties"]["fylkesnavn"]) for f in load(county_path)}
    areas = [(counties[f["properties"]["kommunenummer"][:2]], norwegian(f["properties"]["kommunenavn"]), shape(f["geometry"]))
             for f in load(municipality_path)]
    by_name = {}
    for county, name, _ in areas:
        by_name.setdefault(name, set()).add(county)

    # Municipal borders cross land, so the distance to the sea is measured to the edge of the whole country.
    country = unary_union([area.buffer(1e-4) for _, _, area in areas])

    def inland_km(lat, lon, to_own_border):
        if to_own_border * 111.32 > 60:
            return 60
        point, squeeze = Point(lon, lat), math.cos(math.radians(lat))
        near = country.boundary.intersection(point.buffer(1.2))
        return affinity.scale(near, squeeze, 1, origin=(lon, lat)).distance(point) * 111.32 if not near.is_empty else 60

    def nearest(lat, lon):
        if lat > 73:
            return "Svalbard", None, 0
        point, squeeze, best = Point(lon, lat), math.cos(math.radians(lat)), None
        for county, name, area in areas:
            west, south, east, north = area.bounds
            if not (west - 3 < lon < east + 3 and south - 1.5 < lat < north + 1.5):
                continue
            if area.contains(point):
                inland = affinity.scale(area.boundary, squeeze, 1, origin=(lon, lat)).distance(point)
                return county, name, inland_km(lat, lon, inland)
            distance = affinity.scale(area, squeeze, 1, origin=(lon, lat)).distance(point)
            if best is None or distance < best[0]:
                best = (distance, county, name)
        return (*best[1:], 0) if best else (None, None, 0)

    def from_text(text):
        for word in re.split(r"[,/()]", text or ""):
            word = word.strip()
            if word in counties.values():
                return word
            if len(by_name.get(word, ())) == 1:
                return next(iter(by_name[word]))
        for county, places in (("Trøndelag", "trondheim|trøndelag|munkholmen|flakk|gaulosen|bessaker|stokkøya"),
                               ("Møre og Romsdal", "fosnavåg"), ("Telemark", "langesund")):
            if re.search(places, text or "", re.I):
                return county
        return None

    for path in sorted(DATA.glob("*.geojson")):
        raw = path.read_text(encoding="utf-8")
        data = json.loads(raw)
        style = next(s for s in ({"separators": (",", ":")}, {"indent": 1}, {"indent": 2})
                     if json.dumps(data, ensure_ascii=False, **s) == raw.rstrip("\n"))
        for feature in data["features"]:
            p = feature["properties"]
            if not re.fullmatch("norge|norway", str(p.get("Land") or "Norge").strip(), re.I):
                continue
            kept = p.get("Fylke"), p.get("Kommune")
            p.pop("Fylke", None)
            p.pop("Kommune", None)
            p.pop("Innland_km", None)
            inland = 0
            if feature.get("geometry"):
                lon, lat = feature["geometry"]["coordinates"][:2]
                county, name, inland = nearest(lat, lon)
            elif kept[0] in by_name.get(kept[1], ()):
                county, name = kept  # No map point: a municipality set by hand is kept.
            else:
                county, name = from_text(p.get("Område")), None
            if county:
                p["Fylke"] = county
            if name:
                p["Kommune"] = name
            if inland > 1:
                p["Innland_km"] = round(inland, 1)
        path.write_text(json.dumps(data, ensure_ascii=False, **style) + raw[len(raw.rstrip("\n")):], encoding="utf-8")

if __name__ == "__main__":
    main(*sys.argv[1:3])
