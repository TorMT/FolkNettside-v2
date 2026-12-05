// V14: fire grotter med gåter (Isgrotta, Skinnegruva, Vannreservoaret, Optikklaben) og sju sjeldne møter.
// Grottene gjenbruker prøverommenes mekanikk (glatt gulv, strømskinner, sluser) og har en ny: speil og lysstråler.
// Blokkene er laget med løsere (tools-arbeidsmappa, ikke i repoet). Ingen grotte blokkerer hovedhistorien.
const V14_LAYOUT = {"v14_isgrotta":[["#############","#iiiikikiiii#","#iiiiiiikiii#","#iiiiiiiiiki#","#iiikiiiiii.O","#kiiiiiiiiii#","#iiikkiiiiii#","#iiiki.ikiii#","######D######"],["#############","#iiikiikikii#","#iiiiikiikk.O","#iiiiiiiiiii#","O.iikikiiiik#","#iiiiiiikkii#","#iiiiiikiiii#","#ikiiiikiiii#","#############"],["###########","#.........#","O.......Y.#","#....K....#","#.........#","#....Z....#","#.........#","#.........#","###########"]],"v14_skinnegruva":[["#############","#.>.^.^.<^^.#","#.^^..<...<.#","#..v<.^.v...#","#..><.^.v.v.O","#.<vv^..>v#.#","#.#<>v^v..v.#","#...........#","######D######"],["#############","#.<<.v{...{.#","#..>..}{uu..O","#..}.v.v}n>.#","O..>{n^v{^..#","#.n}.n<#.v}.#","#.>u#.^}^v<.#","#.S.......S.#","#############"],["###########","#.........#","O.......Y.#","#....K....#","#.........#","#....Z....#","#.........#","#.........#","###########"]],"v14_reservoar":[["#############","#.....#.#.#.#","#.....#.#.#.#","#.....#.#.#.#","#.....1.2...O","#.....#.#.#.#","#.H.R.#.#.#.#","#a.b..#.#.#.#","######D######"],["#############","#.....#.#.#.#","#.....1.2.3.O","#.....#.#.#.#","O.....#.#.#.#","#.....#.#.#.#","#.H.R.#.#.#.#","#a.b.c#.#.#.#","#############"],["###########","#.........#","O.......Y.#","#....K....#","#.........#","#....Z....#","#.........#","#.........#","###########"]],"v14_optikklab":[["#############","#..Rm..#....#","#..m....#...#","#...........#","E...n.....#.g","#...........#","#...........#","#...........#","######D######"],["#############","#...n..R....#","E...n...m...g","#...........#","O......n##..#","#......#m...#","#...........#","#...........#","#############"],["###########","#.........#","O.......Y.#","#....K....#","#.........#","#....Z....#","#.........#","#.........#","###########"]]};
LOCK_CFG.v14_reservoar = [{ cap: [2, 3], start: [2, 1] }, { cap: [3, 2, 2], start: [3, 1, 2] }];
const V14_NAMES = { v14_isgrotta: ['Isgrotta', 'moholt'], v14_skinnegruva: ['Skinnegruva', 'berg'], v14_reservoar: ['Vannreservoaret', 'mannhullet'], v14_optikklab: ['Optikklaben', 'nabla'] };
const V14_REWARD = { v14_isgrotta: ['masterkapsel', 1], v14_skinnegruva: ['industri', 5], v14_reservoar: ['havkapsel', 5], v14_optikklab: ['masterkapsel', 1] };
const V14_NOTE = {
  v14_isgrotta: 'Et notat frosset fast i isen: «Friksjon er en avtale mellom to flater. Her har de sagt den opp.»',
  v14_skinnegruva: 'Et gammelt skiftekart: «Skinnene ble lagt av NTH-studenter i 1936. Ingen har turt å snu dem siden.»',
  v14_reservoar: 'En målelogg: «Vannstanden stemmer. Det gjør ikke vaktlista.»',
  v14_optikklab: 'En lapp på laserbordet: «Innfallsvinkel er lik utfallsvinkel. Også på fredager.»',
};
(() => {
  for (const [id, rows] of Object.entries(V14_LAYOUT)) {
    const w = rows.reduce((s, b) => s + b[0].length, 0), [name, region] = V14_NAMES[id];
    defineMap(id, { name, region, w, h: 9, base: '#', noWild: false, dark: id === 'v14_skinnegruva', build(m) {
      let x0 = 0;
      rows.forEach((b, k) => {
        const leg = {
          '.': id === 'v14_skinnegruva' ? 'c' : 'f', O: 'f',
          D: (x, y) => { m.warp(x, y, { to: OW, at: id }); m.anchor('entry', x, y - 1); return 'f'; },
          i: (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'ice' }; return 'f'; },
          k: (x, y) => { m.thing(x, y, { talk: 'abakus_ruter', router: true }); return 'f'; },
          a: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', mapId: id, sys: k, n: 1, gymLever: 'basseng', glyph: '1' }); },
          b: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', mapId: id, sys: k, n: 2, gymLever: 'basseng', glyph: '2' }); },
          c: (x, y) => { m.thing(x, y, { talk: 'basseng_spak', mapId: id, sys: k, n: 3, gymLever: 'basseng', glyph: '3' }); },
          1: (x, y) => { m.gate(x, y, { lock: 1, sys: k, open: S => S.lvl2(k, 1) === 0, text: 'Slusa har fortsatt vann i seg.' }); },
          2: (x, y) => { m.gate(x, y, { lock: 2, sys: k, open: S => S.lvl2(k, 2) === 0, text: 'Slusa har fortsatt vann i seg.' }); },
          3: (x, y) => { m.gate(x, y, { lock: 3, sys: k, open: S => S.lvl2(k, 3) === 0, text: 'Slusa har fortsatt vann i seg.' }); },
          R: id === 'v14_reservoar' ? (x, y) => { m.thing(x, y, { talk: 'basseng_fyll', mapId: id, sys: k, color: '#0e7490', glyph: '↺' }); } : (x, y) => { m.thing(x, y, { talk: 'v14_mottaker', receiver: k, color: '#1f2937' }); },
          H: (x, y) => { m.sign(x, y, 'Reservoaret: Hver ventil slipper vann videre så langt det er plass. Den siste slusa renner ut.'); },
          E: (x, y) => { m.thing(x, y, { talk: 'v14_laser', emitter: k, color: '#7f1d1d' }); },
          m: (x, y) => { m.thing(x, y, { talk: 'v14_speil', mirror: true, blk: k, start: '/' }); },
          n: (x, y) => { m.thing(x, y, { talk: 'v14_speil', mirror: true, blk: k, start: '\\' }); },
          g: (x, y) => { m.gate(x, y, { open: S => v14BeamHits(m, k), text: 'Døra åpnes når lysstrålen treffer mottakeren.', color: '#7c3aed' }); },
          S: (x, y) => { const g = x - x0 < 6 ? 'A' : 'B'; m.thing(x, y, { talk: 'omega_krets', mapId: id, group: k + g, label: g, gymLever: 'omega', glyph: g }); },
          K: (x, y) => { m.thing(x, y, { talk: 'v14_kiste', color: '#a16207', glyph: '▣' }); },
          Z: (x, y) => { m.sign(x, y, V14_NOTE[id]); },
          Y: (x, y) => { m.item(x, y, { item: 'espresso', qty: 2, flag: id + '_y' }); },
        };
        const belt = (group, dir) => (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'belt', group: k + group, dir }; return 'c'; };
        if (id === 'v14_skinnegruva') Object.assign(leg, { '^': belt('A', 'up'), v: belt('A', 'down'), '<': belt('A', 'left'), '>': belt('A', 'right'), n: belt('B', 'up'), u: belt('B', 'down'), '{': belt('B', 'left'), '}': belt('B', 'right') });
        m.ascii(x0, 0, b, leg); x0 += b[0].length;
      });
      if (id === 'v14_isgrotta') m.zone(0, 0, m.w, m.h, 'v9_krystallgrotta', { all: false });
    } });
  }
})();
// ---------- Speil og lysstråler ----------
function v14Mirror(m, o) { return mapState(m.id).seq['mir' + o.x + '_' + o.y] ?? o.start; }
function v14Beam(m, blk) {
  const em = Object.values(m.objects).find(o => o.emitter === blk); if (!em) return { path: [], hit: false };
  let x = em.x, y = em.y, dx = 1, dy = 0; const path = [[x, y]], seen = new Set();
  for (let i = 0; i < 300; i++) {
    x += dx; y += dy; const k = x + ',' + y + ',' + dx + ',' + dy; if (seen.has(k)) break; seen.add(k);
    const o = m.objects[x + ',' + y], ch = m.tiles[y] && m.tiles[y][x];
    path.push([x, y]);
    if (o && o.receiver === blk) return { path, hit: true };
    if (o && o.mirror) { const d = v14Mirror(m, o); if (d === '/') [dx, dy] = [-dy, -dx]; else [dx, dy] = [dy, dx]; continue; }
    if (!ch || ch === '#' || (o && o.type !== 'ice' && o.type !== 'belt' && !(o.type === 'gate' && !objSolid(m, o)))) break;
  }
  return { path, hit: false };
}
function v14BeamHits(m, blk) { return v14Beam(m, blk).hit; }
E.v14_speil = async (G, o) => {
  const m = curMap(), ms = mapState(m.id), k = 'mir' + o.x + '_' + o.y, was = v14BeamHits(m, o.blk);
  ms.seq[k] = v14Mirror(m, o) === '/' ? '\\' : '/'; gymSfx('menu'); gymFx(m.id, o.x, o.y, 'flash', 300);
  if (!was && v14BeamHits(m, o.blk)) { gymSfx('confirm'); const r = Object.values(m.objects).find(q => q.receiver === o.blk); if (r) gymFx(m.id, r.x, r.y, 'sparkle', 1400); await G.say('Strålen treffer mottakeren, og døra glir opp!'); }
  gymSave();
};
E.v14_laser = G => G.say('En laser. Den lyser rett fram til noe stopper den.');
E.v14_mottaker = G => G.say('En mottaker. Den venter på lys.');
E.v14_kiste = async G => {
  const id = curMap().id, f = id + '_kiste';
  if (G.flag(f)) return G.say('Kista er tom.');
  const [item, n] = V14_REWARD[id]; G.set(f); G.give(item, n); gymSfx('confirm');
  await G.say(`Du fant ${n} × ${ITEMS[item].name} i kista!`); game.autosave();
};
// Tegning av speil, laser, mottaker og stråle
(() => {
  const base = drawObject;
  drawObject = function (ctx, m, o, px, py, ms, t) {
    if (o.mirror) {
      const d = v14Mirror(m, o); ctx.fillStyle = '#1f2937'; ctx.fillRect(px + 4, py + 4, 24, 24);
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4; ctx.beginPath();
      if (d === '/') { ctx.moveTo(px + 7, py + 25); ctx.lineTo(px + 25, py + 7); } else { ctx.moveTo(px + 7, py + 7); ctx.lineTo(px + 25, py + 25); }
      ctx.stroke(); ctx.lineWidth = 1;
    } else if (o.emitter !== undefined) { ctx.fillStyle = '#450a0a'; ctx.fillRect(px + 2, py + 8, 26, 16); ctx.fillStyle = '#ef4444'; ctx.fillRect(px + 26, py + 13, 5, 6); }
    else if (o.receiver !== undefined) { const hit = v14BeamHits(m, o.receiver); ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(px + 16, py + 16, 12, 0, 7); ctx.fill(); ctx.fillStyle = hit ? '#4ade80' : '#475569'; ctx.beginPath(); ctx.arc(px + 16, py + 16, 7 + (hit ? Math.sin(performance.now() / 150) * 2 : 0), 0, 7); ctx.fill(); }
    else base(ctx, m, o, px, py, ms, t);
    // Strålen tegnes ruten for ruten over gulvet (rød, pulserende)
    if (m.id === 'v14_optikklab' && o.emitter !== undefined) {
      const { path } = v14Beam(m, o.emitter), T = TILE;
      ctx.save(); ctx.strokeStyle = `rgba(248,113,113,${0.7 + Math.sin(performance.now() / 120) * 0.2})`; ctx.lineWidth = 3; ctx.beginPath();
      path.forEach(([x, y], i) => { const X = px + (x - o.x) * T + 16, Y = py + (y - o.y) * T + 16; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      ctx.stroke(); ctx.restore();
    }
  };
})();
// ---------- Sjeldne møter ----------
const v14RareCfg = id => V8D.v14.rares.find(r => r.id === id);
function v14RareReady(r) {
  const s = game.save, c = r.cond, w = typeof currentWeather === 'function' ? currentWeather() : { kind: 'clear', period: 'day' };
  return (!c.weather || w.kind === c.weather) && (!c.period || w.period === c.period) && (!c.medals || s.medals.length >= c.medals)
    && (!c.flag || s.flags[c.flag]) && (!c.achievement || s.achievements[c.achievement]);
}
async function v14Rare(G, id) {
  const r = v14RareCfg(id), s = game.save, f = 'v14_' + id;
  if (s.flags[f]) return G.say('Det er stille her nå. Men du husker hva som var her.');
  if (!v14RareReady(r)) return G.say({ rare_midgardyp: 'Sonarbøya er stille. Kanskje den våkner i regnvær, når du har kommet lenger.', rare_sunnom: 'Steinen er kald. Kanskje noe gammelt må vekkes til live først.',
    rare_singulor: 'Teleskopet viser bare stjerner. Prøv en klar natt, når du har alle åtte medaljene.', rare_teslarva: 'Transformatoren summer jevnt. Det skal visst mer enn vanlig strøm til.',
    rare_rimdyr: 'Bare gamle spor. Ferske spor trenger nysnø.', rare_eksgast: 'Bunken med papirer ligger urørt. Noe må skje på Dragvoll først.', rare_takebukk: 'Bare et hjørne. Om natten er det visst annerledes, for noen.' }[id]);
  for (const l of r.story) await G.say(l);
  s.flags[f] = true;
  await G.encounter(r.species, r.level, { static: true });
  game.autosave();
}
