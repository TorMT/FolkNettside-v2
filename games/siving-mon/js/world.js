// Siving-Mon – kartmotor: flere kart, objektlag, puslespill, feltangrep-hindre, rendering.
// Kartene selv defineres i js/data/maps.js med defineMap(). Denne fila inneholder ikke innhold.

const TILE = 32, VIEW_W = 20, VIEW_H = 15;

// Flisetyper. walk: kan gå på. enc: ville monstre (hvis ruten ligger i en sone). field: feltangrep som fjerner/åpner hinderet.
const TILES = {
  '.': { color: '#d6c79a', walk: true },                    // sti / grus
  ':': { color: '#a8a29e', walk: true },                    // asfalt / by
  '_': { color: '#cbd5e1', walk: true },                    // Stripa / flislagt
  'f': { color: '#e7e5e4', walk: true },                    // innendørs gulv
  'c': { color: '#57534e', walk: true },                    // grotte / gruvegulv
  'x': { color: '#292524', walk: true },                    // mørk grunn (Dragvoll)
  's': { color: '#e9d8a6', walk: true },                    // sand / strand
  '=': { color: '#8b5e34', walk: true },                    // brygge / bro
  ',': { color: '#2f855a', walk: true, enc: true },         // høyt gress
  ';': { color: '#276749', walk: true, enc: true },         // tett gress
  'm': { color: '#2e1065', walk: true, enc: true },         // skyggekratt (Dragvoll)
  '*': { color: '#1e3a5f', walk: true, enc: true },         // grunt vann med monstre
  '~': { color: '#2b6cb0', walk: false, enc: true, field: 'fremdrift' }, // vann (Fremdrift)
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
  'R': { color: '#78716c', walk: false, field: 'boring' },        // fjellvegg
  'U': { color: '#1c1917', walk: false, field: 'konstruksjon' },  // ødelagt bro / ravine
  'p': { color: '#831843', walk: false, field: 'gravitasjon' },   // sveveplattform (gåbar med Gravitasjon)
  'X': { color: '#0e7490', walk: false, field: 'overstyring' },   // digital lås
};
// Når et hinder er fjernet, blir flisen til dette:
const CLEARED_AS = { E: '.', O: '.', M: ':', R: 'c', U: '=', X: 'f' };

// ---------- Kartdefinisjoner ----------
const MAP_DEFS = {};
function defineMap(id, def) { MAP_DEFS[id] = def; }
const MAP_CACHE = {};

