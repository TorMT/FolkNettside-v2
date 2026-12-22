// Siving-Mon – kartmotor: flere kart, objektlag, puslespill, feltangrep-hindre, rendering.
// Kartene selv defineres i js/data/maps.js med defineMap(). Denne fila inneholder ikke innhold.

const TILE = 32, VIEW_H = 15;
let VIEW_W = 20;   // PC: bredere utsnitt som fyller vinduet (fitView i game.js), mobil: 20 × 15

// Flisetyper. walk: kan gå på. enc: ville monstre (hvis ruten ligger i en sone). field: feltangrep som fjerner/åpner hinderet.
const TILES = {
  '.': { color: '#d6c79a', walk: true },                    // sti / grus
  ':': { color: '#a8a29e', walk: true },                    // asfalt / by
  '_': { color: '#cbd5e1', walk: true },                    // Stripa / flislagt
  'g': { color: '#6aa84f', walk: true },                    // plen (by og ruter, ingen ville monstre)
  'q': { color: '#9ca3af', walk: true },                    // brostein (gangveier i byene)
  'h': { color: '#93d470', walk: true },                    // platå (høyere nivå, nås via trapp eller bro)
  '|': { color: '#8b7d6b', walk: false },                   // fjellvegg/kant rundt et platå
  'S': { color: '#a8a29e', walk: true },                    // trapp mellom nivåene
  'f': { color: '#e7e5e4', walk: true },                    // innendørs gulv
  'c': { color: '#57534e', walk: true },                    // grotte / gruvegulv
  'x': { color: '#292524', walk: true },                    // mørk grunn (Dragvoll)
  's': { color: '#e9d8a6', walk: true },                    // sand / strand
  '=': { color: '#8b5e34', walk: true },                    // brygge / bro
  ',': { color: '#2f855a', walk: true, enc: true },         // høyt gress
  ';': { color: '#276749', walk: true, enc: true },         // tett gress
  'm': { color: '#2e1065', walk: true, enc: true },         // skyggekratt (Dragvoll)
  '*': { color: '#1e3a5f', walk: true, enc: true },         // grunt vann med monstre
  '~': { color: '#2b6cb0', walk: false, enc: true, field: 'seile' },    // vann (Fremdrift)
  'w': { color: '#0b3b66', walk: false },                   // dypt/farlig vann (ikke gåbart)
  'T': { color: '#14532d', walk: false },                   // skog
  '#': { color: '#44403c', walk: false },                   // vegg
  'B': { color: '#7c2d12', walk: false },                   // bygning
  'K': { color: '#be185d', walk: false },                   // stand
  'k': { color: '#7c3aed', walk: false },                   // pult/inventar
  'v': { color: '#0a0a0a', walk: false },                   // tomrom (krever sveveplattform)
  'E': { color: '#a3e635', walk: false, field: 'etsing' },        // kjemisk avleiring
  'O': { color: '#d6c79a', walk: false, field: 'moment' },        // tung steinblokk
  'M': { color: '#ca8a04', walk: false, field: 'induksjon' },     // strømløs maskin / port / heis
  'R': { color: '#78716c', walk: false, field: 'sprenge' },       // fjellvegg (Boring)
  'Y': { color: '#166534', walk: false, field: 'motorsag' },      // småtre (Motorsag)
  'U': { color: '#1c1917', walk: false, field: 'konstruksjon' },  // ødelagt bro / ravine
  'p': { color: '#831843', walk: false, field: 'gravitasjon' },   // sveveplattform (gåbar med Gravitasjon)
  'X': { color: '#0e7490', walk: false, field: 'overstyring' },   // digital lås
};
// Når et hinder er fjernet, blir flisen til dette:
const CLEARED_AS = { E: '.', O: '.', M: ':', R: 'c', U: '=', X: 'f', Y: '.' };

// ---------- Kartdefinisjoner ----------
const MAP_DEFS = {};
function defineMap(id, def) { MAP_DEFS[id] = def; }
const MAP_CACHE = {};

