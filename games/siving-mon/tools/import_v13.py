#!/usr/bin/env python3
"""V13: nye artsnavn (med kompatibilitet), avlsgrupper og personligheter → js/data/v13.js.
Kilde: Siving-Mon_V13-V16/packs/V13/data (brukerens pakke, ikke i repoet)."""
import csv, json, sys
from pathlib import Path
src = Path(sys.argv[1]); root = Path(__file__).resolve().parents[1]
names, family = {}, {}
for r in csv.DictReader(open(src / 'name-map.csv', encoding='utf-8')):
    names[r['id']] = [r['old_name'], r['new_name']]; family[r['id']] = int(r['family'])
groups = {str(g['family']): g['group'] for g in json.load(open(src / 'breeding-groups.json', encoding='utf-8'))}
presets = json.load(open(src / 'personality-presets.json', encoding='utf-8'))['presets']
assert len(names) == 139 and len(set(v[1] for v in names.values())) == 139, 'nye navn må være unike'
out = {'names': names, 'family': family, 'groups': groups, 'presets': [{'id': p['id'], 'label': p['label']} for p in presets]}
(root / 'js/data/v13.js').write_text('// GENERERT av tools/import_v13.py (V13: navn, avlsgrupper, personligheter). Ikke rediger for hånd.\nconst V13 = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(names), 'arter,', len(set(family.values())), 'familier,', len(presets), 'personligheter')