// Byggeverktøy som kartdefinisjonene bruker (m.fill, m.npc, ...).
function makeBuilder(id, def) {
  const m = {
    id, name: def.name, w: def.w, h: def.h, region: def.region || id, dark: !!def.dark,
    tiles: [], objects: {}, zones: [], labels: [], crates: [], anchors: {}, onEnter: def.onEnter, noWild: !!def.noWild,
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
    // Navngitt ankerpunkt (dører og buss peker hit i stedet for på koordinater)
    anchor(name, x, y) { m.anchors[name] = { x, y }; },
    zone(x, y, w, h, table, opts = {}) { m.zones.push({ x, y, w, h, table, all: !!opts.all }); },
    // Bygning med dør nederst i midten som fører til et annet kart (eller en hendelse).
    building(x, y, w, h, text, door, color) {
      m.fill(x, y, w, h, 'B');
      const dx = x + Math.floor(w / 2), dy = y + h - 1;
      m.set(dx, dy, ':');
      put(dx, dy, Object.assign({ type: 'warp', door: true }, door));
      if (door.key) m.anchors[door.key] = { x: dx, y: dy + 1 };
      m.labels.push({ x, y, w, text, color });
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
  });
  return m;
}
function getMap(id) {
  if (!MAP_CACHE[id]) {
    const def = MAP_DEFS[id];
    if (!def) throw new Error('Ukjent kart: ' + id);
    const m = makeBuilder(id, def);
    def.build(m);
    MAP_CACHE[id] = m;
  }
  return MAP_CACHE[id];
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
function visible(m, o) { return !o.cond || o.cond(stateHelpers(m)); }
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
    case 'npc': case 'sign': case 'switch': case 'node': case 'thing': return true;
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
  if (ch === '~') return WORLD_STATE.abilities.has('fremdrift');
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
function drawWorld(ctx, m, player) {
  const W = VIEW_W * TILE, H = VIEW_H * TILE;
  ctx.fillStyle = '#0b1320'; ctx.fillRect(0, 0, W, H);
  const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, player.x - Math.floor(VIEW_W / 2)));
  const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, player.y - Math.floor(VIEW_H / 2)));
  const t = performance.now() / 1000, ms = mapState(m.id);
  for (let y = 0; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) {
    const mx = x + camX, my = y + camY;
    if (mx < 0 || my < 0 || mx >= m.w || my >= m.h) continue;
    const ch = tileAt(m, mx, my), px = x * TILE, py = y * TILE;
    drawTile(ctx, ch, px, py, mx, my, t);
  }
  // objekter
  for (const o of Object.values(m.objects)) {
    if (!visible(m, o)) continue;
    const px = (o.x - camX) * TILE, py = (o.y - camY) * TILE;
    if (px < -TILE || py < -TILE || px > W || py > H) continue;
    drawObject(ctx, m, o, px, py, ms, t);
  }
  for (const c of m.crates) {
    const [cx, cy] = (ms.crates[c.id] || (c.x + ',' + c.y)).split(',').map(Number);
    const px = (cx - camX) * TILE, py = (cy - camY) * TILE;
    ctx.fillStyle = '#a16207'; ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);
    ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2; ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6);
    ctx.beginPath(); ctx.arc(px + 16, py + 16, 7, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
  }
  // etiketter
  ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  for (const l of m.labels) {
    const lx = (l.x - camX) * TILE + l.w * TILE / 2, ly = (l.y - camY) * TILE + 14;
    if (lx < -300 || lx > W + 300 || ly < -20 || ly > H + 20) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(lx - l.w * 16 + 4, ly - 11, l.w * 32 - 8, 16);
    ctx.fillStyle = l.color || '#fff'; ctx.fillText(l.text, lx, ly + 1);
  }
  // spiller
  const ppx = (player.x - camX) * TILE, ppy = (player.y - camY) * TILE;
  const under = tileAt(m, player.x, player.y);
  if (under === '~') { ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.ellipse(ppx + 16, ppy + 26, 15, 6, 0, 0, 7); ctx.fill(); }
  if (under === 'p') { ctx.fillStyle = 'rgba(236,72,153,0.5)'; ctx.beginPath(); ctx.ellipse(ppx + 16, ppy + 28, 14, 5, 0, 0, 7); ctx.fill(); }
  drawPerson(ctx, ppx, ppy, player.color || '#0f766e', player.dir, true);
  if (m.dark) {
    const g = ctx.createRadialGradient(ppx + 16, ppy + 16, 60, ppx + 16, ppy + 16, 260);
    g.addColorStop(0, 'rgba(10,0,25,0)'); g.addColorStop(1, 'rgba(10,0,25,0.75)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
}

function drawTile(ctx, ch, px, py, mx, my, t) {
  const T = TILES[ch] || TILES['#'];
  ctx.fillStyle = T.color; ctx.fillRect(px, py, TILE, TILE);
  switch (ch) {
    case '~': case '*': case 'w': {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath();
      const o = Math.sin(t * 2 + mx + my) * 3;
      ctx.moveTo(px + 6, py + 14 + o); ctx.quadraticCurveTo(px + 16, py + 8 + o, px + 26, py + 14 + o); ctx.stroke(); break;
    }
    case ',': case ';': case 'm': {
      ctx.strokeStyle = ch === 'm' ? 'rgba(167,139,250,0.35)' : 'rgba(0,0,0,0.25)'; ctx.beginPath();
      for (const k of [8, 16, 24]) { ctx.moveTo(px + k, py + 28); ctx.lineTo(px + k + Math.sin(t * 2 + mx + k) * 3, py + 12); }
      ctx.stroke();
      if (ch === 'm' && (mx * 7 + my * 13) % 11 === 0) { ctx.fillStyle = '#fde047'; ctx.fillRect(px + 10, py + 12, 3, 3); ctx.fillRect(px + 18, py + 12, 3, 3); }
      break;
    }
    case 'T': ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(px + 16, py + 14, 12, 0, 7); ctx.fill(); break;
    case '#': ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(px, py, TILE, 4); break;
    case '=': ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(px, py + 10); ctx.lineTo(px + TILE, py + 10); ctx.moveTo(px, py + 22); ctx.lineTo(px + TILE, py + 22); ctx.stroke(); break;
    case 'K': ctx.fillStyle = '#fbcfe8'; ctx.fillRect(px + 2, py + 18, TILE - 4, 10); break;
    case 'k': ctx.fillStyle = '#a78bfa'; ctx.fillRect(px + 4, py + 8, TILE - 8, 12); break;
    case 'E': ctx.fillStyle = '#65a30d'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(px + 6 + i * 5, py + 18 + Math.sin(i * 2) * 6, 5, 0, 7); ctx.fill(); } break;
    case 'O': ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.ellipse(px + 16, py + 18, 13, 11, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#44403c'; ctx.stroke(); break;
    case 'M': ctx.fillStyle = '#1f2937'; ctx.fillRect(px + 4, py + 4, 24, 24); ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(px + 18, py + 6); ctx.lineTo(px + 10, py + 18); ctx.lineTo(px + 16, py + 18); ctx.lineTo(px + 13, py + 27); ctx.lineTo(px + 22, py + 14); ctx.lineTo(px + 16, py + 14); ctx.closePath(); ctx.fill(); break;
    case 'R': ctx.fillStyle = '#57534e'; ctx.fillRect(px, py, TILE, TILE); ctx.strokeStyle = '#a8a29e'; ctx.beginPath(); ctx.moveTo(px + 6, py + 6); ctx.lineTo(px + 16, py + 18); ctx.lineTo(px + 26, py + 10); ctx.moveTo(px + 16, py + 18); ctx.lineTo(px + 14, py + 28); ctx.stroke(); break;
    case 'U': ctx.fillStyle = '#7c2d12'; ctx.fillRect(px, py + 12, 8, 8); ctx.fillRect(px + 24, py + 12, 8, 8); break;
    case 'p': ctx.strokeStyle = 'rgba(244,114,182,0.7)'; ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6); break;
    case 'X': ctx.fillStyle = '#22d3ee'; ctx.fillRect(px + 12, py + 6, 8, 20); ctx.fillStyle = '#083344'; ctx.fillRect(px + 14, py + 14, 4, 4); break;
    case 'v': ctx.fillStyle = 'rgba(255,255,255,0.03)'; if ((mx + my) % 5 === 0) ctx.fillRect(px + 15, py + 15, 2, 2); break;
  }
}

