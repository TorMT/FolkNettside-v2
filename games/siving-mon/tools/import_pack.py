#!/usr/bin/env python3
"""Importer Siving-Mon-assetpakken (V5) inn i spillet.

Bruk:  python3 -I games/siving-mon/tools/import_pack.py <sti til utpakket Siving-Mon_Assetpakke>

Leser bare JSON og PNG fra pakken (koden i pakken kjøres ikke). Skriver:
  js/data/pack.js       typer, typekart, evner, angrep, arter, feltmanualer (pakkens V4-regler)
  js/data/anim-data.js  animasjonsmanifestet (V5) for kamp, gange, effekter og miljø
  js/anim.js            pakkens presentasjonsmotor (SivingAnimationV5), uendret
  assets/...            bildene spillet bruker (ikke referansearkene)
Pakkens gym-ID-er oversettes: gym_nabla -> gym7 (Nabla), gym7 -> gym8 (Abakus), som i historiebibelen.
"""
import json
import shutil
import sys
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent
BADGE = {'gym_nabla': 'gym7', 'gym7': 'gym8'}
STATUS = {
    'poison': {'name': 'forgiftet', 'short': 'GFT', 'color': '#a855f7'},
    'burn': {'name': 'brent', 'short': 'BRN', 'color': '#f97316'},
    'paralysis': {'name': 'lammet', 'short': 'LAM', 'color': '#facc15'},
    'frost': {'name': 'frosset', 'short': 'FRS', 'color': '#7dd3fc'},
    'confusion': {'name': 'forvirret', 'short': 'FOR', 'color': '#ec4899'},
}
STAT_NAMES = {'hp': 'HP', 'atk': 'angrep', 'def': 'forsvar', 'spatk': 'spesialangrep', 'spdef': 'spesialforsvar', 'spd': 'fart'}
SPECIES_KEEP = ['id', 'name', 'type', 'types', 'base', 'baseSpecial', 'ability', 'role', 'attributes', 'learn', 'evo', 'family',
                'stage', 'stages', 'catchRate', 'xp', 'legendary', 'rare', 'signature', 'startingMoves', 'fieldCompatible', 'color', 'motif']
MOVE_KEEP = ['name', 'type', 'power', 'acc', 'pp', 'category', 'priority', 'target', 'critRate', 'effect', 'heal', 'description',
             'fieldTechnique', 'signatureOf', 'hitCount']
ASSET_DIRS = ['monsters/front', 'monsters/back', 'animations/monsters', 'animations/effects', 'animations/environment', 'overworld',
              'tiles', 'buildings', 'landmarks', 'effects', 'backgrounds', 'items']


def js(name, value):
    return f'const {name} = {json.dumps(value, ensure_ascii=False, separators=(",", ":"))};\n'


HOOKS = ('const HOOKS={damageFactor:()=>1,defenseFactor:()=>1,directHit:(a,d,m,r)=>r.amount,accuracy:(a,m)=>m.acc,'
         'orderBonus:()=>0,speedFactor:()=>1,blocksConfusion:()=>false,endTurn:()=>0};\n')
# Krokpunkter i pakkens regler (V6-integrasjonen: holdegjenstander). Hver erstatning må treffe nøyaktig én gang.
HOOK_PATCHES = [
    ("defense=effective(def,special?'spdef':'def')", "defense=effective(def,special?'spdef':'def')*HOOKS.defenseFactor(def,m)"),
    ("*(.85+.15*rng())*ability)", "*(.85+.15*rng())*ability*HOOKS.damageFactor(att,def,m,mult))"),
    ("const d=effective(a,'spd')-effective(b,'spd');",
     "const k=HOOKS.orderBonus(a)-HOOKS.orderBonus(b);if(k)return k>0?[0,1]:[1,0];const d=effective(a,'spd')*HOOKS.speedFactor(a)-effective(b,'spd')*HOOKS.speedFactor(b);"),
    ("if(rng()*100>=move.acc)return {miss:true};", "if(rng()*100>=HOOKS.accuracy(att,move))return {miss:true};"),
    ("const actual=hurt(def,r.amount);", "const actual=hurt(def,HOOKS.directHit(att,def,move,r));"),
    ("if(s==='confusion'){if(a.confusion)return false;", "if(s==='confusion'){if(a.confusion||HOOKS.blocksConfusion(a))return false;"),
    ("return {residual,regenerated};", "const item=a.hp>0?HOOKS.endTurn(a):0;return {residual,regenerated,item};"),
]


def add_hooks(code):
    for a, b in HOOK_PATCHES:
        assert code.count(a) == 1, f'Krokpunkt ikke funnet i pakkens regler: {a}'
        code = code.replace(a, b)
    return code


# V11-statusregler (pakken «Siving-Mon V11 Tillegg», tools/status-transform.py): søvn som ny primærstatus,
# frost og søvn blokkerer to handlingsmuligheter (ingen tilfeldighet), ukjente statuser avvises. Eksakte treff, ellers stopp.
V11_STATUS = [
    ('status:null,confusion:0,guard:false', 'status:null,statusTurns:0,confusion:0,guard:false'),
    ("a.statusTurns=s==='frost'?2:0", "a.statusTurns=(s==='frost'||s==='sleep')?2:0"),
    ("if(att.status==='frost'&&att.statusTurns>0){att.statusTurns--;if(!att.statusTurns)att.status=null;if(rng()<.25){att.guardChain=0;return {frozen:true};}}",
     "if(att.status==='frost'||att.status==='sleep'){const blocked=att.status;att.statusTurns=Math.max(0,(att.statusTurns??2)-1);const expired=att.statusTurns===0;if(expired){att.status=null;att.statusTurns=0;}att.guardChain=0;return {[blocked==='sleep'?'asleep':'frozen']:true,expiredStatus:expired?blocked:null};}"),
    ("function status(a,s){const immune=", "function status(a,s){if(!['poison','burn','paralysis','frost','sleep','confusion'].includes(s))return false;const immune="),
    # FolkNettside: hindrer evig søvn/frost-lås. Etter oppvåkning/opptining er monsteret immunt mot samme status til det
    # selv har fått handle én gang (anbefalt i pakkens docs/STATUS.md under balansetesting).
    ("if(expired){att.status=null;att.statusTurns=0;}", "if(expired){att.status=null;att.statusTurns=0;att.statusImmune=blocked;}"),
    ("function status(a,s){if(!['poison','burn','paralysis','frost','sleep','confusion'].includes(s))return false;", "function status(a,s){if(!['poison','burn','paralysis','frost','sleep','confusion'].includes(s)||a.statusImmune===s)return false;"),
    (" if(att.confusion){att.confusion--;", " att.statusImmune=null;\n if(att.confusion){att.confusion--;"),
]


