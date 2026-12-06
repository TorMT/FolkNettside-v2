#!/usr/bin/env python3
"""V8 D + F: importer sideoppdrag, minispill, prestasjoner, dekor, undergrupper, ekstra trenere og postgame-bosser.

Kilder (ikke i repoet; pakkene brukeren lastet opp):
  --creative  Kreativt tillegg/data   (quests, minigames, achievements_extra, decorations, trainers_extra)
  --v7        V7-tillegg/data         (guilds, achievements, bosses)
  --v8        V8 Implementeringspakke (data/extra_quests, extra_achievements, minigame_samples; assets/decor)
Skriver js/data/v8d.js og kopierer dekorbildene til assets/decor/. Plasseringer på kartet ligger i
js/data/v8d-places.js (lages av tools/place_v8d.mjs og sjekkes av testene).
"""
import argparse, json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Område i oppdragsdataene → kart og region i spillet (Trondheim er ett kart; resten er egne kart)
AREAS = {
    'tyholttarnet': ('trondheim', 'tyholt'), 'mannhullet': ('trondheim', 'mannhullet'), 'hc': ('trondheim', 'hc'),
    'smorekoppen': ('trondheim', 'smorekoppen'), 'omega': ('trondheim', 'omega'), 'berg': ('trondheim', 'berg'),
    'aarhonen': ('trondheim', 'aarhonen'), 'nabla': ('trondheim', 'nabla'), 'abakus': ('trondheim', 'abakus'),
    'janus': ('trondheim', 'bakklandet'), 'dragvoll': ('trondheim', 'dragvoll'), 'oya': ('trondheim', 'stolavs'),
    'samfundet': ('trondheim', 'samfundet'), 'nidaros': ('trondheim', 'nidaros'), 'gloshaugen': ('trondheim', 'glos'),
    'laven': ('trondheim', 'laven'), 'ravnkloa': ('trondheim', 'solsiden'), 'sluppen': ('sluppen', None), 'dykk': ('dykk', None),
    'sluppen_inne': ('sluppen', None), 'munkholmen': ('munkholmen', None), 'skipslogen': ('skipslogen', None), 'bymarka': ('v9_bymarka', None), 'offshore': ('v9_offshore', None),
    'sit': ('trondheim', 'glos'), 'hovedbygningen_kjeller': ('hovedbygningen', None),
    'moholt': ('trondheim', 'moholt'), 'magmakammer': ('v9_magmakammer', None), 'observatorium': ('v9_observatorium', None), 'kontrollrom': ('base5', None),
}
AREA_NAME = {'tyholttarnet': 'Tyholt', 'mannhullet': 'Mannhullet', 'hc': 'HC', 'smorekoppen': 'Smørekoppen', 'omega': 'Omega',
             'berg': 'Berg', 'aarhonen': 'Aarhønen', 'nabla': 'Nabla', 'abakus': 'Abakus', 'janus': 'Bakklandet', 'dragvoll': 'Dragvoll',
             'oya': 'Øya', 'samfundet': 'Samfundet', 'nidaros': 'Nidarosdomen', 'gloshaugen': 'Gløshaugen', 'laven': 'Låven',
             'ravnkloa': 'Ravnkloa', 'sluppen': 'Sluppen', 'munkholmen': 'Munkholmen', 'bymarka': 'Bymarka', 'offshore': 'Offshore',
             'sit': 'Gløshaugen', 'moholt': 'Moholt', 'magmakammer': 'Magmakammeret', 'observatorium': 'Observatoriet', 'kontrollrom': 'Kontrollrommet', 'skipslogen': 'Skipslogen', 'sluppen_inne': 'Sluppen', 'dykk': 'Under fjorden', 'hovedbygningen_kjeller': 'Hovedbygningen'}