// Byggeverktøy som kartdefinisjonene bruker (m.fill, m.npc, ...).
function makeBuilder(id, def) {
  const m = {
    id, name: def.name, w: def.w, h: def.h, region: def.region || id, dark: !!def.dark,
    tiles: [], objects: {}, zones: [], labels: [], crates: [], anchors: {}, facades: [], onEnter: def.onEnter, noWild: !!def.noWild,
    decks: new Map(), // "x,y" -> 'v' | 'h': bro på nivå 1 som går nord–sør eller øst–vest over en sti på nivå 0
    marks: new Map(), // "x,y" -> merking på bakken (skinner, stjerneplass, fareskilt-striper, betongplate). Gåbar.
    over: [],         // ting over hodet: rørgater, strømledninger, kranarm. Du går under dem.
    needsLight: !!def.needsLight,
  };
  for (let y = 0; y < m.h; y++) m.tiles.push(Array(m.w).fill(def.base || '#'));
  const put = (x, y, o) => { m.objects[x + ',' + y] = Object.assign({ x, y }, o); return o; };
  Object.assign(m, {
    fill(x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (j >= 0 && j < m.h && i >= 0 && i < m.w) m.tiles[j][i] = ch; },
    set(x, y, ch) { m.fill(x, y, 1, 1, ch); },
    // ASCII-blokk. legend: tegn → flisetegn (string) eller funksjon (x, y) som plasserer et objekt (og evt. returnerer flis).
    ascii(x0, y0, lines, legend = {}) {
      lines.forEach((row, j) => [...row].forEach((ch, i) => {
        const x = x0 + i, y = y0 + j, L = legend[ch];
        if (L === undefined) { if (ch !== ' ') m.set(x, y, ch); }
        else if (typeof L === 'string') m.set(x, y, L);
        else { const t = L(x, y); m.set(x, y, typeof t === 'string' ? t : 'f'); }
      }));
    },
    label(x, y, w, text, color) { m.labels.push({ x, y, w, text, color }); },
    // Fasadebilde over et område med B-fliser (bunnen midt på flukter med døra). src: sti under assets/.
    facade(x, y, w, h, src) { m.facades.push({ x, y, w, h, src }); },
    // Navngitt ankerpunkt (dører og buss peker hit i stedet for på koordinater)
    anchor(name, x, y) { m.anchors[name] = { x, y }; },
    zone(x, y, w, h, table, opts = {}) { m.zones.push({ x, y, w, h, table, all: !!opts.all }); },
    // Bygning med dør nederst i midten som fører til et annet kart (eller en hendelse).
    building(x, y, w, h, text, door, color) {
      m.fill(x, y, w, h, 'B');
      const dx = x + (door.col ?? Math.floor(w / 2)), dy = y + h - 1;   // col: dørens kolonne når fasadebildet har døra utenfor midten
      m.set(dx, dy, ':');
      put(dx, dy, Object.assign({ type: 'warp', door: true }, door));
      if (door.key) m.anchors[door.key] = { x: dx, y: dy + 1 };
      m.labels.push({ x, y, w, text, color });
      if (w > 1 && typeof facadeFor === 'function') { const src = facadeFor(text); if (src) m.facades.push({ x, y, w, h, src }); }
      return { dx, dy };
    },
    warp(x, y, o) { return put(x, y, Object.assign({ type: 'warp' }, o)); },
    npc(x, y, o) { return put(x, y, Object.assign({ type: 'npc', dir: 'down', color: '#be123c' }, o)); },
    sign(x, y, text) { return put(x, y, { type: 'sign', text }); },
    item(x, y, o) { return put(x, y, Object.assign({ type: 'item', qty: 1 }, o)); },
    event(x, y, o) { return put(x, y, Object.assign({ type: 'event' }, o)); },
    lever(x, y, o) { return put(x, y, Object.assign({ type: 'switch' }, o)); },
    gate(x, y, o) { return put(x, y, Object.assign({ type: 'gate' }, o)); },
    slot(x, y, o) { return put(x, y, Object.assign({ type: 'slot' }, o)); },
    plate(x, y, o) { return put(x, y, Object.assign({ type: 'plate' }, o)); },
    portal(x, y, o) { return put(x, y, Object.assign({ type: 'portal' }, o)); },
    node(x, y, o) { return put(x, y, Object.assign({ type: 'node' }, o)); },
    crate(x, y) { m.crates.push({ id: 'c' + m.crates.length, x, y }); },
    thing(x, y, o) { return put(x, y, Object.assign({ type: 'thing' }, o)); }, // interaktivt objekt med talk-hendelse
    deco(x, y, img) { return put(x, y, { type: 'deco', img }); },
    mark(x, y, w, h, kind) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.marks.set((x + i) + ',' + (y + j), kind); },
    overhead(x, y, w, h, kind) { m.over.push({ x, y, w, h, kind }); },
    // Stor konstruksjon (tank, kran, mast ...): solide fliser og en generert fasade
    struct(x, y, w, h, kind) { m.fill(x, y, w, h, 'B'); m.facades.push({ x, y, w, h, src: 'buildings/' + kind + '.png' }); },             // pynt som står i veien (tønne, båt, lykt ...)
  });
  return m;
}
function getMap(id) {
  if (!MAP_CACHE[id]) {
    const def = MAP_DEFS[id];
    if (!def) throw new Error('Ukjent kart: ' + id);
    const m = makeBuilder(id, def);
    def.build(m);
    if (def.stretch) stretchMap(m, def.stretch);
    for (const fn of def.after || []) fn(m);   // innhold i de nye (strakte) koordinatene
    MAP_CACHE[id] = m;
  }
  return MAP_CACHE[id];
}

// ---------- Strekking av et kart ----------
// stretch: { x: [[kolonne, antall], ...], y: [[rad, antall], ...] }. Kolonnen/raden kopieres «antall» ganger rett etter seg selv,
// så alt som krysser den (veier, elver, skog) blir lengre, og alt etter den flyttes. Hindre som fjernes med feltangrep kopieres
// som sin ryddede form, så det fortsatt bare er originalen som sperrer. Kartinnholdet skrives i de opprinnelige koordinatene.
function stretchShift(seams, v) { let d = 0; for (const [at, n] of seams) if (v > at) d += n; return d; }
function stretchPoint(def, x, y) {
  const st = def && def.stretch; if (!st) return [x, y];
  return [x + stretchShift(st.x || [], x), y + stretchShift(st.y || [], y)];
}
// Sømmene slik de var i verden v2 (for å flytte posisjoner i gamle lagringer)
const STRETCH_V2 = { x: [[20, 8], [44, 10], [89, 10]], y: [[31, 8], [52, 10], [74, 10]] };
// Fra strukket koordinat tilbake til kartets opprinnelige (en kopi av en søm regnes som sømmen selv)
function unstretch(seams, v) { let d = 0; for (const [at, n] of [...seams].sort((a, b) => a[0] - b[0])) { if (v <= at + d) break; if (v <= at + d + n) return at; d += n; } return v - d; }
function stretchMap(m, st) {
  const sx = st.x || [], sy = st.y || [];
  // En kopi av et hinder ryddes (ellers blir det ti hindre etter hverandre), unntatt når feltene på begge sider på tvers er
  // farbare: da ville ryddede kopier lage en vei rundt originalen, så kopiene forblir hindre.
  const pass = ch => ch != null && (TILES[ch]?.walk || ch === '~' || ch === 'p' || !!CLEARED_AS[ch]);
  const copy = (ch, a, b) => (CLEARED_AS[ch] && !(pass(a) && pass(b)) ? CLEARED_AS[ch] : ch);
  for (const [at, n] of [...sx].sort((a, b) => b[0] - a[0])) m.tiles.forEach((row, y) => {
    row.splice(at + 1, 0, ...Array(n).fill(copy(row[at], m.tiles[y - 1]?.[at], m.tiles[y + 1]?.[at])));
  });
  for (const [at, n] of [...sy].sort((a, b) => b[0] - a[0])) {
    const row = m.tiles[at].map((ch, x) => copy(ch, m.tiles[at][x - 1], m.tiles[at][x + 1]));
    m.tiles.splice(at + 1, 0, ...Array.from({ length: n }, () => [...row]));
  }
  m.h = m.tiles.length; m.w = m.tiles[0].length;
  const X = x => x + stretchShift(sx, x), Y = y => y + stretchShift(sy, y);
  const rect = r => { const x2 = X(r.x + r.w - 1), y2 = r.h != null ? Y(r.y + r.h - 1) : null; r.x = X(r.x); r.w = x2 - r.x + 1; if (y2 != null) { r.y = Y(r.y); r.h = y2 - r.y + 1; } else r.y = Y(r.y); };
  const objs = Object.values(m.objects); m.objects = {};
  for (const o of objs) {
    const ox = o.x, oy = o.y; o.x = X(ox); o.y = Y(oy); m.objects[o.x + ',' + o.y] = o;
    // En sperre (gate) som står på en søm, må også stå på kopiene, ellers kan man gå rundt den
    if (o.type === 'gate') {
      for (const [at, n] of sx) if (at === ox) for (let k = 1; k <= n; k++) { const c = { ...o, x: o.x + k }; m.objects[c.x + ',' + c.y] = c; }
      for (const [at, n] of sy) if (at === oy) for (let k = 1; k <= n; k++) { const c = { ...o, y: o.y + k }; m.objects[c.x + ',' + c.y] = c; }
    }
  }
  m.zones.forEach(rect); m.facades.forEach(rect); m.over.forEach(rect);
  m.marks = new Map([...m.marks].map(([k, v]) => { const [x, y] = k.split(',').map(Number); return [X(x) + ',' + Y(y), v]; })); m.labels.forEach(l => { const x2 = X(l.x + l.w - 1); l.x = X(l.x); l.y = Y(l.y); l.w = x2 - l.x + 1; });
  for (const a of Object.values(m.anchors)) { a.x = X(a.x); a.y = Y(a.y); }
  for (const c of m.crates) { c.x = X(c.x); c.y = Y(c.y); }
}

