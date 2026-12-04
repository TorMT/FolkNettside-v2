#!/usr/bin/env python3
"""Importer deler av Siving-Mon V7-tillegget og Kreativt tillegg inn i spillet.

Bruk:  python3 -I games/siving-mon/tools/import_v7.py <utpakket v7-mappe> <utpakket creative-mappe>

Leser bare JSON og PNG (koden i tilleggene kjøres ikke). Skriver:
  js/data/v7.js        FOLLOWERS (følgesvenn-atlas), FRIENDSHIP (vennskapsregler), DEX_FLAVOR, CREATIVE_EVENTS
  assets/v7/           followers.png og followers_shiny.png
Bare det som er koblet inn i spillet tas med: følgesvenner, vennskap, Dex-tekster og byhendelser uten kamp.
"""
import json
import shutil
import sys
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent
OUT = GAME / 'assets' / 'v7'
TOWNS = ['mannhullet', 'hc', 'smorekoppen', 'omega', 'berg', 'aarhonen', 'nabla', 'abakus']
# Tilleggets områdenavn -> spillets regioner (regionAt)
AREA = {'tyholttarnet': ['tyholt'], 'oya': ['stolavs'], 'janus': ['bakklandet'], 'rapido': TOWNS, 'sit_kiosk': TOWNS}
# Vilkår spillet kan sjekke. Hendelser med andre vilkår (vær) tas ikke med ennå.
WHEN_OK = {'time', 'skin', 'achievementNotUnlocked', 'postgame'}


def js(name, value):
    return f'const {name} = {json.dumps(value, ensure_ascii=False, separators=(",", ":"))};\n'


def line(s):
    speaker, sep, text = s.partition(': ')
    return [speaker, text] if sep and len(speaker) <= 40 else s


def main(v7, creative):
    v7, creative = Path(v7), Path(creative)
    vdata = lambda n: json.loads((v7 / 'data' / n).read_text(encoding='utf-8'))
    cdata = lambda n: json.loads((creative / 'data' / n).read_text(encoding='utf-8'))

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    for f in ['followers.png', 'followers_shiny.png']:
        shutil.copy2(v7 / 'assets' / f, OUT / f)

    fol = vdata('followers.json')
    followers = {'normal': 'assets/v7/followers.png', 'shiny': 'assets/v7/followers_shiny.png',
                 'species': {k: {'x': v['x'], 'y': v['y'], 'w': v['width'], 'h': v['height'], 'frames': v['frames'],
                                 'dirs': v['directions'], 'ms': v['frameMs'], 'anchor': v['anchor']} for k, v in fol['species'].items()}}
    fr = vdata('friendship.json')
    friendship = {k: fr[k] for k in ['max', 'start', 'starter', 'tradeReset', 'walkSteps', 'walkDailyCap', 'tiers', 'gains']}
    friendship['preferences'] = {k: {'place': v.get('place'), 'reaction': v.get('reaction')} for k, v in fr.get('preferences', {}).items()}

    flavor = cdata('dex_flavor.json')
    events = []
    for e in cdata('world_events.json'):
        when = e.get('when') or {}
        if e['action'] not in ('ambient', 'optional_dialogue') or not set(when) <= WHEN_OK:
            continue
        regions = sorted({r for a in e['areas'] for r in AREA.get(a, [a])})
        events.append({'id': e['id'], 'regions': regions, 'when': when, 'optional': e['action'] == 'optional_dialogue',
                       'lines': [line(s) for s in e['dialogue']]})

    head = ('// GENERERT av tools/import_v7.py fra Siving-Mon V7-tillegget og Kreativt tillegg. Ikke rediger for hånd.\n')
    (GAME / 'js/data/v7.js').write_text(head + js('FOLLOWERS', followers) + js('FRIENDSHIP', friendship) + js('DEX_FLAVOR', flavor)
                                        + js('CREATIVE_EVENTS', events), encoding='utf-8')
    print(f'{len(followers["species"])} følgesvenner, {len(flavor)} Dex-tekster, {len(events)} byhendelser')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