def v11_status(code):
    for old, new in V11_STATUS:
        if code.count(old) != 1:
            raise SystemExit('V11-status: fant ikke eksakt ' + old[:80])
        code = code.replace(old, new)
    return code


def write_rules(pack):
    """balance.mjs + field.mjs som klassisk skript (RULES-objekt). Logikken er uendret; bare export fjernes."""
    import re
    names, body = [], []
    for f in ['balance.mjs', 'field.mjs']:
        src = (pack / 'runtime' / f).read_text(encoding='utf-8')
        names += re.findall(r'^export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z_$][\w$]*)', src, re.M)
        body.append(re.sub(r'^export\s+', '', src, flags=re.M))
    code = add_hooks('\n'.join(body))
    code = v11_status(code)
    out = ('// GENERERT av tools/import_pack.py fra pakkens runtime/balance.mjs og runtime/field.mjs (V4-kampregler, V3-feltregler).\n'
           '// Eneste kilde til skade, status, PP, rekkefølge, angrepsvalg og feltlåser. Ikke rediger for hånd.\n'
           '// HOOKS er tomme kroker (ingen effekt) som js/held-items.js fyller med V6-holdegjenstandene.\n'
           'const RULES = (() => {\n' + HOOKS + code + '\nreturn { HOOKS, ' + ', '.join(names) + ' };\n})();\n')
    (GAME / 'js/rules.js').write_text(out, encoding='utf-8')


def main(pack):
    pack = Path(pack)
    data = lambda n: json.loads((pack / 'data' / n).read_text(encoding='utf-8'))
    species, moves, types = data('species.json'), data('moves.json'), data('types.json')
    chart, abilities, fields = data('type_chart_balanced.json'), data('abilities.json'), data('field_moves_suggestion.json')
    anim = data('animations_v5.json')

    sp_out = {}
    for sid, s in species.items():
        o = {k: s[k] for k in SPECIES_KEEP if k in s}
        o['sprite'] = f'assets/monsters/front/{sid}.png'
        o['back'] = f'assets/monsters/back/{sid}.png'
        sp_out[sid] = o
    mv_out = {k: {kk: v[kk] for kk in MOVE_KEEP if kk in v} for k, v in moves.items()}
    fd_out = {}
    for key, f in fields.items():
        f = dict(f)
        f['badge'] = BADGE.get(f['badge'], f['badge'])
        fd_out[key] = {k: f[k] for k in ['name', 'type', 'badge', 'object', 'moveId', 'manualId', 'teacherCity', 'mainGateTo', 'compatibleSpecies', 'description']}
    order = list(types.keys())
    header = ('// GENERERT av tools/import_pack.py fra Siving-Mon_Assetpakke V5. Ikke rediger for hånd – endre pakken og importer på nytt.\n'
              '// Regler: V4 (12 typer, 262 angrep, 6 stats, PP, evner, +2/−2 per UID) og V3-feltmanualer.\n')
    out = header
    out += js('PACK_VERSION', 5)
    out += js('TYPES', types) + js('TYPE_ORDER', order) + js('TYPE_CHART', chart)
    out += js('STATUS', STATUS) + js('STAT_NAMES', STAT_NAMES) + js('ABILITIES', abilities)
    out += js('MOVES', mv_out) + js('SPECIES', sp_out) + js('FIELD', fd_out)
    out += 'const ID = Object.fromEntries(Object.values(SPECIES).map(s => [s.name, s.id]));\n'
    out += 'function typeMult(atk, defTypes) { return defTypes.reduce((f, t) => f * ((TYPE_CHART[atk] || {})[t] ?? 1), 1); }\n'
    (GAME / 'js/data/pack.js').write_text(out, encoding='utf-8')

    keep = {k: anim[k] for k in ['monsters', 'walkers', 'effects', 'moves', 'environment', 'fields', 'events', 'buildings']}
    (GAME / 'js/data/anim-data.js').write_text('// GENERERT av tools/import_pack.py (animations_v5.json). Ikke rediger for hånd.\n'
                                               + js('SIVING_ANIMATIONS', keep), encoding='utf-8')
    shutil.copyfile(pack / 'runtime/animation-v5.js', GAME / 'js/anim.js')
    write_rules(pack)

    dst = GAME / 'assets'
    for d in ASSET_DIRS:
        (dst / d).mkdir(parents=True, exist_ok=True)
        for f in sorted((pack / 'assets' / d).glob('*.png')):
            shutil.copyfile(f, dst / d / f.name)
    shutil.copyfile(pack / 'data/assets.json', GAME / 'tools/assets-manifest.json')
    print(f'{len(sp_out)} arter, {len(mv_out)} angrep, {len(fd_out)} feltmanualer, {len(order)} typer')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