// ---------- Tilstand (settes av spillet) ----------
// WORLD_STATE.flags: historieflagg. WORLD_STATE.maps[id]: { sw, slots, crates, seq, cleared, taken }. abilities: tilgjengelige feltangrep.
const WORLD_STATE = { flags: {}, maps: {}, abilities: new Set(), beaten: new Set() };
function mapState(id) {
  return WORLD_STATE.maps[id] ||= { sw: {}, slots: {}, crates: {}, seq: {}, cleared: {} };
}
// Hjelpere som portenes open()-funksjoner får
function stateHelpers(m) {
  const ms = mapState(m.id);
  return {
    flag: f => !!WORLD_STATE.flags[f],
    sw: g => !!ms.sw[g],
    slotsDone: g => Object.values(m.objects).filter(o => o.type === 'slot' && o.group === g).every(o => ms.slots[o.x + ',' + o.y]),
    platesDone: g => Object.values(m.objects).filter(o => o.type === 'plate' && o.group === g).every(o => crateAt(m, o.x, o.y)),
    seqDone: g => !!ms.seq[g + ':done'],
    combo: (g, pattern) => pattern.every((v, i) => !!ms.sw[g + i] === !!v),
  };
}
function visible(m, o) {
  if (o.talk && typeof NPC_AWAY !== 'undefined' && NPC_AWAY[o.talk]) return false;   // har løpt vekk til neste områdeskifte
  return !o.cond || o.cond(stateHelpers(m));
}
function objAt(m, x, y) { const o = m.objects[x + ',' + y]; return o && visible(m, o) ? o : null; }
function crateAt(m, x, y) {
  const ms = mapState(m.id);
  return m.crates.find(c => (ms.crates[c.id] || (c.x + ',' + c.y)) === x + ',' + y) || null;
}
function tileAt(m, x, y) {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return '#';
  const ch = m.tiles[y][x];
  if (CLEARED_AS[ch] && mapState(m.id).cleared[x + ',' + y]) return CLEARED_AS[ch];
  return ch;
}
function objSolid(m, o) {
  const ms = mapState(m.id), key = o.x + ',' + o.y;
  switch (o.type) {
    case 'npc': case 'sign': case 'switch': case 'node': case 'thing': case 'deco': return true;
    case 'item': return !WORLD_STATE.flags[o.flag];
    case 'slot': return !ms.slots[key];
    case 'gate': return !(o.open && o.open(stateHelpers(m)));
    default: return false; // warp, event, plate, portal
  }
}
function walkable(m, x, y) {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false;
  if (crateAt(m, x, y)) return false;
  const o = objAt(m, x, y);
  if (o && objSolid(m, o)) return false;
  const ch = tileAt(m, x, y), t = TILES[ch] || TILES['#'];
  if (ch === '~') return WORLD_STATE.abilities.has('seile');
  if (ch === 'p') return WORLD_STATE.abilities.has('gravitasjon');
  return !!t.walk;
}
function zoneAt(m, x, y) { return m.zones.find(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) || null; }
function encounterZone(m, x, y) {
  if (m.noWild) return null;
  const z = zoneAt(m, x, y);
  if (!z) return null;
  return (z.all || (TILES[tileAt(m, x, y)] || {}).enc) ? z : null;
}
// Treneren som ser spilleren (vendt mot spilleren, inntil 4 ruter, fri sikt)
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function spottedBy(m, px, py) {
  for (const o of Object.values(m.objects)) {
    if (o.type !== 'npc' || !o.trainer || o.sight === false || WORLD_STATE.beaten.has(o.trainer) || !visible(m, o)) continue;
    const [dx, dy] = DIRV[o.dir];
    for (let d = 1; d <= 4; d++) {
      const x = o.x + dx * d, y = o.y + dy * d;
      if (x === px && y === py) return o;
      if (!walkable(m, x, y)) break;
    }
  }
  return null;
}