# Hvem et innholdsanker er (navn i dialog og gangfigur). Gjester (nabla_tutor på Tyholt osv.) får samme navn der de står.
PEOPLE = {
    'taakelur': ('Mannhullitt fra Tåkeluren', 'mannhullet_02'), 'kok_student': ('Førsteklassing med KOK', 'mannhullet_03'),
    'nabla_tutor': ('Gjestestudent fra Nabla', 'nabla_02'), 'prof_marin': ('Marinprofessoren', 'professor_01'),
    'basin_assistant': ('Havbassengassistent', 'mannhullet_04'), 'hc_finland': ('Chemicker med Finland-merke', 'hc_02'),
    'hc_witness_a': ('Chemicker ved avtrekket', 'hc_03'), 'hc_witness_b': ('Chemicker med vernebriller', 'hc_04'),
    'hc_witness_c': ('Chemicker på oppvask', 'hc_05'), 'hc_glass': ('Glassansvarlig', 'hc_06'),
    'maskin_bjoerk': ('Bjørklangen-entusiasten', 'smorekoppen_02'), 'omega_regulator': ('Regulatorstudent fra Omega', 'omega_02'),
    'berg_stein': ('Bergmann med steinsamling', 'berg_02'), 'bygg_bro': ('Byggstudent med bromodell', 'aarhonen_02'),
    'nabla_bevis': ('Nablist med bevis', 'nabla_03'), 'abak_bug': ('Abakule etter midnatt', 'abakus_02'),
    'janus_case': ('Januser med case', 'janus_02'), 'dragvoll_hjelper': ('Dragvoll-hjelper', 'dragvoll_02'),
    'protest_1': ('Demonstrant med tom plakat', 'dragvoll_03'), 'offshore': ('Offshoreentusiast', 'mannhullet_06'),
    'med_student': ('Medisinstudent', 'medisin_01'), 'samfundet_host': ('Frivillig med vaktliste', 'samfundet_01'),
    'stage_tech': ('Scenetekniker', 'samfundet_02'), 'bar_host': ('Barfrivillig', 'samfundet_03'),
    'coast_researcher': ('Kystforsker', 'aegir_02'), 'coastal_guardian': ('Vokter av kystsona', 'aegir_03'),
    'cabin_keeper': ('Hyttevert', 'berg_04'), 'acoustics_student': ('Akustikkstudent', 'nabla_04'),
    'offshore_mentor': ('Offshoreveilederen', 'aegir_04'), 'exam_guard': ('Eksamensvakt', 'eksamensvakt_02'),
    # V8-kontakter
    'mbk_logger': ('MBK-loggfører', 'mannhullet_04'), 'fisker_molde': ('Fiskeren fra Molde', 'molde_fisker'),
    'lesesal_vakt': ('Lesesalvakt', 'eksamensvakt_03'), 'kantine': ('Kantineassistent', 'omega_03'),
    'kartansvarlig': ('Kartansvarlig', 'aarhonen_03'), 'dykkerguide': ('Dykkergruppeguide', 'aegir_06'),
    'vaerforsker': ('Værforsker', 'berg_05'), 'skiftleder': ('Skiftleder', 'aegir_02'),
}
# Ting man undersøker (ikke personer): navn og farge/glyf på kartet
THINGS = {
    'tower_notice': ('Oppslagstavle', '#a16207', '▤'), 'lab_inventory': ('Glassregnskap', '#0e7490', '⚗'),
    'coffee_queue': ('Kaffekø-lapp', '#78350f', '☕'), 'fictional_meeting_minutes': ('Møtereferat', '#64748b', '▤'),
    'echo_marker_west': ('Ekkolodd-bøye (vest)', '#ea580c', '◉'), 'echo_marker_east': ('Ekkolodd-bøye (øst)', '#ea580c', '◉'),
    'trail_marker_north': ('Stimerke (nord)', '#dc2626', '▲'), 'trail_marker_east': ('Stimerke (øst)', '#dc2626', '▲'),
    'fictional_result_terminal': ('Resultatterminal', '#1e3a8a', '▣'), 'mbk_report': ('Havarirapport', '#f8fafc', '▤'),
    'desk_tag_1': ('Reservasjonsskilt', '#f59e0b', '▭'), 'desk_tag_2': ('Reservasjonsskilt', '#f59e0b', '▭'), 'desk_tag_3': ('Reservasjonsskilt', '#f59e0b', '▭'),
    'v8_cup_1': ('Kaffekopp', '#fef3c7', '☕'), 'v8_cup_2': ('Kaffekopp', '#fef3c7', '☕'), 'v8_cup_3': ('Kaffekopp', '#fef3c7', '☕'),
    'v8_tunnel_shortcut': ('Gammel kjellerdør', '#374151', '▥'), 'v8_dive_marker': ('Dykkermerke', '#0891b2', '◈'),
    'notestativ': ('Notestativ', '#475569', '♪'), 'kartfeil_1': ('Kartfeil', '#a3e635', '✎'), 'kartfeil_2': ('Kartfeil', '#a3e635', '✎'),
    'kartfeil_3': ('Kartfeil', '#a3e635', '✎'), 'rekvisitt': ('Rekvisitt', '#be185d', '♛'),
    'orbit_node_1': ('Satellittnode', '#22d3ee', '◇'), 'orbit_node_2': ('Satellittnode', '#22d3ee', '◇'), 'orbit_node_3': ('Satellittnode', '#22d3ee', '◇'),
}

