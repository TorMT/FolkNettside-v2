#!/usr/bin/env python3
"""Importer Siving-Mon V6-tillegget (holdegjenstander, skins, shiny, prestasjoner, lyd) inn i spillet.

Bruk:  python3 -I games/siving-mon/tools/import_v6.py <sti til utpakket v6-mappe>

Leser bare JSON, PNG og WAV fra tillegget (koden i tillegget kjøres ikke). Skriver:
  js/data/v6.js        HELD_ITEMS, SKINS, ACHIEVEMENTS, HIDDEN_ABILITIES, AUDIO
  assets/v6/...        ikoner, skins, shiny-sprites og lyd (WAV konverteres til MP3 med ffmpeg)
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent
OUT = GAME / 'assets' / 'v6'
# Tilleggets "formelark" er en holdegjenstand; spillet har allerede en Formelark (PP-gjenstand) med samme nøkkel.
HELD_RENAME = {'formelark': 'hjelpeark'}
HELD_NAME = {'hjelpeark': 'Innbundet formelark'}
BITRATE = {'music': '48k', 'cries': '40k', 'sfx': '40k'}


def js(name, value):
    return f'const {name} = {json.dumps(value, ensure_ascii=False, separators=(",", ":"))};\n'


def asset(path):
    """'v6/assets/skins/x.png' -> 'assets/v6/skins/x.png'"""
    return 'assets/v6/' + path.split('v6/assets/', 1)[1]


def mp3(src, dst, rate):
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', rate, str(dst)], check=True)


def main(v6):
    v6 = Path(v6)
    data = lambda n: json.loads((v6 / 'data' / n).read_text(encoding='utf-8'))
    held, skins, ach = data('held_items.json'), data('skins.json'), data('achievements.json')
    hidden, audio = data('hidden_abilities.json'), data('audio.json')

    if OUT.exists():
        shutil.rmtree(OUT)
    for sub in ['items', 'skins', 'shiny/front', 'shiny/back']:
        (OUT / sub).mkdir(parents=True, exist_ok=True)
        for f in sorted((v6 / 'assets' / sub).glob('*.png')):
            shutil.copy2(f, OUT / sub / f.name)

    held_out = {}
    for k, v in held.items():
        key = HELD_RENAME.get(k, k)
        held_out[key] = {'id': key, 'name': HELD_NAME.get(key, v['name']), 'description': v['description'], 'kind': v['kind'],
                         'value': v['value'], 'consumable': bool(v.get('consumable')), 'icon': asset(v['icon']), 'price': v['price']}
    skins_out = {k: {'id': k, 'name': v['name'], 'unlock': v['unlock'], 'sprite': asset(v['sprite']),
                     'frameWidth': v['frameWidth'], 'frameHeight': v['frameHeight']} for k, v in skins.items()}
    ach_out = {k: {'name': v['name'], 'description': v['description'], 'rewardSkin': v.get('rewardSkin')} for k, v in ach.items()}

    audio_out = {}
    for kind, entries in audio.items():
        audio_out[kind] = {}
        for key, path in entries.items():
            rel = Path(path.split('v6/', 1)[1]).with_suffix('.mp3')   # audio/music/x.mp3
            mp3(v6 / path.split('v6/', 1)[1], OUT / rel, BITRATE.get(kind, '40k'))
            audio_out[kind][key] = 'assets/v6/' + rel.as_posix()

    head = ('// GENERERT av tools/import_v6.py fra Siving-Mon V6-tillegget. Ikke rediger for hånd.\n'
            '// Prestasjonene er skjulte: menyen viser bare de som er låst opp, og antallet.\n')
    (GAME / 'js/data/v6.js').write_text(head + js('HELD_ITEMS', held_out) + js('SKINS', skins_out) + js('ACHIEVEMENTS', ach_out)
                                        + js('HIDDEN_ABILITIES', hidden) + js('AUDIO', audio_out), encoding='utf-8')
    n = sum(1 for _ in OUT.rglob('*') if _.is_file())
    print(f'{len(held_out)} holdegjenstander, {len(skins_out)} skins, {len(ach_out)} prestasjoner, {n} filer i assets/v6')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