// ---------- Tegning ----------
// Grafikk fra pakken (16 px fliser og 24×32 gangfigurer), tegnet i heltallsskala 2 med nærmeste nabo.
const PX = TILE / 16;
const TILE_IMG = {
  '.': 'path', ':': 'gravel', 'q': 'cobble', 'g': 'grass', '_': 'floor_stone', 'f': 'floor_wood', 'c': 'rock_floor', 'x': 'dirt', 's': 'sand', '=': 'dock',
  ',': 'tall_grass', ';': 'dark_grass', 'm': 'dark_grass', '#': 'wall', 'k': 'desk', 'K': 'stand', 'E': 'chem_barrier', 'O': 'crate',
  'M': 'power_box', 'R': 'rock_barrier', 'U': 'construction_gap', 'p': 'portal', 'X': 'digital_lock', 'Y': 'small_tree', 'T': 'pine',
};
const OVERLAY_TILES = new Set(['k', 'K', 'E', 'O', 'M', 'R', 'U', 'p', 'X', 'Y', 'T']); // tegnes oppå bakken
const WIMG = {};
function wimg(src) { return WIMG[src] || (WIMG[src] = Object.assign(new Image(), { src })); }
function blit(ctx, src, sx, sy, sw, sh, dx, dy, dw, dh) {
  const i = wimg(src); if (!i.complete || !i.naturalWidth) return false;
  ctx.drawImage(i, sx, sy, sw, sh, Math.round(dx), Math.round(dy), dw, dh); return true;
}
function tileImg(ctx, name, px, py) {
  const i = wimg('assets/tiles/' + name + '.png'); if (!i.complete || !i.naturalWidth) return false;
  if (i.naturalWidth > 16 && i.naturalWidth === i.naturalHeight) { ctx.drawImage(i, px, py, TILE, TILE); return true; } // 32×32-objekt: én rute
  ctx.drawImage(i, 0, 0, 16, 16, px, py, TILE, TILE); return true;
}
function groundFor(m) { return m.id === 'trondheim' || m.outdoor ? 'grass' : m.dark ? 'rock_floor' : 'floor_stone'; }