def gate(sym):
    """Symbolsk krav → deklarativ sjekk (tolkes av js/v8d.js, aldri eval)."""
    out = []
    for part in [p.strip() for p in str(sym).split('+')]:
        if part == 'barsling': out.append({'flag': 'barsling_complete'})
        elif part.startswith('gym'): out.append({'medals': int(part[3:])})
        elif part.endswith('_medals'): out.append({'medals': int(part.split('_')[0])})
        elif part == 'janus_access': out.append({'medals': 2})
        elif part == 'dragvoll_access': out.append({'flag': 'dragvoll_cleared'})
        elif part == 'champion' or part == 'league_cleared': out.append({'flag': 'league_cleared'})
        elif part in ('sluppen_victory', 'sluppen_cleared'): out.append({'flag': 'sluppen_cleared'})
        elif part.startswith('field:'): out.append({'field': part[6:]})
        elif part == 'fiskestang_fatt': out.append({'bag': 'fiskestang'})
        elif part.startswith('guild_'): out.append({'guild': part[6:]})
        elif part == 'mbk_done': out.append({'flag': 'mbk_done'})
        else: sys.exit(f'ukjent krav {part}')
    return out

HELD_MAP = {'formelark': 'hjelpeark'}   # formelark finnes ikke som holdegjenstand; hjelpearket er samme idé

def reward(r):
    r = dict(r)
    if 'heldItem' in r: r['heldItem'] = HELD_MAP.get(r['heldItem'], r['heldItem'])
    return r

def split(text, n=118):
    """Del lange replikker på setningsgrenser (maks ~120 tegn per boks)."""
    if len(text) <= n: return [text]
    out, cur = [], ''
    for s in text.replace('. ', '.\n').replace('? ', '?\n').replace('! ', '!\n').split('\n'):
        if cur and len(cur) + 1 + len(s) > n: out.append(cur); cur = s
        else: cur = (cur + ' ' + s).strip()
    return out + ([cur] if cur else [])