function drawObject(ctx, m, o, px, py, ms, t) {
  const key = o.x + ',' + o.y;
  switch (o.type) {
    case 'npc': drawPerson(ctx, px, py, o.color, o.dir); break;
    case 'sign': ctx.fillStyle = '#a16207'; ctx.fillRect(px + 14, py + 16, 4, 14); ctx.fillStyle = '#fde68a'; ctx.fillRect(px + 5, py + 5, 22, 14); break;
    case 'item': if (!WORLD_STATE.flags[o.flag]) { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(px + 16, py + 18, 7, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(px + 16, py + 18, 7, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#111'; ctx.stroke(); } break;
    case 'warp': if (!o.door) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(px + 4, py + 4, 24, 24); ctx.fillStyle = '#e5e7eb'; for (let i = 0; i < 3; i++) ctx.fillRect(px + 6, py + 8 + i * 7, 20, 3); }
      else { ctx.fillStyle = '#111827'; ctx.fillRect(px + 6, py + 2, 20, 30); ctx.fillStyle = '#facc15'; ctx.fillRect(px + 21, py + 16, 3, 3); } break;
    case 'switch': { const on = !!ms.sw[o.group]; ctx.fillStyle = '#374151'; ctx.fillRect(px + 8, py + 18, 16, 10); ctx.strokeStyle = on ? '#22c55e' : '#ef4444'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 16, py + 20); ctx.lineTo(px + (on ? 24 : 8), py + 6); ctx.stroke(); ctx.lineWidth = 1; break; }
    case 'gate': if (objSolid(m, o)) { ctx.fillStyle = o.color || '#475569'; ctx.fillRect(px, py, TILE, TILE); ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 4; i++) ctx.fillRect(px + 3 + i * 8, py + 2, 3, 28); } break;
    case 'slot': if (!ms.slots[key]) { ctx.fillStyle = '#0a0a0a'; ctx.fillRect(px, py, TILE, TILE); ctx.strokeStyle = '#fbbf24'; ctx.setLineDash([4, 3]); ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6); ctx.setLineDash([]); }
      else { ctx.fillStyle = o.fillColor || '#92400e'; ctx.fillRect(px + 2, py + 6, TILE - 4, TILE - 12); } break;
    case 'plate': ctx.fillStyle = crateAt(m, o.x, o.y) ? '#22c55e' : '#f59e0b'; ctx.fillRect(px + 6, py + 6, 20, 20); break;
    case 'portal': ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px + 16, py + 16, 11, 13, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = `rgba(236,72,153,${0.25 + 0.2 * Math.sin(t * 3)})`; ctx.fill(); break;
    case 'node': { const done = ms.seq[o.group + ':done'] || (ms.seq[o.group] || 0) > o.n;
      ctx.fillStyle = done ? '#22d3ee' : '#164e63'; ctx.fillRect(px + 4, py + 4, 24, 24); ctx.fillStyle = '#fff'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.fillText(o.label ?? '', px + 16, py + 21); break; }
    case 'thing': ctx.fillStyle = o.color || '#6b7280'; ctx.fillRect(px + 4, py + 6, 24, 22); if (o.glyph) { ctx.fillStyle = '#fff'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.glyph, px + 16, py + 22); } break;
  }
}

function drawPerson(ctx, px, py, color, dir, isPlayer) {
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
  if (sp.sprite) {
    const img = drawMon.cache[sp.sprite] ||= Object.assign(new Image(), { src: sp.sprite });
    if (img.complete && img.naturalWidth) { ctx.drawImage(img, cx - size, cy - size, size * 2, size * 2); return; }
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
