#!/usr/bin/env python3
"""Plasser V8 D-ankrene (personer, ting, terminaler, bosser) på faktiske, ledige ruter i kartene.

Kjør etter tools/import_v8d.py. Starter en lokal webserver for repoet, laster spillet i Chromium (Playwright) og
skriver js/data/v8d-places.js. Plasseringene er faste i fila, så spillet ikke flytter folk mellom versjoner; testene
sjekker at de fortsatt er ledige og nåbare. Kriterier for en rute:
- gåbar grunn uten objekt, ikke vann, ikke under fasader, ikke i TISK-ringen og ikke rett ved dører/ankere/skilt;
- alle åtte naboer er gåbare (en person kan aldri sperre en sti eller en korridor);
- minst fire ruter fra gåter (brytere, plater, kasser, noder, porter, spor) og tre ruter fra andre nye ankere;
- nåbar fra hybelen (Trondheim) med feltangrepene byen forventer, eller fra inngangen (andre kart).
"""
import asyncio, json, subprocess, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]

JS = r"""
() => {
  const K = (x, y) => x + ',' + y;
  const TOWN = { mannhullet: 1, tyholt: 1, solsiden: 2, stolavs: 3, samfundet: 3, nidaros: 3, laven: 3, bakklandet: 2, hc: 2, smorekoppen: 3, omega: 4,
                 berg: 5, aarhonen: 6, nabla: 7, abakus: 8, glos: 8, dragvoll: 8, sluppen: 8 };
  const abilitiesFor = n => new Set(Object.entries(FIELD).filter(([, f]) => ['gym1','gym2','gym3','gym4','gym5','gym6','gym7','gym8'].slice(0, n).includes(f.badge)).map(([id]) => id));
  const s = game.save;
  Object.assign(s.flags, { barsling_complete: 1, starter_chosen: 1, mh_quest_done: 1, hc_quest_done: 1, sm_quest_done: 1, om_quest_done: 1, be_quest_done: 1,
    aar_bridge: 1, na_quest_done: 1, ab_quest_done: 1, dragvoll_cleared: 1, league_cleared: 1, sluppen_unlocked: 1, sluppen_cleared: 1 });
  syncWorldState();
  const reachCache = {};
  function reach(mapId, region) {
    const key = mapId + ':' + region; if (reachCache[key]) return reachCache[key];
    // Oppdragene åpner seg først når byen er nådd, så her brukes alle feltangrep; byenes egne sperrer gjelder fortsatt
    const m = getMap(mapId);
    s.medals = ['gym1','gym2','gym3','gym4','gym5','gym6','gym7','gym8']; WORLD_STATE.abilities = new Set([...abilitiesFor(8), 'motorsag', 'lys']);
    let start;
    if (mapId === OW) { const d = Object.values(m.objects).find(o => o.type === 'warp' && o.to === 'hybel'); start = [d.x, d.y + 1]; }
    else start = [m.anchors.entry.x, m.anchors.entry.y];
    // Samme søk som utviklermodusens nåbarhetskontroll (med nivåer for bruer og platåer); porter regnes som løst
    const seen = new Set([start[0] + ',' + start[1] + ',0']), q = [[start[0], start[1], 0]], out = new Set([K(...start)]);
    const pass = (x, y) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h || (mapId === OW && regionLock(m, x, y))) return false;
      const o = m.objects[K(x, y)]; if (o && o.type === 'gate') return true; if (o && objSolid(m, o)) return false;
      const t = TILES[m.tiles[y][x]]; if (t && t.field) return WORLD_STATE.abilities.has(t.field);   // hindre som feltangrep fjerner
      return walkable(m, x, y); };
    while (q.length) { const [x, y, l] = q.shift();
      for (const dir of ['up', 'down', 'left', 'right']) { const [dx, dy] = DIRV[dir], nx = x + dx, ny = y + dy; if (!pass(nx, ny)) continue;
        const nl = typeof levelMove === 'function' ? levelMove(m, { x, y, lvl: l }, nx, ny, dir) : 0; if (nl === null) continue;
        const k = nx + ',' + ny + ',' + nl; if (seen.has(k)) continue; seen.add(k); out.add(K(nx, ny)); q.push([nx, ny, nl]); } }
    return (reachCache[key] = out);
  }
  const placed = {}, taken = {};
  const ring = new Set((typeof tiskRing === 'function' ? tiskRing() : []).map(p => K(p[0], p[1])));
  for (const a of Object.values(V8D.anchors)) {
    const m = getMap(a.map), R = reach(a.map, a.region), objs = Object.values(m.objects), mine = taken[a.map] ||= [];
    let box = [0, 0, m.w, m.h];
    if (a.map === OW) { const r = OW_REGIONS.find(r => r[0] === a.region); box = [r[1], r[2], r[3], r[4]]; }
    const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2;
    let cands = [];
    for (const strict of [true, false]) {
    if (cands.length) break;
    const NB = strict ? [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]] : [[0,-1],[-1,0],[1,0],[0,1]], puzzle = strict ? 4 : 2, gap = strict ? 3 : 2;
    for (let y = box[1] + 1; y < box[1] + box[3] - 1; y++) for (let x = box[0] + 1; x < box[0] + box[2] - 1; x++) {
      const wet = a.map === 'dykk';   // under fjorden svømmer man på vannet
      if (!R.has(K(x, y)) || m.objects[K(x, y)] || ring.has(K(x, y)) || (!wet && WATER.has(tileAt(m, x, y)))) continue;
      if (a.map === OW && regionAt(m, x, y) !== a.region) continue;
      let ok = true;
      for (const [i, j] of NB) { const o = m.objects[K(x + i, y + j)];
        if (!walkable(m, x + i, y + j) || (o && o.type !== 'event') || ring.has(K(x + i, y + j)) || (!wet && WATER.has(tileAt(m, x + i, y + j)))) { ok = false; break; } }
      if (!ok) continue;
      if (m.facades.some(f => x >= f.x - 1 && x < f.x + f.w + 1 && y >= f.y - 1 && y < f.y + f.h + 1)) continue;
      if (Object.values(m.anchors).some(p => Math.abs(p.x - x) + Math.abs(p.y - y) <= 2)) continue;
      if (objs.some(o => ['warp','sign','portal'].includes(o.type) && Math.abs(o.x - x) + Math.abs(o.y - y) <= 2)) continue;
      if (objs.some(o => ['switch','plate','slot','node','gate'].includes(o.type) && Math.abs(o.x - x) + Math.abs(o.y - y) <= puzzle)) continue;
      if (m.crates.some(c => Math.abs(c.x - x) + Math.abs(c.y - y) <= puzzle)) continue;
      if (objs.some(o => o.type === 'npc' && Math.abs(o.x - x) + Math.abs(o.y - y) <= 2)) continue;
      if (mine.some(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) < gap)) continue;
      if (typeof V10_MAP !== 'undefined' && V10_MAP.pointAt && V10_MAP.pointAt(m, x, y)) continue;
      const h = ((x * 73856093) ^ (y * 19349663) ^ a.id.length * 83492791) >>> 0;
      cands.push([Math.hypot(x - cx, y - cy) + (h % 100) / 25, x, y]);
    }
    }
    cands.sort((p, q) => p[0] - q[0]);
    if (!cands.length) { placed[a.id] = null; continue; }
    const [, x, y] = cands[0]; mine.push([x, y]); placed[a.id] = [a.map, x, y];
  }
  return placed;
}
"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8097'], cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1)
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await b.new_page()
            await pg.goto('http://127.0.0.1:8097/games/siving-mon/index.html?noV8dRuntime=1'); await pg.wait_for_timeout(800)
            await pg.evaluate("game.save = game.newSave('Plassering'); 0")
            placed = await pg.evaluate(JS)
            await b.close()
    finally:
        srv.terminate()
    missing = [k for k, v in placed.items() if not v]
    if missing: sys.exit('fant ingen plass til: ' + ', '.join(missing))
    out = ('// GENERERT av tools/place_v8d.py: faste kartplasseringer for V8 D-ankrene i js/data/v8d.js. Ikke rediger for hånd.\n'
           'const V8D_PLACES = ' + json.dumps(placed, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (ROOT / 'js/data/v8d-places.js').write_text(out, encoding='utf-8')
    print(f'{len(placed)} ankere plassert')

asyncio.run(main())