def lines(ds): return [x for d in ds for x in split(d)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--creative', required=True); ap.add_argument('--v7', required=True); ap.add_argument('--v8', required=True)
    a = ap.parse_args()
    C, V7, V8 = Path(a.creative), Path(a.v7), Path(a.v8)
    J = lambda p: json.loads(Path(p).read_text(encoding='utf-8'))

    quests, anchors = [], {}
    # Kreative trenere som allerede står i verden (js/data/world-dress.js); de gjenbrukes, ikke dupliseres
    import re
    EXISTING = set(re.findall(r"\['(creative_[a-z_]+)'", (ROOT / 'js/data/world-dress.js').read_text(encoding='utf-8')))
    def anchor(target, area, kind='npc'):
        if area not in AREAS: sys.exit(f'ukjent område {area}')
        key = f'{target}@{area}'
        if key not in anchors:
            if kind == 'npc':
                if target not in PEOPLE: sys.exit(f'mangler person {target}')
                name, sheet = PEOPLE[target]; anchors[key] = {'kind': 'npc', 'name': name, 'sheet': sheet}
            elif kind == 'thing':
                if target not in THINGS: sys.exit(f'mangler ting {target}')
                name, color, glyph = THINGS[target]; anchors[key] = {'kind': 'thing', 'name': name, 'color': color, 'glyph': glyph}
            elif kind == 'station':
                anchors[key] = {'kind': 'station', 'name': 'Oppgaveterminal', 'color': '#334155', 'glyph': '✦'}
            anchors[key].update({'area': area, 'map': AREAS[area][0], 'region': AREAS[area][1]})
        return key

    # --- 20 kreative sideoppdrag ---
    for q in J(C / 'data/quests.json'):
        steps = []
        for st in q['steps']:
            act, tgt = st['action'], st['target']
            s = {'action': act, 'dialogue': lines(st.get('dialogue', []))}
            if act == 'talk': s['at'] = anchor(tgt, q['area'])
            elif act == 'inspect': s['at'] = anchor(tgt, q['area'], 'thing')
            elif act == 'minigame': s['game'] = tgt; s['at'] = anchor('mg_' + tgt, q['area'], 'station')
            elif act == 'battle':
                s['trainer'] = 'creative_' + tgt
                if s['trainer'] not in EXISTING: s['at'] = anchor(tgt, q['area']); anchors[s['at']]['trainer'] = s['trainer']
            elif act == 'field': s['field'] = tgt; s['at'] = anchor('echo_marker_east', q['area'], 'thing')
            else: sys.exit(f'ukjent handling {act}')
            steps.append(s)
        quests.append({'id': q['id'], 'title': q['title'], 'area': q['area'], 'contact': q['contact'], 'gate': gate(q['unlock']),
                       'steps': steps, 'reward': reward(q['reward']), 'repeat': split(q.get('repeat', ''))})

    # --- 8 V8-oppdrag (én kontakt + konkret handling) ---
    v8_contact = {'v8_mbk_logg': 'mbk_logger', 'v8_fisker_stang': 'fisker_molde', 'v8_lesesal': 'lesesal_vakt', 'v8_kaffe_kvote': 'kantine',
                  'v8_kart_tunnel': 'kartansvarlig', 'v8_guild_dive': 'dykkerguide', 'v8_weather_lab': 'vaerforsker', 'v8_offshore_shift': 'skiftleder'}
    for q in J(V8 / 'data/extra_quests.json'):
        area, c = q['region'], v8_contact[q['id']]
        if q['id'] == 'v8_guild_dive': area = 'laven'   # dykkergruppa holder til på Låven; merket ligger under fjorden
        start = {'action': 'talk', 'at': anchor(c, area), 'dialogue': split(q['intro']) + split(q['objective'])}
        end = {'action': 'talk', 'at': anchor(c, area), 'dialogue': split(q['success'])}
        act = q['action']
        if act == 'inspect' and q['id'] == 'v8_guild_dive': mid = [{'action': 'inspect', 'at': anchor(q['target'], 'dykk', 'thing'), 'dialogue': ['Et lite messingmerke fra dykkergruppa. Du tar det med opp.']}]
        elif act == 'inspect': mid = [{'action': 'inspect', 'at': anchor(q['target'], area, 'thing'), 'dialogue': ['Du noterer det du ser.']}]
        elif act == 'catch_count': mid = [{'action': 'catch_count', 'type': q['target'], 'n': 15, 'dialogue': []}]
        elif act == 'inspect_set': mid = [{'action': 'collect', 'set': [anchor(f'desk_tag_{i}', area, 'thing') for i in (1, 2, 3)], 'dialogue': ['Et reservasjonsskilt fra 2019. Du tar det med.']}]
        elif act == 'collect': mid = [{'action': 'collect', 'set': [anchor(f'v8_cup_{i}', area, 'thing') for i in (1, 2, 3)], 'dialogue': ['En kaffekopp med navn på. Ikke ditt navn.']}]
        elif act == 'unlock_gate': mid = [{'action': 'field', 'field': 'sprenge', 'at': anchor(q['target'], area, 'thing'), 'dialogue': ['Døra er murt igjen med en tynn vegg. Boring tar seg av den.']}]
        elif act == 'reserve_trial': mid = [{'action': 'weather', 'weather': 'clear', 'day': True, 'dialogue': []}]
        elif act == 'sequence': mid = [{'action': 'minigame', 'game': 'v8_shift_order', 'at': anchor('mg_v8_shift_order', area, 'station'), 'dialogue': ['Skiftkortene ligger i feil rekkefølge.']}]
        else: sys.exit(act)
        quests.append({'id': q['id'], 'title': q['title'], 'area': area, 'contact': q['contactRole'], 'gate': gate(q['unlockProposal']),
                       'steps': [start] + mid + [end], 'reward': reward(q['reward']), 'repeat': ['Takk for hjelpen sist.']})

    # --- 9 undergrupper (V7). Medlemskap er data; man kan være med i alle. ---
    guild_steps = {
        'taakeluren': [('thing', 'notestativ', 'Et notestativ uten noter. Det er nok det.')],
        'marine_pinnar': [('game', 'pinnar', None)], 'sekstanten': [('thing', 'kartfeil_1', 'Fjorden er tegnet som en innsjø. Rettet.'),
            ('thing', 'kartfeil_2', 'Munkholmen er merket «Munkholmen 2». Rettet.'), ('thing', 'kartfeil_3', 'Gløshaugen er plassert i havet. Rettet.')],
        'mit': [('thing', 'rekvisitt', 'En papkrone. Den er viktigere enn den ser ut.')], 'bryggerlauget': [('game', 'brew', None)],
        'tisk': [('ach', 'tisk', None)], 'dykkergruppa': [('game', 'dive', None)], 'revolve': [('game', 'gears', None)],
        'orbit': [('thing', 'orbit_node_1', 'Node 1 svarer.'), ('thing', 'orbit_node_2', 'Node 2 svarer.'), ('thing', 'orbit_node_3', 'Node 3 svarer. Signal funnet!')],
    }
    guild_people = {'taakeluren': 'mannhullet_02', 'marine_pinnar': 'mannhullet_03', 'sekstanten': 'mannhullet_04', 'mit': 'mannhullet_05',
                    'bryggerlauget': 'mannhullet_06', 'tisk': 'mannhullet_01', 'dykkergruppa': 'aegir_03', 'revolve': 'smorekoppen_03', 'orbit': 'nabla_05'}
    guilds = []
    for g in J(V7 / 'data/guilds.json'):
        area = {'gloshaugen': 'gloshaugen', 'mannhullet': 'skipslogen'}.get(g['map'], g['map'])
        PEOPLE['guild_' + g['id']] = (f"{g['name']}-medlem", guild_people[g['id']])
        contact = anchor('guild_' + g['id'], area)
        steps = [{'action': 'talk', 'at': contact, 'dialogue': split(g['quest']['intro']) + [g['quest']['objective']]}]
        for kind, tgt, text in guild_steps[g['id']]:
            if kind == 'thing': steps.append({'action': 'inspect', 'at': anchor(tgt, area, 'thing'), 'dialogue': [text]})
            elif kind == 'game': steps.append({'action': 'minigame', 'game': tgt, 'at': contact, 'dialogue': []})
            elif kind == 'ach': steps.append({'action': 'achievement', 'id': tgt, 'dialogue': []})
        steps.append({'action': 'talk', 'at': contact, 'dialogue': [g['quest']['success']]})
        qid = g['quest']['id']
        quests.append({'id': qid, 'title': f"{g['name']}: {g['quest']['title']}", 'area': area, 'contact': g['name'], 'gate': [{'flag': 'barsling_complete'}] + ([{'medals': 6}] if area == 'gloshaugen' else []),
                       'steps': steps, 'reward': {'guild': g['id'], 'badge': g['reward']['cosmeticBadge']}, 'repeat': ['Velkommen tilbake. Du er en av oss nå.'],
                       'hiddenUntil': 'tisk' if g['requiresAchievement'] == 'tisk' else None})
        guilds.append({'id': g['id'], 'name': g['name'], 'quest': qid, 'badge': g['reward']['cosmeticBadge'], 'secret': g['requiresAchievement'] == 'tisk'})

    # --- minispill: 13 kreative + V8-prøver + to for undergruppene ---
    games = {}
    def choice_levels(levels, fmt=lambda l: l['prompt']):
        return [{'prompt': fmt(l), 'options': [str(o) for o in l['options']], 'answer': str(l['answer'])} for l in levels]
    for g in J(C / 'data/minigames.json'):
        gid, L = g['id'], g['levels']
        if gid == 'gears':
            lv = [{'prompt': f"Drivhjul {l['driver']} tenner, utveksling {l['ratio']}:1. Tenner på drevet hjul?".replace('0.5:1', '1:2'), 'options': [str(o) for o in l['options']], 'answer': str(l['answer'])} for l in L[:2]]
            lv.append({'prompt': 'Trinn 1: 20 → 40 tenner (2:1). Trinn 2: drivhjul 15 tenner. Samlet utveksling 6:1. Tenner på drevet hjul i trinn 2?', 'options': [str(o) for o in L[2]['options']], 'answer': str(L[2]['answer'])})
            engine = 'choice'
        elif gid in ('chem', 'brew'):
            lv = []
            for l in L:
                if len(l['answer']) == 1:   # «finn brikken som mangler» er et valg, ikke en rekkefølge
                    lv.append({'engine': 'choice', 'prompt': l['prompt'], 'options': [str(o) for o in l['options']], 'answer': str(l['answer'])})
                else:                         # alle brikkene i svaret (med gjentakelser), i stokket rekkefølge
                    cards = sorted(l['answer'], reverse=True); lv.append({'prompt': l['prompt'], 'cards': cards, 'answer': list(l['answer'])})
            engine = 'sequence'
        elif gid == 'ship':
            lv = [{'goal': f"Styr modellen gjennom bøyene i rekkefølge. {'Ingen kollisjoner' if l['maxCollisions'] == 0 else 'Maks ' + str(l['maxCollisions']) + ' kollisjoner'}.",
                   'drift': i >= 1, 'maxCollisions': l['maxCollisions']} for i, l in enumerate(L)]; engine = 'ship'
        elif gid == 'fish':
            lv = [{'windowMs': l['windowMs'], 'successes': l['successes']} for l in L]; engine = 'timing'
        else:
            lv = choice_levels(L); engine = 'choice'
        games[gid] = {'id': gid, 'title': g['title'], 'area': g['area'], 'engine': engine, 'levels': lv,
                      'feedback': g.get('feedback', []), 'solution': g.get('solution', ''), 'note': g['mechanic'] if gid in ('chem', 'brew', 'case', 'circuit', 'bridge') else ''}
    for s in J(V8 / 'data/minigame_samples.json'):
        if s['engine'] == 'choice': lv = [{'prompt': s['prompt'], 'options': [str(o) for o in s['options']], 'answer': str(s['options'][s['answer']])}]
        elif s['engine'] == 'sequence': lv = [{'prompt': s['prompt'], 'cards': s['cards'], 'answer': s['answer']}]
        else: lv = [{'grid': s['grid'], 'start': s['start'], 'goal': s['goal'], 'maxMoves': s['maxMoves']}]
        games[s['id']] = {'id': s['id'], 'title': {'v8_gear_check': 'Girsjekk', 'v8_circuit_check': 'Kretssjekk', 'v8_shift_order': 'Skiftoverlevering',
                          'v8_brew_symbols': 'Symbolrekka', 'v8_ship_grid': 'Modellbåtløypa'}[s['id']], 'area': 'mannhullet',
                          'engine': 'grid' if s['engine'] == 'grid' else s['engine'], 'levels': lv, 'feedback': [s.get('explanation', '')], 'solution': s.get('explanation', ''), 'note': ''}
    games['pinnar'] = {'id': 'pinnar', 'title': 'Maskefeilen', 'area': 'mannhullet', 'engine': 'choice', 'note': '', 'solution': 'Tell maskene per rapport og gang med antall rapporter.',
                       'feedback': ['Mønsteret går opp.', 'Det ble en ekstra maske et sted.'],
                       'levels': [{'prompt': 'Mønsterrapport på 6 masker, 8 rapporter rundt. Hvor mange masker legger du opp?', 'options': ['42', '48', '54'], 'answer': '48'},
                                  {'prompt': 'Du øker med 2 masker hver 4. omgang. Hvor mange flere masker etter 12 omganger?', 'options': ['4', '6', '8'], 'answer': '6'},
                                  {'prompt': 'Strikkefasthet 22 masker per 10 cm. Hvor mange masker for 50 cm?', 'options': ['100', '110', '120'], 'answer': '110'}]}
    games['dive'] = {'id': 'dive', 'title': 'Under overflaten', 'area': 'laven', 'engine': 'grid', 'note': 'Fiktiv løype i spillet, ikke dykkerveiledning.', 'solution': 'Ta den korteste veien rundt steinene.',
                     'feedback': ['Trygt tilbake ved bøya.', 'Oksygenmåleren i spillet tok slutt. Prøv igjen.'],
                     'levels': [{'grid': ['#########', '#S..#...#', '#.#.#.#.#', '#.#...#G#', '#########'], 'start': [1, 1], 'goal': [7, 3], 'maxMoves': 12},
                                {'grid': ['#########', '#S#.....#', '#.#.###.#', '#...#G#.#', '###.#.#.#', '#.....#.#', '#########'], 'start': [1, 1], 'goal': [5, 3], 'maxMoves': 18}]}
    for q in quests:   # alle minispill som brukes finnes
        for s in q['steps']:
            if s['action'] == 'minigame' and s['game'] not in games: sys.exit(f"mangler minispill {s['game']}")

    # --- trenere: 19 valgfrie fra Kreativt tillegg + 4 postgame-bosser fra V7 (F) ---
    trainers = {}
    for t in J(C / 'data/trainers_extra.json'):
        d = t['dialogue']
        trainers[t['id']] = {'name': t['name'], 'area': t['area'], 'team': [[m['speciesId'], m['level']] for m in t['team']], 'optional': True,
                             'pre': split(d['pre_battle']), 'win': split(d['player_win']), 'loss': split(d['player_loss']), 'repeat': split(d['repeat'])}
    trainers = {k: v for k, v in trainers.items() if k not in EXISTING}
    PEOPLE['janus_merch'] = ('Januser med visittkort', 'janus_03')
    for t in trainers:
        key = anchor(t.replace('creative_', ''), trainers[t]['area']); anchors[key]['trainer'] = t
    bosses = []
    for b in J(V7 / 'data/bosses.json'):
        area = {'sluppen': 'sluppen_inne', 'sit': 'gloshaugen', 'hovedbygningen_kjeller': 'hovedbygningen_kjeller', 'gloshaugen': 'gloshaugen'}[b['map']]
        PEOPLE['boss_' + b['id']] = (b['name'], {'v7_sensor2': 'eksamensvakt_05', 'v7_maakekonge': 'aegir_01', 'v7_nth': 'eksamensvakt_06', 'v7_master': 'abakus_06'}[b['id']])
        key = anchor('boss_' + b['id'], area); anchors[key]['boss'] = b['id']
        bosses.append({'id': b['id'], 'name': b['name'], 'area': area, 'at': key, 'team': b['team'], 'intro': split(b['intro']), 'lose': split(b['lose']), 'unlock': b['unlock']})

    # --- prestasjoner: V7 (15) + Kreativt (26) + V8 (11). Duplikater får alias til kanonisk ID. ---
    ach, alias = {}, {}
    for x in J(V7 / 'data/achievements.json') + J(C / 'data/achievements_extra.json') + J(V8 / 'data/extra_achievements.json'):
        sem = json.dumps([x['event'], x['condition']], sort_keys=True)
        dup = next((k for k, v in ach.items() if json.dumps([v['event'], v['condition']], sort_keys=True) == sem), None)
        if x['id'] in ('v8_studentokonomi',): dup = 'v7_zero_budget'   # «0 kr» er samme hendelse (money/wallet_changed)
        if dup: alias[x['id']] = dup; continue
        ach[x['id']] = {'name': x['name'], 'description': x.get('description', ''), 'event': x['event'], 'condition': x['condition'], 'reward': x.get('reward', {})}

    # --- dekor (22 bilder fra V8-pakken) ---
    decor = {}
    (ROOT / 'assets/decor').mkdir(parents=True, exist_ok=True)
    for d in J(C / 'data/decorations.json'):
        src = V8 / 'assets/decor' / (d['id'] + '.png')
        if not src.exists(): sys.exit(f'mangler dekorbilde {d["id"]}')
        shutil.copyfile(src, ROOT / 'assets/decor' / (d['id'] + '.png'))
        decor[d['id']] = {'name': d['name'], 'img': 'assets/decor/' + d['id'] + '.png', 'brief': d['artBrief']}
    for q in quests:
        if q['reward'].get('decor') and q['reward']['decor'] not in decor: sys.exit(f"ukjent dekor {q['reward']['decor']}")

    # --- V14: inngangene til de fire grottene og stedene for sjeldne møter ---
    v14 = {'dungeons': [], 'rares': []}
    for did, area, name, field, medals in [('v14_isgrotta', 'moholt', 'Isgrotta', 'seile', 2), ('v14_skinnegruva', 'berg', 'Skinnegruva', 'sprenge', 5),
                                           ('v14_reservoar', 'mannhullet', 'Vannreservoaret', 'seile', 1), ('v14_optikklab', 'nabla', 'Optikklaben', 'overstyring', 8)]:
        key = f'{did}@{area}'
        anchors[key] = {'kind': 'door', 'name': name, 'dungeon': did, 'field': field, 'medals': medals, 'area': area, 'map': AREAS[area][0], 'region': AREAS[area][1]}
        v14['dungeons'].append({'id': did, 'name': name, 'at': key, 'field': field, 'medals': medals})
    for rid, area, species, level, cond, thing, story in [
        ('rare_midgardyp', 'mannhullet', 'Mannhullmonsteret', 60, {'weather': 'rain', 'medals': 6}, 'Sonarbøye', ['Sonaren piper i takt med regnet.', 'Noe stort beveger seg under brygga.']),
        ('rare_sunnom', 'magmakammer', 'Solskinnsgnom', 58, {'flag': 'fossil_revived'}, 'Varm stein', ['Steinen gløder svakt, som om sola var her nede.', 'Fossilet du gjenopplivet, har visst en slektning.']),
        ('rare_singulor', 'observatorium', 'Singulariteten', 70, {'weather': 'clear', 'period': 'night', 'medals': 8}, 'Teleskopet', ['Gjennom teleskopet ser du et punkt der lyset forsvinner.', 'Punktet ser tilbake.']),
        ('rare_teslarva', 'omega', 'Teslamanet', 55, {'weather': 'thunder'}, 'Transformator', ['Transformatoren summer i takt med tordenværet.', 'Lynet slår ned rett ved siden av deg!']),
        ('rare_rimdyr', 'bymarka', 'Isbjørnis', 52, {'weather': 'snow'}, 'Spor i snøen', ['Store poter i snøen. Sporene er ferske.', 'Noe hvitt reiser seg fra snøfonna.']),
        ('rare_eksgast', 'kontrollrom', 'Eksamensgast', 65, {'flag': 'dragvoll_cleared'}, 'Glemte dokumenter', ['En bunke eksamensbesvarelser ingen har rettet.', 'Arkene reiser seg og danner en skikkelse.']),
        ('rare_takebukk', 'tyholttarnet', 'Tåkelurven', 50, {'period': 'night', 'achievement': 'tisk'}, 'Tåkete hjørne', ['Tåka ligger tett rundt tårnet i natt.', 'BÆÆÆ! Noe svarer fra tåka.'])]:
        key = f'{rid}@{area}'
        anchors[key] = {'kind': 'thing', 'name': thing, 'color': '#334155', 'glyph': '✧', 'rare': rid, 'area': area, 'map': AREAS[area][0], 'region': AREAS[area][1]}
        v14['rares'].append({'id': rid, 'at': key, 'species': species, 'level': level, 'cond': cond, 'story': story})

    # --- V15: turneringsansvarlig på Samfundet og resultattavla for fiskekonkurransen ---
    PEOPLE['v15_frivillig'] = ('Turneringsansvarlig', 'samfundet_02')
    k = anchor('v15_frivillig', 'samfundet'); anchors[k]['event'] = 'v15_turnering'
    THINGS['v15_fisketavle'] = ('Resultattavle for fiskekonkurransen', '#0e7490', '▤')
    k = anchor('v15_fisketavle', 'mannhullet', 'thing'); anchors[k]['event'] = 'v15_fisketavle'

    for k, v in anchors.items(): v['id'] = k
    out = {'areas': {k: {'map': v[0], 'region': v[1], 'name': AREA_NAME[k]} for k, v in AREAS.items()},
           'quests': quests, 'anchors': anchors, 'games': games, 'guilds': guilds, 'trainers': trainers, 'bosses': bosses,
           'achievements': ach, 'alias': alias, 'decor': decor, 'v14': v14}
    js = ('// GENERERT av tools/import_v8d.py (V8 D og F: sideoppdrag, minispill, prestasjoner, dekor, undergrupper, ekstra trenere, postgame).\n'
          '// Ikke rediger for hånd. Plasseringer: js/data/v8d-places.js.\n'
          'const V8D = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (ROOT / 'js/data/v8d.js').write_text(js, encoding='utf-8')
    print(f"oppdrag {len(quests)}, ankere {len(anchors)}, minispill {len(games)}, undergrupper {len(guilds)}, trenere {len(trainers)}, bosser {len(bosses)}, "
          f"prestasjoner {len(ach)} (+{len(alias)} alias), dekor {len(decor)}")

if __name__ == '__main__': main()