let DRAW_MAP = null;
const regionAtXY = (x, y) => (typeof OW_REGIONS !== 'undefined' ? (OW_REGIONS.find(([n, rx, ry, w, h]) => !n.startsWith('rute_') && x >= rx && y >= ry && x < rx + w && y < ry + h) || [])[0] : null);
function drawWorld(ctx, m, player) {
  DRAW_MAP = m;
  const W = VIEW_W * TILE, H = VIEW_H * TILE;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0b1320'; ctx.fillRect(0, 0, W, H);
  // Kameraet følger den glidende posisjonen (player.ox/oy = pikselforskyvning mens et steg pågår)
  const fx = player.x + (player.ox || 0) / TILE, fy = player.y + (player.oy || 0) / TILE;
  const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
  const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
  const t = performance.now() / 1000, ms = mapState(m.id), ground = groundFor(m);
  const cx0 = Math.floor(camX), cy0 = Math.floor(camY), outdoor = (m.id === 'trondheim' || m.outdoor) && typeof drawTerrain === 'function';
  for (let y = -1; y <= VIEW_H + 1; y++) for (let x = -1; x <= VIEW_W + 1; x++) {
    const mx = x + cx0, my = y + cy0;
    if (mx < 0 || my < 0 || mx >= m.w || my >= m.h) continue;
    let ch = tileAt(m, mx, my); const px = Math.round((mx - camX) * TILE), py = Math.round((my - camY) * TILE);
    if (ch === 'B' && outdoor && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => tileAt(m, mx + dx, my + dy) === '~')) ch = '~';   // skip/brygge i vannet
    if (!(outdoor && drawTerrain(ctx, m, ch, px, py, mx, my, t))) {
      if (outdoor && OVERLAY_TILES.has(ch)) drawTerrain(ctx, m, 'g', px, py, mx, my, t);  // hinder oppå gress, ikke grå flis
      drawTile(ctx, ch, px, py, mx, my, t, outdoor && OVERLAY_TILES.has(ch) ? null : ground);
    }
  }
  if (outdoor && m.marks.size && typeof drawMarks === 'function') drawMarks(ctx, m, camX, camY, t);
  if (outdoor) drawForest(ctx, m, camX, camY, t);
  // fasader (bygninger), sortert ovenfra og ned
  if (!m.facadesSorted) { m.facades.sort((a, b) => a.y + a.h - b.y - b.h); m.facadesSorted = true; }   // nordligst først
  // Bygningene sorteres sammen med personene etter nederste rad: står du nord for et hus, dekker taket føttene dine
  // (du er bak huset), og står du sør for det, er du foran. Ellers ser det ut som man kan gå oppå taket.
  const layered = [];
  for (const f of m.facades) layered.push({ y: f.y + f.h - 1.5, draw: () => drawFacade(f) });
  function drawFacade(f) {
    // Vanlige bygninger tegnes av terrain.js i samme stil som resten; landemerker bruker bildet sitt
    const gen = m.id === 'trondheim' && f.src.startsWith('buildings/') && typeof genFacade === 'function';
    const i = gen ? genFacade(f.src, f.w, f.h, REGION_ACCENT[regionAtXY(f.x, f.y)] || '#475569', (f.x * 7 + f.y * 13) % 4) : wimg('assets/' + f.src);
    if (!gen && (!i.complete || !i.naturalWidth)) return;
    if (gen) {
      const bx = (f.x - camX) * TILE - PX, by = (f.y + f.h - camY) * TILE - i.height * PX + PX * 2;
      ctx.fillStyle = 'rgba(20,40,20,0.22)'; ctx.fillRect(Math.round(bx + 6), Math.round(by + i.height * PX - 6), f.w * TILE, 8);   // skygge
      ctx.drawImage(i, Math.round(bx), Math.round(by), i.width * PX, i.height * PX);
      return;
    }
    const w = i.naturalWidth * PX, h = i.naturalHeight * PX;
    const bx = (f.x - camX) * TILE + f.w * TILE / 2 - w / 2, by = (f.y + f.h - camY) * TILE - h + 6;
    if (bx > W || by > H || bx + w < 0 || by + h < 0) return;
    ctx.drawImage(i, Math.round(bx), Math.round(by), w, h);
  }
  // objekter (personer sorteres på y så føttene overlapper riktig)
  const persons = layered;
  for (const o of Object.values(m.objects)) {
    if (!visible(m, o)) continue;
    const px = ((o.rx ?? o.x) - camX) * TILE, py = ((o.ry ?? o.y) - camY) * TILE;   // rx/ry: NPC midt i et skriptet steg
    if (px < -TILE * 2 || py < -TILE * 2 || px > W + TILE || py > H + TILE) continue;
    if (o.type === 'npc') persons.push({ y: o.ry ?? o.y, draw: () => drawPerson(ctx, px, py, o.color, o.idleDir || o.dir, false, walkerFor(o), !!o.moving, t) });
    else if (o.type === 'deco' && ['oak', 'birch', 'lamp', 'small_tree', 'v8_campervan'].includes(o.img)) persons.push({ y: o.y, draw: () => drawObject(ctx, m, o, px, py, ms, t) });
    else drawObject(ctx, m, o, px, py, ms, t);
  }
  for (const c of m.crates) {
    const [cx, cy] = (ms.crates[c.id] || (c.x + ',' + c.y)).split(',').map(Number);
    const px = (cx - camX) * TILE, py = (cy - camY) * TILE;
    if (!tileImg(ctx, 'crate', px, py)) { ctx.fillStyle = '#a16207'; ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6); }
  }
  if (typeof livePersons === 'function') livePersons(persons, ctx, m, camX, camY, t);   // venner på kartet (js/live.js)
  if (player.follower && typeof drawFollower === 'function') {
    const f = player.follower, ffx = (f.x - camX) * TILE + (f.ox || 0), ffy = (f.y - camY) * TILE + (f.oy || 0);
    persons.push({ y: f.y - 0.01, draw: () => drawFollower(ctx, ffx, ffy, f, t) });
  }
  const ppx = (player.x - camX) * TILE + (player.ox || 0), ppy = (player.y - camY) * TILE + (player.oy || 0);
  const under = tileAt(m, player.x, player.y);
  persons.push({ y: player.y, draw: () => {
    if (under === '~' && !blit(ctx, 'assets/tiles/boat.png', 0, 0, 32, 32, ppx - 8, ppy - 4, 48, 48)) { ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.ellipse(ppx + 16, ppy + 26, 15, 6, 0, 0, 7); ctx.fill(); }
    if (under === 'p') { ctx.fillStyle = 'rgba(236,72,153,0.5)'; ctx.beginPath(); ctx.ellipse(ppx + 16, ppy + 28, 14, 5, 0, 0, 7); ctx.fill(); }
    if (player.cycling) {   // sykkel under spilleren
      const side = player.dir === 'left' || player.dir === 'right';
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 2;
      if (side) { for (const wx of [ppx + 6, ppx + 26]) { ctx.beginPath(); ctx.arc(wx, ppy + 26, 6, 0, 7); ctx.stroke(); } ctx.strokeStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(ppx + 6, ppy + 26); ctx.lineTo(ppx + 16, ppy + 18); ctx.lineTo(ppx + 26, ppy + 26); ctx.stroke(); }
      else { ctx.fillStyle = '#111827'; ctx.fillRect(ppx + 14, ppy + 16, 4, 16); ctx.fillStyle = '#dc2626'; ctx.fillRect(ppx + 15, ppy + 20, 2, 8); ctx.fillStyle = '#6b7280'; ctx.fillRect(ppx + 8, ppy + 17, 16, 2); }
    }
    drawPerson(ctx, ppx, ppy, player.color || '#0f766e', player.dir, true, (typeof SKINS !== 'undefined' && player.skinId && SKINS[player.skinId]?.sprite) || 'spiller_01', !!player.moving, t);
  } });
  const decks = m.decks && m.decks.size && typeof drawDecks === 'function';
  if (decks && player.lvl === 1) drawDecks(ctx, m, camX, camY);          // på broen: broen under spilleren
  persons.sort((a, b) => a.y - b.y).forEach(p => p.draw());
  if (decks && player.lvl !== 1) drawDecks(ctx, m, camX, camY);          // under broen: broen over spilleren
  if (outdoor && m.over.length && typeof drawOverhead === 'function') drawOverhead(ctx, m, camX, camY, t);
  // etiketter
  ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  for (const l of m.labels) {
    const lx = (l.x - camX) * TILE + l.w * TILE / 2, ly = (l.y - camY) * TILE + 14;
    if (lx < -300 || lx > W + 300 || ly < -20 || ly > H + 20) continue;
    // Utendørs vises navnet bare når du er i nærheten (som et skilt), og tones inn
    let alpha = 1;
    if (m.id === 'trondheim') {
      const d = Math.hypot(l.x + l.w / 2 - (fx + 0.5), l.y + 2 - fy);
      alpha = Math.max(0, Math.min(1, (6 - d) / 2));
      if (!alpha) continue;
    }
    const tw = Math.min(l.w * 32 - 8, ctx.measureText(l.text).width + 14);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(255,253,246,0.92)'; ctx.beginPath(); ctx.roundRect(lx - tw / 2, ly - 12, tw, 18, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(31,41,55,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#1f2937'; ctx.fillText(l.text, lx, ly + 1);
    ctx.globalAlpha = 1;
  }
  if ((m.id === 'trondheim' || m.outdoor) && typeof ambience === 'function') ambience(ctx, m, camX, camY, W, H, t);
  if (m.dark) {
    const lit = WORLD_STATE.abilities.has('lys');
    const nv = typeof V9SYS !== 'undefined' ? V9SYS.lightBonus() : 0;   // V9 Nattesyn: større lysradius, ingen Lys-port
    const g = ctx.createRadialGradient(ppx + 16, ppy + 16, (lit ? 140 : 50) + nv, ppx + 16, ppy + 16, (lit ? 420 : 220) + nv);
    g.addColorStop(0, 'rgba(10,0,25,0)'); g.addColorStop(1, `rgba(10,0,25,${lit ? 0.55 : 0.85})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
}

function drawTile(ctx, ch, px, py, mx, my, t, ground) {
  const T = TILES[ch] || TILES['#'];
  if (ch === '~' || ch === '*' || ch === 'w') {
    const src = ch === 'w' ? 'assets/tiles/deep_water_anim.png' : 'assets/tiles/water_anim.png', f = Math.floor(t * 1000 / 220 + (mx + my) % 4) % 4;
    if (blit(ctx, src, f * 16, 0, 16, 16, px, py, TILE, TILE)) { if (ch === '*') { ctx.fillStyle = 'rgba(16,185,129,0.18)'; ctx.fillRect(px, py, TILE, TILE); } return; }
  } else if (ch === 'v') { ctx.fillStyle = '#05050a'; ctx.fillRect(px, py, TILE, TILE); return; }
  else if (ch === 'B') { if (tileImg(ctx, ground === 'grass' ? 'grass' : ground, px, py)) return; }
  else if (ch === 'T') {
    // Skog: blanding av furu, eik og bjørk på gress
    if (tileImg(ctx, ground === 'grass' ? 'grass' : ground, px, py)) {
      const h = ((mx * 73856093) ^ (my * 19349663)) >>> 0;
      tileImg(ctx, h % 7 < 4 ? 'pine' : h % 7 < 6 ? 'oak' : 'birch', px, py); return;
    }
  } else if (ch === 'g') {
    // Plen med litt variasjon: blomster og mørkere gressflekker her og der
    if (tileImg(ctx, 'grass', px, py)) {
      const h = ((mx * 2654435761) ^ (my * 40503)) >>> 0;
      if (h % 23 === 0) tileImg(ctx, 'flower', px, py);
      else if (h % 11 === 0) { ctx.globalAlpha = 0.5; tileImg(ctx, 'grass_dark', px, py); ctx.globalAlpha = 1; }
      return;
    }
  } else if (ch === 'q') {
    if (tileImg(ctx, 'floor_stone', px, py)) {
      // myk kant mot plen
      ctx.fillStyle = 'rgba(30,41,59,0.18)';
      const m = DRAW_MAP;
      if (m) {
        if (m.tiles[my - 1]?.[mx] === 'g') ctx.fillRect(px, py, TILE, 3);
        if (m.tiles[my + 1]?.[mx] === 'g') ctx.fillRect(px, py + TILE - 3, TILE, 3);
        if (m.tiles[my]?.[mx - 1] === 'g') ctx.fillRect(px, py, 3, TILE);
        if (m.tiles[my]?.[mx + 1] === 'g') ctx.fillRect(px + TILE - 3, py, 3, TILE);
      }
      return;
    }
  } else {
    const name = TILE_IMG[ch];
    if (name) {
      const base = OVERLAY_TILES.has(ch) ? (ch === 'k' || ch === 'K' || ch === 'X' || ch === 'M' ? (ground === 'grass' ? 'cobble' : ground) : ground) : null;
      if ((!base || tileImg(ctx, base, px, py)) && tileImg(ctx, name, px, py)) {
        if (ch === 'm') { ctx.fillStyle = 'rgba(76,29,149,0.35)'; ctx.fillRect(px, py, TILE, TILE); }
        if (ch === 'x') { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(px, py, TILE, TILE); }
        return;
      }
    }
  }
  ctx.fillStyle = T.color; ctx.fillRect(px, py, TILE, TILE);
}

function drawObject(ctx, m, o, px, py, ms, t) {
  const key = o.x + ',' + o.y;
  switch (o.type) {
    case 'deco': if (!(typeof drawProp === 'function' && drawProp(ctx, o.img, px, py, t))) tileImg(ctx, o.img, px, py); break;
    case 'sign': if (!tileImg(ctx, 'sign', px, py)) { ctx.fillStyle = '#a16207'; ctx.fillRect(px + 14, py + 16, 4, 14); ctx.fillStyle = '#fde68a'; ctx.fillRect(px + 5, py + 5, 22, 14); } break;
    case 'item': if (!WORLD_STATE.flags[o.flag]) tileImg(ctx, 'capsule_pickup', px, py); break;
    case 'warp': if (!o.door) { if (!tileImg(ctx, 'stairs', px, py)) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(px + 4, py + 4, 24, 24); } }
      else if (!m.facades.length || m.id !== 'trondheim') { ctx.fillStyle = 'rgba(17,24,39,0.6)'; ctx.fillRect(px + 6, py + 2, 20, 30); } break;
    case 'switch': { const on = !!ms.sw[o.group]; ctx.fillStyle = '#374151'; ctx.fillRect(px + 8, py + 18, 16, 10); ctx.strokeStyle = on ? '#22c55e' : '#ef4444'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 16, py + 20); ctx.lineTo(px + (on ? 24 : 8), py + 6); ctx.stroke(); ctx.lineWidth = 1; break; }
    case 'gate': {
      const shut = objSolid(m, o);
      if (o.water) {   // sluseport: fullt vann når den er stengt, tom kanal når den er åpen
        ctx.fillStyle = shut ? '#2563eb' : '#334155'; ctx.fillRect(px, py, TILE, TILE);
        ctx.strokeStyle = shut ? 'rgba(191,219,254,.8)' : 'rgba(148,163,184,.5)'; ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) { const yy = py + 7 + k * 9 + (shut ? Math.sin(t / 300 + k) * 1.5 : 0); ctx.beginPath(); ctx.moveTo(px + 3, yy); ctx.lineTo(px + 29, yy); ctx.stroke(); }
        ctx.lineWidth = 1; ctx.fillStyle = '#0f172a'; ctx.fillRect(px, py, 3, TILE); ctx.fillRect(px + 29, py, 3, TILE);
      } else if (shut) { if (!tileImg(ctx, 'gate', px, py)) { ctx.fillStyle = o.color || '#475569'; ctx.fillRect(px, py, TILE, TILE); } }
      if (o.lamps) o.lamps.forEach((g, k) => {   // lamper som viser hvilke ventiler som står åpne
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(px + 7 + k * 9, py + 5, 4, 0, 7); ctx.fill();
        ctx.fillStyle = ms.sw[g] ? '#4ade80' : '#7f1d1d'; ctx.beginPath(); ctx.arc(px + 7 + k * 9, py + 5, 3, 0, 7); ctx.fill();
      });
      break;
    }
    case 'slot': if (!ms.slots[key]) { ctx.fillStyle = '#0a0a0a'; ctx.fillRect(px, py, TILE, TILE); ctx.strokeStyle = '#fbbf24'; ctx.setLineDash([4, 3]); ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6); ctx.setLineDash([]); }
      else { ctx.fillStyle = o.fillColor || '#92400e'; ctx.fillRect(px + 2, py + 6, TILE - 4, TILE - 12); } break;
    case 'plate': ctx.fillStyle = crateAt(m, o.x, o.y) ? '#22c55e' : '#f59e0b'; ctx.fillRect(px + 6, py + 6, 20, 20); break;
    case 'portal': if (!tileImg(ctx, 'portal', px, py)) { ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px + 16, py + 16, 11, 13, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1; } break;
    case 'node': { const done = ms.seq[o.group + ':done'] || (ms.seq[o.group] || 0) > o.n;
      ctx.fillStyle = done ? '#22d3ee' : '#164e63'; ctx.fillRect(px + 4, py + 4, 24, 24); ctx.fillStyle = '#fff'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.fillText(o.label ?? '', px + 16, py + 21); break; }
    case 'thing': if (o.lever) {   // spak med synlig stilling (grønn = åpen/tømt)
        const on = !!ms.sw[o.lever]; ctx.fillStyle = '#374151'; ctx.fillRect(px + 7, py + 18, 18, 11); ctx.strokeStyle = on ? '#22c55e' : '#ef4444'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(px + 16, py + 20); ctx.lineTo(px + (on ? 25 : 7), py + 5); ctx.stroke(); ctx.lineWidth = 1;
        if (o.glyph) { ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.glyph, px + 16, py + 28); }
        break;
      }
      if (o.img && typeof drawProp === 'function' && drawProp(ctx, o.img, px, py, t)) break; ctx.fillStyle = o.color || '#6b7280'; ctx.fillRect(px + 4, py + 6, 24, 22); if (o.glyph) { ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.glyph, px + 16, py + 22); } break;
  }
}

// Person: gangfigur fra pakken (4 retninger × 3 bilder, gangsekvens 0-1-0-2) med reserve-tegning.
const WALK_DIRS = ['down', 'left', 'right', 'up'], WALK_SEQ = [0, 1, 0, 2];
function drawPerson(ctx, px, py, color, dir, isPlayer, sheet, moving, t) {
  if (sheet && sheet.startsWith('assets/')) {
    // V6-skin: 3 kolonner (gange, midtrammen er stillestående) × 4 retninger, 24×32
    const row = Math.max(0, WALK_DIRS.indexOf(dir)), f = moving ? WALK_SEQ[Math.floor((t || 0) * 1000 / 125) % 4] : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 29, 11, 4, 0, 0, 7); ctx.fill();
    if (blit(ctx, sheet, f * 24, row * 32, 24, 32, px + 16 - 12 * PX, py + 31 - 30 * PX, 24 * PX, 32 * PX)) return;
    sheet = 'spiller_01';
  }
  if (sheet) {
    const row = Math.max(0, WALK_DIRS.indexOf(dir)), f = moving ? WALK_SEQ[Math.floor((t || 0) * 1000 / 125) % 4] : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 29, 11, 4, 0, 0, 7); ctx.fill();
    if (blit(ctx, 'assets/chars/' + sheet + '.png', f * 24, row * 32, 24, 32, px + 16 - 12 * PX, py + 31 - 30 * PX, 24 * PX, 32 * PX)) return;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 28, 10, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(px + 9, py + 13, 14, 14);
  ctx.fillStyle = '#fcd9b6'; ctx.beginPath(); ctx.arc(px + 16, py + 10, 7, 0, 7); ctx.fill();
  if (isPlayer) { ctx.fillStyle = '#facc15'; ctx.fillRect(px + 9, py + 2, 14, 4); }
  const d = DIRV[dir] || [0, 1];
  if (dir !== 'up') { ctx.fillStyle = '#111'; ctx.fillRect(px + 13 + d[0] * 3, py + 9, 2, 2); ctx.fillRect(px + 18 + d[0] * 3, py + 9, 2, 2); }
}

// Plassholder-tegning av en Siving-Mon (sett sprite: 'URL' på arten for å bruke et bilde)
function drawMon(ctx, speciesId, cx, cy, size, flip) {
  const sp = SPECIES[speciesId];
  if (!sp) return;
  const src = flip && sp.back ? sp.back : sp.sprite;
  if (src) {
    const img = drawMon.cache[src] ||= Object.assign(new Image(), { src });
    if (img.complete && img.naturalWidth) { ctx.imageSmoothingEnabled = false; ctx.drawImage(img, cx - size, cy - size, size * 2, size * 2); return; }
  }
  const s = size, c = sp.color;
  ctx.save(); ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, s * 0.95, s * 0.8, s * 0.2, 0, 0, 7); ctx.fill();
  if (sp.legendary) { ctx.strokeStyle = 'rgba(250,204,21,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, s * 1.1, 0, 7); ctx.stroke(); }
  ctx.fillStyle = c; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  switch (sp.shape) {
    case 'fish': ctx.ellipse(0, 0, s * 0.8, s * 0.5, 0, 0, 7); ctx.moveTo(-s * 0.7, 0); ctx.lineTo(-s * 1.1, -s * 0.4); ctx.lineTo(-s * 1.1, s * 0.4); ctx.closePath(); break;
    case 'angler': ctx.ellipse(0, 0, s * 0.8, s * 0.6, 0, 0, 7); ctx.moveTo(s * 0.4, -s * 0.5); ctx.quadraticCurveTo(s * 0.6, -s * 1.1, s * 0.95, -s * 0.8); break;
    case 'eel': for (let i = 0; i <= 10; i++) ctx.lineTo(-s + i * s * 0.2, Math.sin(i) * s * 0.3); ctx.lineWidth = s * 0.3; ctx.strokeStyle = c; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(s, Math.sin(10) * s * 0.3, s * 0.25, 0, 7); break;
    case 'gear': for (let i = 0; i < 16; i++) { const r = i % 2 ? s * 0.65 : s * 0.85, a = i * Math.PI / 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); break;
    case 'horn': ctx.moveTo(-s * 0.8, -s * 0.2); ctx.lineTo(s * 0.4, -s * 0.7); ctx.lineTo(s * 0.4, s * 0.7); ctx.lineTo(-s * 0.8, s * 0.2); ctx.closePath(); break;
    case 'yarn': ctx.arc(0, 0, s * 0.7, 0, 7); break;
    case 'jelly': ctx.arc(0, -s * 0.1, s * 0.65, Math.PI, 0); ctx.lineTo(s * 0.65, s * 0.1); for (let i = 0; i <= 6; i++) ctx.lineTo(s * 0.65 - i * s * 0.217, s * (i % 2 ? 0.9 : 0.1)); ctx.closePath(); break;
    case 'octo': ctx.arc(0, -s * 0.2, s * 0.55, Math.PI, 0); ctx.lineTo(s * 0.55, s * 0.1); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(s * 0.55 - i * s * 0.14, s * 0.9, s * 0.55 - (i + 0.5) * s * 0.14, s * 0.1); ctx.closePath(); break;
    case 'flask': ctx.moveTo(-s * 0.2, -s * 0.9); ctx.lineTo(s * 0.2, -s * 0.9); ctx.lineTo(s * 0.2, -s * 0.3); ctx.lineTo(s * 0.75, s * 0.7); ctx.lineTo(-s * 0.75, s * 0.7); ctx.lineTo(-s * 0.2, -s * 0.3); ctx.closePath(); break;
    case 'drop': ctx.moveTo(0, -s * 0.9); ctx.quadraticCurveTo(s * 0.9, s * 0.3, 0, s * 0.75); ctx.quadraticCurveTo(-s * 0.9, s * 0.3, 0, -s * 0.9); break;
    case 'coil': ctx.rect(-s * 0.6, -s * 0.7, s * 1.2, s * 1.4); break;
    case 'rock': ctx.moveTo(-s * 0.8, s * 0.6); ctx.lineTo(-s * 0.6, -s * 0.4); ctx.lineTo(-s * 0.1, -s * 0.8); ctx.lineTo(s * 0.6, -s * 0.5); ctx.lineTo(s * 0.85, s * 0.6); ctx.closePath(); break;
    case 'block': ctx.rect(-s * 0.75, -s * 0.6, s * 1.5, s * 1.3); break;
    case 'tree': ctx.moveTo(0, -s * 0.95); ctx.lineTo(s * 0.7, s * 0.4); ctx.lineTo(s * 0.15, s * 0.4); ctx.lineTo(s * 0.15, s * 0.85); ctx.lineTo(-s * 0.15, s * 0.85); ctx.lineTo(-s * 0.15, s * 0.4); ctx.lineTo(-s * 0.7, s * 0.4); ctx.closePath(); break;
    case 'mush': ctx.arc(0, -s * 0.1, s * 0.75, Math.PI, 0); ctx.lineTo(s * 0.25, -s * 0.1); ctx.lineTo(s * 0.25, s * 0.8); ctx.lineTo(-s * 0.25, s * 0.8); ctx.lineTo(-s * 0.25, -s * 0.1); ctx.closePath(); break;
    case 'bug': ctx.ellipse(0, 0, s * 0.55, s * 0.75, 0, 0, 7); for (let i = -1; i <= 1; i++) { ctx.moveTo(-s * 0.5, i * s * 0.35); ctx.lineTo(-s * 0.9, i * s * 0.45); ctx.moveTo(s * 0.5, i * s * 0.35); ctx.lineTo(s * 0.9, i * s * 0.45); } break;
    case 'crab': ctx.ellipse(0, s * 0.1, s * 0.75, s * 0.45, 0, 0, 7); ctx.moveTo(s * 0.95, -s * 0.5); ctx.arc(s * 0.75, -s * 0.5, s * 0.2, 0, 7); ctx.moveTo(-s * 0.55, -s * 0.5); ctx.arc(-s * 0.75, -s * 0.5, s * 0.2, 0, 7); break;
    case 'bird': ctx.ellipse(0, s * 0.1, s * 0.6, s * 0.45, 0, 0, 7); ctx.moveTo(s * 0.5, -s * 0.2); ctx.lineTo(s * 1.0, -s * 0.05); ctx.lineTo(s * 0.5, s * 0.05); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(-s * 0.9, -s * 0.5); ctx.lineTo(-s * 0.5, s * 0.2); break;
    case 'ghost': ctx.arc(0, -s * 0.15, s * 0.65, Math.PI, 0); ctx.lineTo(s * 0.65, s * 0.8); for (let i = 1; i <= 4; i++) ctx.lineTo(s * 0.65 - i * s * 0.325, s * (i % 2 ? 0.55 : 0.8)); ctx.closePath(); break;
    case 'shell': for (let a = 0; a < 12; a += 0.3) ctx.lineTo(Math.cos(a) * s * 0.07 * a, Math.sin(a) * s * 0.07 * a); break;
    case 'tri': ctx.moveTo(0, s * 0.8); ctx.lineTo(s * 0.85, -s * 0.6); ctx.lineTo(-s * 0.85, -s * 0.6); ctx.closePath(); break;
    case 'star': for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.35 : s * 0.85, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); break;
    default: ctx.ellipse(0, s * 0.1, s * 0.8, s * 0.65, 0, 0, 7);
  }
  if (sp.shape === 'shell') { ctx.lineWidth = s * 0.25; ctx.strokeStyle = c; ctx.stroke(); } else { ctx.fill(); ctx.stroke(); }
  if (sp.types[1]) { ctx.fillStyle = TYPES[sp.types[1]].color; ctx.beginPath(); ctx.arc(-s * 0.35, s * 0.35, s * 0.16, 0, 7); ctx.fill(); }
  if (sp.shape !== 'gear') {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.15, s * 0.14, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.15, s * 0.07, 0, 7); ctx.fill();
  } else { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, 0, s * 0.15, 0, 7); ctx.fill(); }
  ctx.restore();
}
drawMon.cache = {};
