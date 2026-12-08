// Siving-Mon – samlet uttrykk for utendørskartet. Bakken tegnes prosedyrisk i én felles palett i stedet for løse 16×16-fliser:
// sømløst gress med tuster, stier og plasser med avrundede kanter mot gresset, strandkant og skum langs vannet, høyt gress
// som svaier, og en tett skog der trærne overlapper hverandre. Gjenstander, bygninger og personer tegnes som før oppå.
// Brukes bare for oververdenen (innendørs kart har egne fliser).

const PAL = {
  grass: '#7cc35e', grassDark: '#64ab4c', grassLight: '#93d470', forest: '#5d9e4a',
  dirt: '#e3c690', dirtEdge: '#b98f58', dirtSpeck: '#c9a46b',
  stone: '#cdd0d8', stoneEdge: '#959aab', stoneSeam: 'rgba(70,78,100,0.16)', stoneHi: 'rgba(255,255,255,0.35)',
  sand: '#efd9a0', sandEdge: '#cfb071',
  blade: '#3f8d3a', bladeTip: '#73c45a', bladeDark: '#2f6f33', foam: 'rgba(255,255,255,0.55)',
};
// Terrengklasse per flis. Flater av samme klasse flyter sammen; kanter mot andre klasser rundes av.
const TCLASS = { g: 'grass', T: 'forest', B: 'grass', ',': 'tall', ';': 'dark', m: 'dark', '.': 'dirt', x: 'dirt', q: 'stone', ':': 'stone', _: 'stone', s: 'sand', '~': 'water', '*': 'water', w: 'water' };
const FILL = { dirt: ['dirt', 'dirtEdge'], stone: ['stone', 'stoneEdge'], sand: ['sand', 'sandEdge'] };
const thash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 974634547) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };

// Tema for et felt (world-dress.js setter m.theme): rutetema eller bystil, ellers standardpaletten
function themeAt(m, x, y) {
  const c = m && m.theme ? m.theme[y * m.w + x] : 0;
  if (!c || typeof THEMES === 'undefined') return null;
  return c >= 100 ? { town: TOWN_STYLE[TOWN_KEYS[c - 100]] } : THEMES[THEME_KEYS[c - 1]];
}
function terrainClass(m, x, y) {
  const ch = tileAt(m, x, y);
  // Skip og bøyer (B) ute i vannet er vann under seg: ellers tegnes strandkanter rundt dem som et rart basseng
  if (ch === 'B' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => tileAt(m, x + dx, y + dy) === '~')) return 'water';
  return TCLASS[ch] || (TILES[ch]?.walk ? 'dirt' : 'grass');
}

// Grunnlag: gress med små tuster (samme for alt som ikke er sti, plass, sand eller vann)
function drawGrass(ctx, px, py, mx, my, base) {
  const th = themeAt(DRAW_MAP, mx, my);
  if (th && !th.town) base = base === PAL.grass ? th.grass : base === PAL.grassDark ? th.dark : base === PAL.grassLight ? th.light : base === PAL.forest ? th.forest : base;
  else if (th && th.town.lawn && base === PAL.grass) base = th.town.lawn;
  ctx.fillStyle = base; ctx.fillRect(px, py, TILE, TILE);
  if (th?.flowers && thash(mx, my, 17) % th.flowers === 0) { ctx.fillStyle = ['#f472b6', '#facc15', '#f8fafc', '#a78bfa'][thash(mx, my, 18) % 4]; ctx.fillRect(px + 6 + thash(mx, my, 19) % 18, py + 8 + thash(mx, my, 20) % 16, 3, 3); }
  if (th?.tint && thash(mx, my, 23) % 7 === 0) { ctx.fillStyle = ['#d97706', '#b45309', '#dc2626'][thash(mx, my, 24) % 3]; ctx.fillRect(px + 4 + thash(mx, my, 25) % 22, py + 6 + thash(mx, my, 26) % 20, 3, 2); }  // nedfalne blader
  const h = thash(mx, my, 1); let wsw = null;
  for (let k = 0; k < 3; k++) {
    const hh = thash(mx, my, 2 + k);
    if (hh % 3) continue;
    const tx = px + 3 + hh % 24, ty = py + 5 + (hh >>> 8) % 22;
    ctx.fillStyle = k === 1 ? PAL.grassLight : PAL.grassDark;
    if (wsw === null) wsw = typeof windAt === 'function' ? windAt(mx, my) : 0;   // vind (js/wind.js): toppen av tusten legger seg
    const lean = Math.round(wsw * 2.2 + (wsw ? Math.sin(WIND.t * 3 + hh) * 0.6 : 0));
    ctx.fillRect(tx, ty + 2, 2, 2); ctx.fillRect(tx + lean, ty, 2, 2); ctx.fillRect(tx + 3, ty + 2, 2, 2); ctx.fillRect(tx + 3 + lean, ty + 1, 2, 1);
  }
  if (h % 41 === 0) { ctx.fillStyle = '#f9fafb'; ctx.fillRect(px + 12, py + 14, 3, 3); ctx.fillStyle = '#fde047'; ctx.fillRect(px + 13, py + 15, 1, 1); }
  else if (h % 53 === 0) { ctx.fillStyle = '#f472b6'; ctx.fillRect(px + 18, py + 9, 3, 3); }
}
// Sti/plass/sand: fylt flate med avrundede hjørner der begge nabosidene er en annen klasse, og mørkere kant mot gresset
function drawSurface(ctx, m, cls, px, py, mx, my) {
  const same = (dx, dy) => { const c = terrainClass(m, mx + dx, my + dy); return c === cls || (cls !== 'stone' && c === 'water' && false); };
  const n = same(0, -1), s = same(0, 1), w = same(-1, 0), e = same(1, 0), R = 11;
  let [fill, edge] = FILL[cls].map(k => PAL[k]);
  const th = cls === 'stone' && themeAt(m, mx, my);
  if (th && th.town) { fill = th.town.stone; edge = th.town.neon || mix(th.town.stone, 0.72); }
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(px, py, TILE, TILE, [!n && !w ? R : 0, !n && !e ? R : 0, !s && !e ? R : 0, !s && !w ? R : 0]); ctx.fill();
  // Kantlinje innenfor flaten mot gress
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath();
  if (!n) { ctx.moveTo(px + (!w ? R : 0), py + 1); ctx.lineTo(px + TILE - (!e ? R : 0), py + 1); }
  if (!s) { ctx.moveTo(px + (!w ? R : 0), py + TILE - 1); ctx.lineTo(px + TILE - (!e ? R : 0), py + TILE - 1); }
  if (!w) { ctx.moveTo(px + 1, py + (!n ? R : 0)); ctx.lineTo(px + 1, py + TILE - (!s ? R : 0)); }
  if (!e) { ctx.moveTo(px + TILE - 1, py + (!n ? R : 0)); ctx.lineTo(px + TILE - 1, py + TILE - (!s ? R : 0)); }
  ctx.stroke();
  const corner = (cx, cy, a0) => { ctx.beginPath(); ctx.arc(cx, cy, R - 1, a0, a0 + Math.PI / 2); ctx.stroke(); };
  if (!n && !w) corner(px + R, py + R, Math.PI); if (!n && !e) corner(px + TILE - R, py + R, -Math.PI / 2);
  if (!s && !e) corner(px + TILE - R, py + TILE - R, 0); if (!s && !w) corner(px + R, py + TILE - R, Math.PI / 2);
  const h = thash(mx, my, 5);
  if (cls === 'stone' && th && th.town && th.town.neon) {
    // Høyteknologisk asfalt: mørke plater med lysende ledninger i et rutenett
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = th.town.neon; ctx.globalAlpha = 0.55;
    if (mx % 3 === 0) ctx.fillRect(px + 15, py, 2, TILE);
    if (my % 3 === 0) ctx.fillRect(px, py + 15, TILE, 2);
    ctx.globalAlpha = 1;
    if (h % 9 === 0) { ctx.fillStyle = '#f472b6'; ctx.fillRect(px + 14, py + 14, 4, 4); }
    return;
  }
  if (cls === 'stone') {
    // Heller i forband (to ruter brede), svake fuger og lys kant
    ctx.fillStyle = PAL.stoneSeam;
    if ((mx + (my % 2)) % 2 === 0) ctx.fillRect(px, py + 2, 1, TILE - 4);
    ctx.fillRect(px + 2, py + TILE / 2, TILE - 4, 1);
    ctx.fillStyle = PAL.stoneHi; ctx.fillRect(px + 3, py + 3, 8, 1); ctx.fillRect(px + 3, py + TILE / 2 + 3, 6, 1);
    if (h % 7 === 0) { ctx.fillStyle = 'rgba(70,78,100,0.12)'; ctx.fillRect(px + 8 + h % 12, py + 6 + (h >>> 4) % 18, 4, 3); }
  } else {
    ctx.fillStyle = cls === 'dirt' ? PAL.dirtSpeck : PAL.sandEdge;
    for (let k = 0; k < 3; k++) { const hh = thash(mx, my, 10 + k); if (hh % 2) ctx.fillRect(px + 4 + hh % 22, py + 4 + (hh >>> 7) % 22, 2, 2); }
  }
}
// Høyt gress: tuster av strå som svaier litt (der ville monstre gjemmer seg)
function drawTallGrass(ctx, px, py, mx, my, t, dark) {
  const tt = themeAt(DRAW_MAP, mx, my);
  if (tt && tt.town && tt.town.neon) {
    // «Kabelhagen»: mørk bunn med lysende kabler som svaier
    ctx.fillStyle = '#1f2a37'; ctx.fillRect(px, py, TILE, TILE);
    for (let c = 0; c < 4; c++) {
      const bx = px + 4 + c * 7, sway = Math.sin(t * 2 + mx + c) * 2;
      ctx.strokeStyle = c % 2 ? tt.town.neon : '#a78bfa'; ctx.lineWidth = 2; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.moveTo(bx, py + TILE); ctx.quadraticCurveTo(bx + sway, py + 14, bx + sway * 1.5, py + 6); ctx.stroke();
    }
    ctx.globalAlpha = 1; return;
  }
  drawGrass(ctx, px, py, mx, my, dark ? PAL.forest : PAL.grassDark);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const bx = px + 3 + c * 10 + (r % 2) * 5, by = py + 12 + r * 14, sway = Math.round(Math.sin(t * 2 + mx * 0.7 + my * 0.4 + c) * 1.2 + (typeof windAt === 'function' ? windAt(mx, my) * 3.2 : 0));
    ctx.fillStyle = dark ? PAL.bladeDark : PAL.blade;
    ctx.beginPath(); ctx.moveTo(bx, by + 8); ctx.lineTo(bx + 2 + sway, by - 4); ctx.lineTo(bx + 4, by + 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + 3, by + 8); ctx.lineTo(bx + 6 + sway, by - 2); ctx.lineTo(bx + 7, by + 8); ctx.fill();
    ctx.fillStyle = dark ? PAL.blade : PAL.bladeTip; ctx.fillRect(bx + 2 + sway, by - 3, 1, 2);
  }
}
// Vann: animerte fliser, med skum og en lys strandlinje der det møter land
function drawShore(ctx, m, px, py, mx, my, t) {
  const land = (dx, dy) => terrainClass(m, mx + dx, my + dy) !== 'water';
  const wob = Math.sin(t * 2 + mx + my) * 1.5;
  ctx.fillStyle = PAL.foam;
  if (land(0, -1)) ctx.fillRect(px, py + 2 + wob, TILE, 3);
  if (land(0, 1)) ctx.fillRect(px, py + TILE - 5 - wob, TILE, 3);
  if (land(-1, 0)) ctx.fillRect(px + 2 + wob, py, 3, TILE);
  if (land(1, 0)) ctx.fillRect(px + TILE - 5 - wob, py, 3, TILE);
}
// Én rute i oververdenen. Returnerer false for fliser som fortsatt tegnes av drawTile (hindre, bro, brygge osv.).
// Naturlige hindre for feltangrepene: steinblokk (Moment), giftig søle (Etsing), kløft (Gravitasjon), småtre (Motorsag)
function drawObstacle(ctx, m, ch, px, py, mx, my, t) {
  if (ch === 'O') {
    drawGrass(ctx, px, py, mx, my, PAL.grass);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 27, 13, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a8f98'; ctx.beginPath(); ctx.ellipse(px + 16, py + 17, 13, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a7adb6'; ctx.beginPath(); ctx.ellipse(px + 12, py + 13, 7, 5, -0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5b616b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 18, py + 9); ctx.lineTo(px + 21, py + 16); ctx.lineTo(px + 18, py + 22); ctx.stroke();
    ctx.strokeStyle = '#3f444c'; ctx.beginPath(); ctx.ellipse(px + 16, py + 17, 13, 11, 0, 0, 7); ctx.stroke();
    return true;
  }
  if (ch === 'R') {
    drawGrass(ctx, px, py, mx, my, PAL.grass);
    ctx.fillStyle = '#7a6f66'; ctx.beginPath(); ctx.moveTo(px + 1, py + 30); ctx.lineTo(px + 4, py + 6); ctx.lineTo(px + 14, py + 1); ctx.lineTo(px + 27, py + 5); ctx.lineTo(px + 31, py + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#968a7f'; ctx.beginPath(); ctx.moveTo(px + 5, py + 8); ctx.lineTo(px + 14, py + 3); ctx.lineTo(px + 20, py + 6); ctx.lineTo(px + 9, py + 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3f3732'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 15, py + 4); ctx.lineTo(px + 12, py + 14); ctx.lineTo(px + 18, py + 20); ctx.lineTo(px + 14, py + 29); ctx.stroke();
    return true;
  }
  if (ch === 'E') {
    drawGrass(ctx, px, py, mx, my, PAL.grass); drawSurface(ctx, m, 'dirt', px, py, mx, my);
    ctx.fillStyle = '#65a30d'; ctx.beginPath(); ctx.ellipse(px + 16, py + 17, 14, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a3e635';
    for (let k = 0; k < 3; k++) { const b = (t * 1.5 + k * 0.33 + mx * 0.1) % 1; ctx.globalAlpha = 1 - b; ctx.beginPath(); ctx.arc(px + 9 + k * 7, py + 18 - b * 8, 2 + b * 2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; return true;
  }
  if (ch === 'v') {
    ctx.fillStyle = '#0b0d12'; ctx.fillRect(px, py, TILE, TILE);
    const g = ctx.createLinearGradient(0, py, 0, py + TILE); g.addColorStop(0, '#3a2f28'); g.addColorStop(0.35, '#15110f'); g.addColorStop(1, '#050507');
    ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
    return true;
  }
  if (ch === 'Y') {
    drawGrass(ctx, px, py, mx, my, PAL.grass);
    const i = wimg('assets/tiles/small_tree.png');
    if (i.complete && i.naturalWidth) ctx.drawImage(i, 0, 0, 16, 16, px - 4, py - 8, 40, 40);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(px + 7, py + 26, 18, 2);   // merket stamme: kan kappes
    return true;
  }
  return false;
}
function drawTerrain(ctx, m, ch, px, py, mx, my, t) {
  if ('OEvYR'.includes(ch) && !(ch !== 'v' && mapState(m.id).cleared[mx + ',' + my]) && drawObstacle(ctx, m, ch, px, py, mx, my, t)) return true;
  if (ch === 'h') { drawPlateau(ctx, px, py, mx, my); return true; }
  if (ch === '|') { drawCliff(ctx, m, px, py, mx, my); return true; }
  if (ch === 'S') { drawStairs(ctx, m, px, py, mx, my); return true; }
  const cls = TCLASS[ch];
  if (!cls) return false;
  if (cls === 'water') { drawTile(ctx, ch, px, py, mx, my, t, 'grass'); drawShore(ctx, m, px, py, mx, my, t); return true; }
  if (cls === 'tall' || cls === 'dark') { drawTallGrass(ctx, px, py, mx, my, t, cls === 'dark'); if (ch === 'm') { ctx.fillStyle = 'rgba(76,29,149,0.35)'; ctx.fillRect(px, py, TILE, TILE); } return true; }
  if (FILL[cls]) {
    drawGrass(ctx, px, py, mx, my, PAL.grass); drawSurface(ctx, m, cls, px, py, mx, my);
    if (ch === 'x') { ctx.fillStyle = 'rgba(20,10,30,0.5)'; ctx.fillRect(px, py, TILE, TILE); }
    return true;
  }
  drawGrass(ctx, px, py, mx, my, cls === 'forest' ? PAL.forest : PAL.grass);
  return true;
}
// Skogen tegnes etter bakken, rad for rad ovenfra, med litt større trær som overlapper oppover – så den ser tett ut.
function drawForest(ctx, m, camX, camY, t) {
  const x0 = Math.floor(camX) - 1, y0 = Math.floor(camY) - 1;
  for (let my = y0; my <= y0 + VIEW_H + 3; my++) for (let mx = x0; mx <= x0 + VIEW_W + 2; mx++) {
    if (tileAt(m, mx, my) !== 'T' || mx < 0 || my < 0 || mx >= m.w || my >= m.h) continue;
    const h = thash(mx, my, 9), th = themeAt(m, mx, my);
    const kind = th && th.trees ? th.trees[h % th.trees.length] : h % 9 < 5 ? 'pine' : h % 9 < 8 ? 'oak' : 'birch';
    const i = th && th.tint && kind !== 'pine' ? tintedTree(kind, th.tint, h % 2) : wimg('assets/tiles/' + kind + '.png'); if (!i.complete && !i.getContext || i.naturalWidth === 0) continue;
    const sc = 1.3 + (h >>> 5) % 3 * 0.08, w = 32 * sc, ox = ((h >>> 9) % 7) - 3;
    const px = (mx - camX) * TILE + 16 - w / 2 + ox, py = (my - camY) * TILE + TILE - w + 2;
    ctx.fillStyle = 'rgba(20,50,20,0.25)'; ctx.beginPath(); ctx.ellipse(px + w / 2, py + w - 3, w * 0.32, 5, 0, 0, 7); ctx.fill();
    ctx.drawImage(i, 0, 0, 32, 32, Math.round(px), Math.round(py), Math.round(w), Math.round(w));
  }
}

// ---------- Bygninger ----------
// Vanlige bygninger tegnes i samme pikselstil som figurene: 1:1-piksler på et lite lerret som skaleres ×2, med skygge,
// lys kant og mørk kontur. Landemerkene (RAPIDO, Sit-kiosk, Nidarosdomen, Samfundet ...) beholder sine egne bilder.
// Typen styres av hvilket bilde bygningen hadde (FACADES i sprites.js), fargen av byen den står i.
const BUILD_KIND = {
  house_blue: 'house', house_red: 'house', house_yellow: 'house', student_hybel: 'house', mannhullet_club: 'club',
  hc_lab: 'lab', st_olavs: 'hospital', ntnui_hall: 'hall', sit_kantine: 'lab', bibliotek: 'library', janus_casehall: 'lab', bedriftsstand: 'lab',
  smorekoppen_verksted: 'workshop', aarhonen_treverksted: 'wood', omega_hoyspent: 'power', nabla_observatorium: 'observatory',
  abakus_serverhall: 'server', berg_gruve: 'mine', berg_feltstasjon: 'station', team_dragvoll_base: 'server',
  fyr: 'lighthouse', glasstarn: 'tower', skip: 'ship',
  abakus_kontor: 'office', abakus_kjerne: 'core', nabla_realfag: 'campus', nabla_lab: 'lab', nabla_akselerator: 'lab', hc_fossil: 'lab', hc_kjeller: 'bunker',
  smorekoppen_maskinhall: 'workshop', lager: 'workshop', brakke: 'brakke', tank: 'tank', trafo: 'trafo', stillas: 'scaffold',
};
// Konstruksjoner uten vanlig vegg (tegnes helt selv)
const OPEN_KINDS = new Set(['lighthouse', 'tower', 'tank', 'core', 'scaffold', 'ship']);
const REGION_ACCENT = { abakus: '#22d3ee', mannhullet: '#1d4ed8', tyholt: '#1d4ed8', solsiden: '#0e7490', laven: '#1d4ed8', hc: '#15803d', smorekoppen: '#ea580c', omega: '#ca8a04',
  berg: '#92400e', aarhonen: '#4d7c0f', nabla: '#7e22ce', stolavs: '#0369a1', samfundet: '#b91c1c', moholt: '#475569', dragvoll: '#6d28d9', glos: '#334155' };
const HOUSE_WALL = { house_blue: '#9fb8d6', house_red: '#d98e7a', house_yellow: '#ecd28a', student_hybel: '#d8d2c4', mannhullet_club: '#e8e2d2' };
const FACADE_CACHE = {};
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (h, f) => { const [r, g, b] = rgb(h); const c = v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))); return `rgb(${c(r)},${c(g)},${c(b)})`; };

// variant (0–3, fra posisjonen) gir hus i samme by litt ulikt tak, vinduer og veggfarge.
function genFacade(src, w, h, accent, variant = 0) {
  const key = `${src}|${w}|${h}|${accent}|${variant}`;
  if (FACADE_CACHE[key]) return FACADE_CACHE[key];
  const name = src.replace(/^buildings\//, '').replace(/\.png$/, ''), kind = BUILD_KIND[name] || 'house';
  const roofH = { house: 14, club: 14, observatory: 16, tower: 22, lighthouse: 30, tank: 10, core: 20, campus: 12, scaffold: 10, office: 8, trafo: 8, ship: 20 }[kind] ?? 6;
  const W = w * 16, H = h * 16 + roofH, wallTop = roofH, door = Math.floor(w / 2) * 16;
  const cv = document.createElement('canvas'); cv.width = W + 2; cv.height = H + 2;
  const c = cv.getContext('2d'), R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x + 1, y + 1, ww, hh); };
  const baseWall = HOUSE_WALL[name] || { lab: '#e7e3da', hospital: '#f1f5f9', hall: '#d6d3d1', library: '#d9c7a7', workshop: '#9ca3af', wood: '#b07a45', power: '#a8a29e', observatory: '#e5e7eb',
    server: '#374151', mine: '#8b8178', station: '#a8a29e', office: '#1e3a4f', campus: '#b4664c', bunker: '#9ca3af', brakke: '#e5e7eb', trafo: '#9ca3af', tank: '#d1d5db', core: '#1f2937', scaffold: '#a8a29e' }[kind] || '#d6d3d1';
  const wall = kind === 'house' && !HOUSE_WALL[name] ? ['#d8d2c4', '#c9d7e3', '#e6cfa8', '#d9b8a8'][variant] : variant && !['server', 'tank', 'core', 'office'].includes(kind) ? mix(baseWall, [1, 0.93, 1.06, 0.97][variant]) : baseWall;
  const win = (x, y, ww = 8, hh = 9, glass = '#7fb8e0') => {
    R(x - 1, y - 1, ww + 2, hh + 2, mix(wall, 0.62)); R(x, y, ww, hh, glass); R(x, y, ww, 2, mix(glass, 1.35)); R(x + 1, y + 2, 2, hh - 3, 'rgba(255,255,255,0.35)');
    R(x + ww / 2 - 0.5, y, 1, hh, mix(wall, 0.75)); R(x - 1, y + hh + 1, ww + 2, 1, mix(wall, 1.2));
  };
  const doorAt = (glass) => {
    const dx = door + 3, dy = H - 14;
    R(dx - 1, dy - 1, 12, 15, mix(wall, 0.55));
    if (glass) { R(dx, dy, 10, 14, '#6fa9d2'); R(dx + 5, dy, 1, 14, '#334155'); R(dx + 1, dy + 1, 2, 10, 'rgba(255,255,255,0.4)'); }
    else { R(dx, dy, 10, 14, '#7c4a2a'); R(dx + 1, dy + 1, 8, 5, '#8f5a35'); R(dx + 1, dy + 7, 8, 6, '#8f5a35'); R(dx + 7, dy + 7, 1, 2, '#facc15'); }
    R(dx - 2, H - 1, 14, 1, '#9ca3af');
  };
  // Vegg
  if (!OPEN_KINDS.has(kind)) R(0, wallTop, W, H - wallTop, wall);
  if (!OPEN_KINDS.has(kind)) { R(0, H - 3, W, 3, mix(wall, 0.72)); R(W - 3, wallTop, 3, H - wallTop, mix(wall, 0.85)); }
  if (kind === 'house' || kind === 'club') {
    if (variant % 2) for (let x = 2; x < W - 3; x += 4) R(x, wallTop, 1, H - wallTop - 3, mix(wall, 0.9));   // stående panel
    else for (let y = wallTop + 3; y < H - 3; y += 3) R(0, y, W - 3, 1, mix(wall, 0.9));                     // liggende panel
    // Saltak med takstein (fargen varierer fra hus til hus)
    const roof = name === 'house_red' ? '#7f1d1d' : name === 'house_yellow' ? '#7c2d12' : kind === 'club' ? accent : ['#334155', '#7f1d1d', '#365314', '#78350f'][variant];
    for (let y = 0; y < roofH + 2; y++) { const inset = Math.max(0, Math.round((roofH - y) * 0.5)); R(inset - 2, y, W - 2 * inset + 4, 1, y % 3 === 2 ? mix(roof, 0.75) : y < 3 ? mix(roof, 1.2) : roof); }
    R(-2, roofH, W + 4, 2, mix(roof, 0.6));
    if (variant === 3 && W >= 48) { R(W / 2 - 18, 3, 10, 9, wall); R(W / 2 - 20, 2, 14, 2, mix(roof, 0.7)); win(W / 2 - 16, 5, 6, 5); }   // ark
    R(W - 16, 0, 5, 8, '#7c5f52'); R(W - 17, -1, 7, 2, '#5b463c');                  // pipe
    for (let x = 6; x < W - 10; x += 16) if (Math.abs(x - door) > 10) {
      if (variant === 2) { win(x, wallTop + 4, 8, 12); R(x - 3, wallTop + 3, 2, 14, mix(roof, 1.1)); R(x + 9, wallTop + 3, 2, 14, mix(roof, 1.1)); }   // skodder
      else { win(x, wallTop + 6); if (variant !== 1) { R(x - 1, wallTop + 16, 10, 3, '#4d7c0f'); R(x, wallTop + 16, 2, 2, '#f472b6'); R(x + 5, wallTop + 16, 2, 2, '#fde047'); } }
    }
    if (kind === 'club') { R(4, wallTop + 2, W - 8, 3, accent); }
    doorAt(false);
  } else if (kind === 'workshop' || kind === 'power' || kind === 'wood') {
    // Hall med sagtak (eller buet tak) og port
    const roof = kind === 'wood' ? '#57534e' : ['#4b5563', '#57534e', '#3f4a5a', '#6b7280'][variant];
    if (variant % 2 && kind !== 'wood') for (let y = 0; y < wallTop; y++) { const k = Math.round(Math.sqrt(1 - ((wallTop - y) / wallTop) ** 2) * 6); R(6 - k, y, W - 12 + 2 * k, 1, y % 2 ? mix(roof, 0.85) : roof); }
    else for (let x = 0; x < W; x += 12) { for (let y = 0; y < 6; y++) R(x + y, wallTop - 6 + y + 6 - y, 12 - y, 1, roof); R(x, 0, 2, wallTop + 1, mix(roof, 0.7)); }
    R(0, wallTop - 1, W, 2, mix(roof, 0.6));
    if (kind === 'wood') for (let x = 0; x < W; x += 4) R(x, wallTop, 1, H - wallTop - 3, mix(wall, 0.8));
    else for (let x = 0; x < W; x += 3) R(x, wallTop, 1, H - wallTop - 3, mix(wall, 0.9));
    const gx = door > 24 ? 4 : door + 18; R(gx, H - 22, 20, 19, mix(wall, 0.55)); for (let y = H - 21; y < H - 3; y += 3) R(gx + 1, y, 18, 2, '#6b7280');
    for (let x = 4; x < W - 8; x += 14) if (Math.abs(x - door) > 10 && Math.abs(x - gx) > 22) win(x, wallTop + 5, 9, 6);
    if (kind === 'power') { for (let x = 0; x < W; x += 6) R(x, wallTop + 1, 3, 3, '#facc15'), R(x + 3, wallTop + 1, 3, 3, '#1f2937'); R(W - 12, wallTop - 10, 3, 10, '#6b7280'); R(W - 14, wallTop - 11, 7, 2, '#facc15'); }
    if (kind === 'workshop') { R(W - 10, 0, 4, wallTop, '#6b7280'); R(W - 11, -1, 6, 2, '#4b5563'); R(6, wallTop + 2, 10, 2, accent); }
    doorAt(false);
  } else if (kind === 'mine' || kind === 'station') {
    // Stein og tømmer
    for (let y = wallTop; y < H - 3; y += 4) for (let x = (y / 4) % 2 ? 0 : 3; x < W; x += 7) R(x, y, 6, 3, mix(wall, 0.85 + ((x * 7 + y) % 5) * 0.06));
    R(0, 0, W, wallTop + 1, '#5b4636'); R(0, wallTop - 1, W, 2, '#3f2f24');
    if (kind === 'mine') { const dx = door - 2; R(dx, H - 20, 20, 17, '#1c1917'); R(dx - 2, H - 22, 24, 3, '#78350f'); R(dx - 2, H - 22, 3, 19, '#78350f'); R(dx + 19, H - 22, 3, 19, '#78350f'); R(dx + 2, H - 4, 16, 1, '#a8a29e'); }
    else { for (let x = 6; x < W - 8; x += 16) if (Math.abs(x - door) > 10) win(x, wallTop + 5); doorAt(false); }
    R(4, wallTop + 2, 8, 2, accent);
  } else if (kind === 'lighthouse') {
    // Fyr: hvitt og rødt tårn med lykt på toppen
    R(0, 0, W, H, 'rgba(0,0,0,0)');
    const cx = W / 2;
    for (let y = 8; y < H - 4; y++) { const r = Math.round(5 + (y - 8) * 0.12); R(cx - r, y, r * 2, 1, Math.floor((y - 8) / 6) % 2 ? '#dc2626' : '#f8fafc'); }
    R(cx - 7, 4, 14, 4, '#1f2937'); R(cx - 5, 1, 10, 4, '#fde047'); R(cx - 6, 0, 12, 1, '#1f2937');
    R(cx - 10, H - 4, 20, 4, '#78716c');
  } else if (kind === 'tower') {
    // Glasstårn: blå glassfasade i rutenett med refleks, antenne med blinkende lys
    R(0, 0, W, H, '#1e3a5f');
    for (let y = 2; y < H - 3; y += 4) for (let x = 1; x < W - 1; x += 4) R(x, y, 3, 3, (x + y) % 12 < 4 ? '#7dd3fc' : '#3b82f6');
    for (let y = 0; y < H; y++) R(Math.round(y * 0.4) % W, y, 2, 1, 'rgba(255,255,255,0.25)');
    R(W / 2 - 1, -6, 2, 6, '#94a3b8'); R(W / 2 - 1, -8, 2, 2, '#ef4444');
  } else if (kind === 'ship') {
    // Skip ved kai: mørkt skrog med rød vannlinje og baug mot øst, hvitt overbygg med vindusrader, bro og skorstein
    const hullTop = H - 16;
    for (let x = 0; x < W; x++) { const bow = Math.max(0, x - (W - 18)); R(x, hullTop + Math.floor(bow / 2), 1, 14 - Math.floor(bow / 2), '#1e3a5f'); R(x, H - 4, 1, 3, bow > 14 ? '#1e3a5f' : '#b91c1c'); }
    R(0, hullTop, W - 10, 2, '#f8fafc'); for (let x = 6; x < W - 22; x += 6) R(x, hullTop + 6, 3, 3, '#cbd5e1');
    R(6, 8, W - 34, hullTop - 8, '#f8fafc'); R(6, hullTop - 2, W - 34, 2, '#cbd5e1');
    for (let y = 12; y < hullTop - 3; y += 6) for (let x = 9; x < W - 30; x += 5) R(x, y, 3, 3, '#334155');
    R(W - 44, 2, 16, 8, '#f1f5f9'); R(W - 42, 4, 12, 3, '#38bdf8');
    R(18, 0, 7, 9, '#b91c1c'); R(18, -2, 7, 3, '#111827');
    R(-2, H - 1, W + 4, 2, 'rgba(255,255,255,0.5)');
  } else if (kind === 'tank') {
    // Sylindertank med kuppel, bånd, stige og merking
    const base = variant % 2 ? '#e5e7eb' : '#cbd5e1';
    for (let x = 0; x < W; x++) { const k = x / W, col = mix(base, 1.18 - k * 0.5); R(x, 10, 1, H - 13, col); const d = Math.round(Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2)) * 9); R(x, 10 - d, 1, d, mix(col, 1.05)); }
    for (let y = 18; y < H - 6; y += 12) R(0, y, W, 1, mix(base, 0.7));
    R(W * 0.3, H * 0.45, W * 0.4, 8, accent); R(W * 0.3 + 2, H * 0.45 + 3, W * 0.4 - 4, 2, '#f8fafc');
    R(W - 10, 6, 1, H - 9, '#475569'); R(W - 5, 8, 1, H - 11, '#475569'); for (let y = 10; y < H - 4; y += 4) R(W - 10, y, 6, 1, '#475569');
    R(-2, H - 3, W + 4, 3, '#78716c');
  } else if (kind === 'trafo') {
    // Transformator: kjøleribber, isolatorer på toppen, faremerke
    for (let x = 2; x < W - 3; x += 3) R(x, wallTop + 3, 2, H - wallTop - 8, mix(wall, 0.8));
    R(0, wallTop - 1, W, 3, mix(wall, 0.65));
    for (let i = 0; i < 3; i++) { const x = W * (i + 1) / 4 - 2; for (let y = 0; y < wallTop; y += 2) R(x, y, 5, 1, y % 4 ? '#f5f5f4' : '#92400e'); R(x + 2, -3, 1, 3, '#1f2937'); }
    const tx = W / 2 - 5, ty = H - 16; for (let y = 0; y < 9; y++) R(tx + 5 - y / 2, ty + y, y + 1, 1, '#facc15'); R(tx + 4, ty + 3, 2, 3, '#1f2937'); R(tx + 4, ty + 7, 2, 1, '#1f2937');
  } else if (kind === 'scaffold') {
    // Bygg under arbeid: betongskall, armeringsjern på toppen og stillas med planker og grønt nett
    R(4, 6, W - 8, H - 9, '#b8b2a7'); for (let y = 14; y < H - 4; y += 14) R(4, y, W - 8, 2, '#9c968b');
    for (let x = 10; x < W - 10; x += 14) R(x, 12, 8, 7, '#3f3a35');
    for (let x = 6; x < W - 6; x += 5) R(x, 0, 1, 6, '#78350f');
    for (let x = 0; x < W; x += 12) R(x, 2, 2, H - 4, '#c2410c');
    for (let y = 6; y < H - 4; y += 11) { R(0, y, W, 2, '#d97706'); R(0, y + 2, W, 1, '#92400e'); }
    for (let x = 2; x < W - 12; x += 24) R(x, 8, 10, H - 20, 'rgba(22,163,74,0.45)');
    R(0, H - 3, W, 3, '#78716c');
  } else if (kind === 'brakke') {
    // Brakkerigg: korrugert container med små vinduer
    for (let x = 0; x < W - 3; x += 3) R(x, wallTop, 1, H - wallTop - 3, mix(wall, 0.85));
    R(0, wallTop - 2, W, 3, '#64748b'); R(0, H - 8, W, 2, accent);
    for (let x = 4; x < W - 8; x += 14) if (Math.abs(x - door) > 10) win(x, wallTop + 4, 8, 6);
    doorAt(false);
  } else if (kind === 'bunker') {
    R(0, 0, W, wallTop + 1, '#6b7280'); for (let x = 0; x < W; x += 8) { R(x, H - 6, 4, 3, '#facc15'); R(x + 4, H - 6, 4, 3, '#1f2937'); }
    const dx = door + 2; R(dx, H - 16, 12, 10, '#475569'); R(dx + 1, H - 15, 10, 8, '#64748b'); R(dx + 5, H - 12, 2, 2, '#e5e7eb');
  } else if (kind === 'office') {
    // Glasskontor: speilende glassfelt, lyse etasjeskiller, takhage
    R(0, wallTop, W, H - wallTop, '#123047');
    for (let y = wallTop + 2; y < H - 4; y += 10) { R(0, y, W, 1, accent); for (let x = 2; x < W - 4; x += 8) R(x, y + 2, 6, 7, (x * 3 + y) % 5 ? '#4fa3c7' : '#9be1f5'); }
    for (let y = wallTop; y < H; y++) R(Math.round((y - wallTop) * 0.5 + W * 0.2) % W, y, 3, 1, 'rgba(255,255,255,0.18)');
    R(0, 0, W, wallTop, '#334155'); for (let x = 3; x < W - 3; x += 6) R(x, 1, 4, 4, '#4d7c0f');
    doorAt(true);
  } else if (kind === 'core') {
    // Kjernen: rundt tårn med lysende ring og kuppel
    const cx = W / 2, r = W / 2 - 2;
    for (let y = 0; y < roofH; y++) { const k = Math.round(Math.sqrt(Math.max(0, 1 - ((roofH - y) / roofH) ** 2)) * r); R(cx - k, y, 2 * k, 1, mix('#475569', 1.3 - y / roofH * 0.4)); }
    for (let x = 2; x < W - 2; x++) { const k = (x - 2) / (W - 4); R(x, roofH, 1, H - roofH - 3, mix('#1f2937', 1.35 - k * 0.6)); }
    R(2, roofH + 4, W - 4, 3, accent); R(2, H - 12, W - 4, 2, accent);
    for (let x = 6; x < W - 6; x += 6) R(x, roofH + 10, 3, 4, '#67e8f9');
    R(cx - 1, -6, 2, 6, '#94a3b8'); R(cx - 2, -8, 4, 2, accent);
    doorAt(true);
  } else if (kind === 'campus') {
    // Campusbygg: teglvegg, søylegang midt på og gavl med klokke
    for (let y = wallTop + 3; y < H - 4; y += 3) for (let x = (y / 3) % 2 ? 0 : 3; x < W - 3; x += 6) R(x, y, 5, 2, mix(wall, 0.9 + ((x * 3 + y) % 4) * 0.04));
    R(-1, wallTop - 3, W + 2, 4, '#e7e5e4');
    for (let x = 6; x < W - 8; x += 14) if (Math.abs(x - door) > 18) { win(x, wallTop + 5, 8, 8, '#a5c8e4'); win(x, wallTop + 19, 8, 8, '#a5c8e4'); }
    const px = door - 12; for (let y = 0; y < 10; y++) R(px + 18 - y * 2, wallTop - 12 + y, y * 4 + 4, 1, '#f5f5f4');
    R(px + 16, wallTop - 9, 8, 6, '#fef3c7'); R(px + 19, wallTop - 8, 1, 3, '#1f2937'); R(px + 19, wallTop - 6, 3, 1, '#1f2937');
    for (let x = px; x < px + 40; x += 8) R(x, wallTop + 2, 4, H - wallTop - 5, '#f5f5f4');
    doorAt(true);
  } else if (kind === 'server') {
    R(0, 0, W, wallTop + 1, '#1f2937'); R(0, wallTop - 1, W, 2, '#111827');
    for (let x = 4; x < W - 6; x += 6) R(x, wallTop + 4, 4, H - wallTop - 12, '#1f2937');
    for (let x = 5; x < W - 6; x += 6) for (let y = wallTop + 6; y < H - 10; y += 4) R(x, y, 2, 1, (x + y) % 3 ? accent : '#22d3ee');
    R(0, wallTop + 1, W, 2, accent);
    doorAt(true);
  } else {
    // Moderne bygg: flatt tak, vindusbånd, glassinngang, aggregat på taket
    R(-1, wallTop - 2, W + 2, 3, mix(wall, 0.65)); R(0, 0, 10, wallTop - 2, '#9ca3af'); R(W - 16, 1, 8, wallTop - 3, '#9ca3af');
    R(0, wallTop + 1, W, 2, kind === 'hospital' ? '#0369a1' : accent);
    const rows = Math.max(1, Math.floor((H - wallTop - 18) / 13)), style = kind === 'lab' || kind === 'hall' ? variant : 0;
    if (style === 2) for (let y = wallTop + 3; y < H - 4; y += 3) for (let x = (y / 3) % 2 ? 0 : 3; x < W - 3; x += 6) R(x, y, 5, 2, mix(wall, 0.92 + ((x + y) % 3) * 0.04));   // tegl
    if (style === 1) { for (let x = 4; x < W - 6; x += 8) if (Math.abs(x - door - 4) > 8) { R(x, wallTop + 5, 4, H - wallTop - 12, '#7fb8e0'); R(x, wallTop + 5, 1, H - wallTop - 12, 'rgba(255,255,255,0.4)'); R(x + 5, wallTop + 3, 2, H - wallTop - 8, mix(wall, 0.8)); } }
    else if (style === 3) { for (let x = 4; x < W - 14; x += 18) if (Math.abs(x - door) > 14) win(x, wallTop + 5, 14, H - wallTop - 14, '#8cc4e8'); }
    else for (let r = 0; r < rows; r++) for (let x = 5; x < W - 8; x += 12) if (r < rows - 1 || Math.abs(x - door) > 12) win(x, wallTop + 6 + r * 13, 8, 8);
    if (name === 'nabla_akselerator') { R(4, wallTop - 4, W - 8, 3, '#a855f7'); for (let x = 8; x < W - 8; x += 10) R(x, wallTop - 6, 4, 2, '#e9d5ff'); }
    if (kind === 'hospital') { R(W / 2 - 4, wallTop + 3, 8, 2, '#dc2626'); R(W / 2 - 1, wallTop + 0, 2, 8, '#dc2626'); }
    if (kind === 'observatory') { const cx = W / 2; for (let y = 0; y < 16; y++) { const r = Math.round(Math.sqrt(Math.max(0, 16 * 16 - (16 - y) * (16 - y)))); R(cx - r, y, r * 2, 1, y < 4 ? '#e5e7eb' : y % 4 === 0 ? '#9ca3af' : '#cbd5e1'); } R(cx - 1, 2, 3, 13, '#1f2937'); }
    if (kind === 'library') for (let x = 2; x < W; x += 10) R(x, wallTop + 4, 3, H - wallTop - 7, mix(wall, 1.15));
    doorAt(true);
  }
  // Kontur rundt bygningen
  const img = c.getImageData(0, 0, cv.width, cv.height), d = img.data, a = i => d[i * 4 + 3];
  const add = [];
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    const i = y * cv.width + x; if (a(i)) continue;
    if ((x > 0 && a(i - 1)) || (x < cv.width - 1 && a(i + 1)) || (y > 0 && a(i - cv.width)) || (y < cv.height - 1 && a(i + cv.width))) add.push(i);
  }
  for (const i of add) { d[i * 4] = 34; d[i * 4 + 1] = 32; d[i * 4 + 2] = 44; d[i * 4 + 3] = 255; }
  c.putImageData(img, 0, 0);
  return (FACADE_CACHE[key] = cv);
}

// ---------- Nivåer: platå, fjellvegg, trapp og bro ----------
const isH = (m, x, y) => { const c = tileAt(m, x, y); return c === 'h' || c === 'S'; };
function drawPlateau(ctx, px, py, mx, my) {
  drawGrass(ctx, px, py, mx, my, PAL.grassLight);
  ctx.fillStyle = 'rgba(255,236,170,0.16)'; ctx.fillRect(px, py, TILE, TILE);   // V19: solbelyst topp, så platået skiller seg fra bakken under
}
// Fjellvegg: mot sør (platå over) som en høy steinvegg med gresskant; mot andre kanter som en kant på platået.
function drawCliff(ctx, m, px, py, mx, my) {
  const n = isH(m, mx, my - 1), s = isH(m, mx, my + 1), w = isH(m, mx - 1, my), e = isH(m, mx + 1, my);
  const corner = !n && !s && !w && !e, dNW = isH(m, mx - 1, my - 1), dNE = isH(m, mx + 1, my - 1), dSW = isH(m, mx - 1, my + 1), dSE = isH(m, mx + 1, my + 1);
  if (n || (corner && (dNW || dNE))) {
    // Sørvendt vegg: gresskant øverst, stein med lag, mørkere nederst
    drawGrass(ctx, px, py, mx, my, PAL.grass);
    ctx.fillStyle = PAL.grassLight; ctx.fillRect(px, py, TILE, 6);
    const g = ctx.createLinearGradient(0, py + 6, 0, py + TILE); g.addColorStop(0, '#a08c74'); g.addColorStop(1, '#6f604f');
    ctx.fillStyle = g; ctx.fillRect(px, py + 6, TILE, TILE - 6);
    ctx.fillStyle = 'rgba(40,30,20,0.28)';
    for (let k = 0; k < 3; k++) ctx.fillRect(px + ((mx * 7 + k * 11) % 20), py + 11 + k * 7, 10, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(px, py + 6, TILE, 2);
    ctx.fillStyle = '#4d7c3a'; for (let x = 0; x < TILE; x += 5) ctx.fillRect(px + x, py + 5, 3, 3);   // gress som henger over kanten
    return;
  }
  // Kant på andre sider: platå-gress med en lys kant og en synlig fjellside utover (V19: gir høyde også mot øst/vest/nord)
  drawPlateau(ctx, px, py, mx, my);
  const rock = (x, y, w, h, dark) => { const g = ctx.createLinearGradient(x, y, x + (w > h ? 0 : w), y + (w > h ? h : 0)); g.addColorStop(0, dark ? '#6f604f' : '#a08c74'); g.addColorStop(1, dark ? '#4f4438' : '#7d6c5a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); };
  if (s) { rock(px, py, TILE, 7, true); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(px, py + 7, TILE, 1); }            // nordkant
  if (w) { rock(px + TILE - 9, py, 9, TILE, false); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px + TILE - 10, py, 1, TILE); ctx.fillStyle = 'rgba(40,30,20,.3)'; ctx.fillRect(px + TILE - 7, py + (mx * 5 % 20), 5, 2); }   // østvendt fjellside
  if (e) { rock(px, py, 9, TILE, true); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px + 9, py, 1, TILE); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px + 2, py + (my * 7 % 20), 5, 2); }                  // vestvendt fjellside
  if (corner) { ctx.fillRect(px, py, TILE, 4); if (dSE) ctx.fillRect(px, py, 5, TILE); if (dSW) ctx.fillRect(px + TILE - 5, py, 5, TILE); }
}
function drawStairs(ctx, m, px, py, mx, my) {
  drawGrass(ctx, px, py, mx, my, PAL.grass);
  const vertical = isH(m, mx, my - 1) || isH(m, mx, my + 1);
  ctx.fillStyle = '#b7b0a6'; ctx.fillRect(px + 2, py, TILE - 4, TILE);
  ctx.fillStyle = '#857b70';
  for (let k = 0; k < 4; k++) vertical ? ctx.fillRect(px + 2, py + 6 + k * 7, TILE - 4, 2) : ctx.fillRect(px + 6 + k * 7, py, 2, TILE);
  ctx.fillStyle = '#5b5148'; ctx.fillRect(px, py, 2, TILE); ctx.fillRect(px + TILE - 2, py, 2, TILE);
}
// Broene tegnes over eller under spilleren (world.js bestemmer rekkefølgen ut fra nivået).
function drawDecks(ctx, m, camX, camY) {
  // V19: broen tegnes med tykkelse: planker, bjelke langs sidene (lys oppe, mørk side), rekkverk med stolper,
  // pilarer ned i stien under og skygge. world.js tegner den over eller under spilleren etter nivået.
  for (const [k, axis] of m.decks) {
    const [x, y] = k.split(',').map(Number), px = Math.round((x - camX) * TILE), py = Math.round((y - camY) * TILE);
    if (px < -TILE * 2 || py < -TILE * 2 || px > VIEW_W * TILE + TILE || py > VIEW_H * TILE + TILE) continue;
    const v = axis === 'v', side = (dx, dy) => m.decks.has((x + dx) + ',' + (y + dy));
    // skygge på stien under (forskjøvet mot sørøst)
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    if (v) { if (!side(1, 0)) ctx.fillRect(px + TILE, py + 6, 8, TILE); } else if (!side(0, 1)) ctx.fillRect(px + 6, py + TILE + 6, TILE, 8);
    // pilarer: der broen møter stien under, ved kanten av broen
    ctx.fillStyle = '#6b5a48';
    if (v) { if (!side(0, -1)) ctx.fillRect(px + 4, py + TILE - 2, 6, 10); if (!side(0, 1)) ctx.fillRect(px + TILE - 10, py + TILE - 2, 6, 10); }
    else { if (!side(-1, 0)) ctx.fillRect(px + 2, py + TILE, 7, 12); if (!side(1, 0)) ctx.fillRect(px + TILE - 9, py + TILE, 7, 12); }
    // dekket
    ctx.fillStyle = '#8b5e34'; ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#a5713f';
    for (let i = 0; i < 4; i++) v ? ctx.fillRect(px + 1, py + i * 8 + 1, TILE - 2, 6) : ctx.fillRect(px + i * 8 + 1, py + 1, 6, TILE - 2);
    ctx.fillStyle = 'rgba(255,235,200,.18)';
    for (let i = 0; i < 4; i++) v ? ctx.fillRect(px + 1, py + i * 8 + 1, TILE - 2, 1) : ctx.fillRect(px + i * 8 + 1, py + 1, 1, TILE - 2);
    // sidebjelke + rekkverk med stolper på ytterkantene
    if (v) {
      for (const [dx, xx] of [[-1, px], [1, px + TILE - 5]]) if (!side(dx, 0)) {
        ctx.fillStyle = '#4a2f18'; ctx.fillRect(xx, py, 5, TILE); ctx.fillStyle = '#c08a52'; ctx.fillRect(xx, py, 5, 2);
        ctx.fillStyle = '#3b2412'; ctx.fillRect(xx + 1, py + 4, 3, 6); ctx.fillRect(xx + 1, py + 20, 3, 6);
      }
    } else {
      if (!side(0, -1)) { ctx.fillStyle = '#c08a52'; ctx.fillRect(px, py - 6, TILE, 3); ctx.fillStyle = '#3b2412'; ctx.fillRect(px + 4, py - 4, 3, 7); ctx.fillRect(px + 20, py - 4, 3, 7); }
      if (!side(0, 1)) { ctx.fillStyle = '#4a2f18'; ctx.fillRect(px, py + TILE - 4, TILE, 7); ctx.fillStyle = '#c08a52'; ctx.fillRect(px, py + TILE - 8, TILE, 3);
        ctx.fillStyle = '#3b2412'; ctx.fillRect(px + 4, py + TILE - 8, 3, 8); ctx.fillRect(px + 20, py + TILE - 8, 3, 8); }
    }
  }
}

// Løvtrær i høstfarger: et farget lag oppå bladverket (lagres én gang per variant)
const TINT_CACHE = {};
function tintedTree(kind, tint, v) {
  const key = kind + tint + v; if (TINT_CACHE[key]) return TINT_CACHE[key];
  const src = wimg('assets/tiles/' + kind + '.png');
  if (!src.complete || !src.naturalWidth) return src;
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d');
  x.drawImage(src, 0, 0, 32, 32, 0, 0, 32, 32);
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = v ? tint : tint.replace(/[\d.]+\)$/, '0.4)').replace('214,112,32', '200,60,30'); x.fillRect(0, 0, 32, 23);   // bare kronen, ikke stammen
  return (TINT_CACHE[key] = c);
}

// ---------- Merking på bakken (gåbar) ----------
// rail: skinner som kobler seg til naboene. star/starc: stjerneplass med stor kompassrose. hazard: fareskilt-striper.
// slab: betongplate. pit: byggegrop (flisen under er solid). grate: stålrist.
function drawMarks(ctx, m, camX, camY, t) {
  const x0 = Math.floor(camX) - 1, y0 = Math.floor(camY) - 1, mk = (x, y) => m.marks.get(x + ',' + y);
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const big = [];
  for (let y = y0; y <= y0 + VIEW_H + 2; y++) for (let x = x0; x <= x0 + VIEW_W + 2; x++) {
    const k = mk(x, y); if (!k) continue;
    const px = (x - camX) * TILE, py = (y - camY) * TILE, hsh = (x * 73856093 ^ y * 19349663) >>> 0;
    if (k === 'rail') {
      const h = mk(x - 1, y) === 'rail' || mk(x + 1, y) === 'rail', v = mk(x, y - 1) === 'rail' || mk(x, y + 1) === 'rail';
      F(px + 2, py + 2, TILE - 4, TILE - 4, 'rgba(120,108,96,0.55)');
      for (let i = 0; i < 6; i++) F(px + 4 + (hsh >> i * 3) % 24, py + 4 + (hsh >> i * 2 + 1) % 24, 2, 2, '#a8a29e');
      if (h || !v) { for (let i = 0; i < 4; i++) F(px + 2 + i * 8, py + 6, 4, 20, '#6b4a2e'); F(px, py + 9, TILE, 3, '#9ca3af'); F(px, py + 20, TILE, 3, '#9ca3af'); F(px, py + 9, TILE, 1, '#e5e7eb'); F(px, py + 20, TILE, 1, '#e5e7eb'); }
      if (v) { for (let i = 0; i < 4; i++) F(px + 6, py + 2 + i * 8, 20, 4, '#6b4a2e'); F(px + 9, py, 3, TILE, '#9ca3af'); F(px + 20, py, 3, TILE, '#9ca3af'); F(px + 9, py, 1, TILE, '#e5e7eb'); F(px + 20, py, 1, TILE, '#e5e7eb'); }
    } else if (k === 'star' || k === 'starc') {
      F(px, py, TILE, TILE, '#2b2f55'); F(px, py, TILE, 1, '#3b4170'); F(px, py, 1, TILE, '#3b4170');
      for (let i = 0; i < 3; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + hsh % 7 + i)); F(px + (hsh >> i * 4) % 28 + 2, py + (hsh >> i * 4 + 2) % 28 + 2, 2, 2, `rgba(253,230,138,${a.toFixed(2)})`); }
      if (k === 'starc') big.push([px + TILE / 2, py + TILE / 2]);
    } else if (k === 'hazard') {
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, TILE, TILE); ctx.clip();
      for (let i = -TILE; i < TILE * 2; i += 12) { ctx.fillStyle = 'rgba(250,204,21,0.8)'; ctx.beginPath(); ctx.moveTo(px + i, py); ctx.lineTo(px + i + 6, py); ctx.lineTo(px + i + 6 - TILE, py + TILE); ctx.lineTo(px + i - TILE, py + TILE); ctx.fill(); }
      ctx.restore(); F(px, py, TILE, TILE, 'rgba(17,24,39,0.18)');
    } else if (k === 'slab') {
      F(px, py, TILE, TILE, '#c8c5bf'); F(px, py + TILE - 2, TILE, 2, '#a8a49c'); F(px + TILE - 2, py, 2, TILE, '#a8a49c'); if (hsh % 5 === 0) F(px + 8, py + 12, 10, 1, '#9c978e');
    } else if (k === 'road') {
      const h = mk(x - 1, y) === 'road' || mk(x + 1, y) === 'road', v = mk(x, y - 1) === 'road' || mk(x, y + 1) === 'road';
      F(px, py, TILE, TILE, '#3f3f46'); if (hsh % 3 === 0) F(px + 6, py + 10, 3, 2, '#52525b');
      if (h && !v) for (let i = 0; i < TILE; i += 16) F(px + i + 2, py + 15, 8, 2, '#f8fafc');
      if (v && !h) for (let i = 0; i < TILE; i += 16) F(px + 15, py + i + 2, 2, 8, '#f8fafc');
      if (mk(x, y - 1) !== 'road') F(px, py, TILE, 2, (x + y) % 2 ? '#dc2626' : '#f8fafc');
      if (mk(x, y + 1) !== 'road') F(px, py + TILE - 2, TILE, 2, (x + y) % 2 ? '#dc2626' : '#f8fafc');
      if (mk(x - 1, y) !== 'road') F(px, py, 2, TILE, (x + y) % 2 ? '#dc2626' : '#f8fafc');
      if (mk(x + 1, y) !== 'road') F(px + TILE - 2, py, 2, TILE, (x + y) % 2 ? '#dc2626' : '#f8fafc');
    } else if (k === 'grate') {
      F(px, py, TILE, TILE, '#4b5563'); for (let i = 2; i < TILE; i += 5) { F(px + i, py, 2, TILE, '#6b7280'); F(px, py + i, TILE, 1, '#374151'); }
    } else if (k === 'pit') {
      const n = mk(x, y - 1) === 'pit', w = mk(x - 1, y) === 'pit', e = mk(x + 1, y) === 'pit', s = mk(x, y + 1) === 'pit';
      F(px, py, TILE, TILE, '#6b4f3a'); for (let i = 0; i < 4; i++) F(px + (hsh >> i * 5) % 28, py + (hsh >> i * 3) % 28, 3, 2, '#5a4130');
      if (!n) { F(px, py, TILE, 12, '#8a6a4f'); for (let i = 0; i < TILE; i += 6) F(px + i, py + 4 + (hsh >> i) % 4, 3, 2, '#a3805f'); F(px, py + 12, TILE, 2, '#3f2d20'); }
      if (!w) F(px, py, 4, TILE, '#7a5c43'); if (!e) F(px + TILE - 4, py, 4, TILE, '#4a3526'); if (!s) F(px, py + TILE - 3, TILE, 3, '#4a3526');
      if (hsh % 7 === 0 && n) { F(px + 8, py + 14, 16, 8, '#57534e'); F(px + 8, py + 14, 16, 2, '#78716c'); }
    }
  }
  // Kompassrose midt på stjerneplassen
  for (const [cx, cy] of big) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(253,230,138,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.stroke();
    ctx.rotate(t * 0.05);
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 26 : 48; ctx.fillStyle = i % 2 ? '#a78bfa' : '#fde68a';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * Math.PI / 4 - 0.18) * 9, Math.sin(i * Math.PI / 4 - 0.18) * 9);
      ctx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); ctx.lineTo(Math.cos(i * Math.PI / 4 + 0.18) * 9, Math.sin(i * Math.PI / 4 + 0.18) * 9); ctx.fill();
    }
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
    ctx.restore();
  }
}

// ---------- Ting over hodet (tegnes etter personene, så du går under dem) ----------
function drawOverhead(ctx, m, camX, camY, t) {
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const W = VIEW_W * TILE, H = VIEW_H * TILE;
  const line = (x1, y1, x2, y2, c, w = 2) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const lattice = (x, yTop, yBot, w, c) => {   // gittermast
    F(x, yTop, 2, yBot - yTop, c); F(x + w - 2, yTop, 2, yBot - yTop, c);
    for (let y = yBot; y > yTop + 4; y -= 10) { line(x + 1, y, x + w - 1, y - 10, c, 1.5); F(x, y - 1, w, 2, c); }
  };
  const pylonTop = (x, y) => [(x - camX) * TILE + TILE / 2, (y + 1 - camY) * TILE - TILE * 3.4];
  for (const o of m.over) {
    const px = (o.x - camX) * TILE, py = (o.y - camY) * TILE;
    if (px > W + TILE * 10 || py > H + TILE * 6 || px + (o.w + 10) * TILE < 0 || py + (o.h + 4) * TILE < -TILE * 6) continue;
    if (o.kind === 'pipes_h' || o.kind === 'pipes_v') {
      const hor = o.kind === 'pipes_h', len = (hor ? o.w : o.h) * TILE, lift = 26;
      // skygge på bakken
      if (hor) F(px, py + TILE - 10, len, 8, 'rgba(15,23,42,0.18)'); else F(px + 6, py, 20, len, 'rgba(15,23,42,0.18)');
      const cols = ['#cbd5e1', '#15803d', '#ea580c'];
      for (let i = 0; i < 3; i++) {
        if (hor) { const y = py + 4 + i * 6 - lift; F(px, y, len, 5, cols[i]); F(px, y, len, 1, 'rgba(255,255,255,0.5)'); F(px, y + 4, len, 1, 'rgba(0,0,0,0.3)'); for (let x = px + 20; x < px + len; x += 48) F(x, y - 1, 3, 7, '#475569'); }
        else { const x = px + 8 + i * 6; F(x, py - lift, 5, len, cols[i]); F(x, py - lift, 1, len, 'rgba(255,255,255,0.5)'); for (let y = py + 10 - lift; y < py + len - lift; y += 48) F(x - 1, y, 7, 3, '#475569'); }
      }
      // bærebukker i begge ender
      const ends = hor ? [[px + TILE / 2, py], [px + len - TILE / 2, py]] : [[px + TILE / 2, py], [px + TILE / 2, py + len - TILE]];
      for (const [ex, ey] of ends) { F(ex - 10, ey - lift - 4, 3, TILE + lift, '#64748b'); F(ex + 7, ey - lift - 4, 3, TILE + lift, '#64748b'); F(ex - 12, ey - lift - 6, 24, 3, '#475569'); line(ex - 9, ey + TILE - 4, ex + 8, ey - lift, '#64748b', 1.5); }
    } else if (o.kind === 'crane') {
      // Tårnkran: gittermast fra foten, førerhus, utligger mot øst med løpekatt og krok som svinger
      const bx = px + 6, top = py + TILE - TILE * 5.2, armY = top - 6, armLen = o.w * TILE;
      F(px + 2, py + TILE - 6, TILE - 4, 6, '#57534e');
      lattice(bx, top, py + TILE - 4, 20, '#eab308');
      F(bx - 4, top - 2, 28, 12, '#facc15'); F(bx + 10, top, 10, 7, '#7dd3fc');
      F(px - TILE * 1.5, armY, armLen + TILE * 1.5, 3, '#eab308'); F(px - TILE * 1.5, armY + 9, armLen + TILE * 1.5, 2, '#ca8a04');
      for (let x = px - TILE * 1.5; x < px + armLen; x += 10) line(x, armY + 2, x + 10, armY + 10, '#ca8a04', 1.2);
      F(px - TILE * 1.5, armY + 10, 18, 12, '#78716c');
      F(bx + 8, armY - 20, 3, 20, '#ca8a04'); line(bx + 9, armY - 20, px + armLen, armY, '#a16207', 1); line(bx + 9, armY - 20, px - TILE * 1.5, armY, '#a16207', 1);
      const trolley = px + TILE * 2 + (armLen - TILE * 3) * (0.5 + 0.5 * Math.sin(t * 0.25)), sway = Math.sin(t * 1.1) * 4, hookY = armY + TILE * 2.6;
      F(trolley - 5, armY + 10, 10, 4, '#1f2937'); line(trolley, armY + 14, trolley + sway, hookY, '#1f2937', 1);
      F(trolley + sway - 14, hookY, 28, 6, '#92400e'); F(trolley + sway - 14, hookY, 28, 2, '#b45309');
    } else if (o.kind === 'pylon') {
      const [cx, ty] = pylonTop(o.x, o.y), by = py + TILE - 2;
      for (let y = ty; y < by; y += 2) { const k = (y - ty) / (by - ty), hw = 3 + k * 11; F(cx - hw, y, 2, 2, '#6b7280'); F(cx + hw - 2, y, 2, 2, '#6b7280'); }
      for (let y = by; y > ty + 6; y -= 12) { const k1 = (y - ty) / (by - ty), k2 = (y - 12 - ty) / (by - ty); line(cx - 3 - k1 * 11, y, cx + 3 + k2 * 11, y - 12, '#6b7280', 1); line(cx + 3 + k1 * 11, y, cx - 3 - k2 * 11, y - 12, '#6b7280', 1); }
      F(cx - 18, ty + 4, 36, 3, '#4b5563'); F(cx - 12, ty + 16, 24, 3, '#4b5563');
      for (const ix of [-16, 16, -10, 10]) F(cx + ix - 1, (Math.abs(ix) > 12 ? ty + 7 : ty + 19), 3, 6, '#e2e8f0');
      F(cx - 1, ty - 4, 2, 4, '#4b5563');
    } else if (o.kind === 'wires' || o.kind === 'wires_up') {
      const a = o.kind === 'wires' ? [o.x, o.y] : [o.x, o.y + o.h - 1], b = o.kind === 'wires' ? [o.x + o.w - 1, o.y + o.h - 1] : [o.x + o.w - 1, o.y];
      const [ax, ay] = pylonTop(...a), [bx2, by2] = pylonTop(...b);
      for (const [dx, dy] of [[-16, 13], [16, 13], [-10, 25], [10, 25]]) {
        ctx.strokeStyle = 'rgba(30,41,59,0.85)'; ctx.lineWidth = 1.2; ctx.beginPath();
        ctx.moveTo(ax + dx, ay + dy); ctx.quadraticCurveTo((ax + bx2) / 2 + dx, (ay + by2) / 2 + dy + 34, bx2 + dx, by2 + dy); ctx.stroke();
      }
    } else if (o.kind === 'turbine') {
      // Vindturbin: slank mast, nacelle og tre blader som går rundt
      const cx = px + TILE / 2, top = py + TILE - TILE * 4.4;
      for (let y = top; y < py + TILE - 2; y += 2) { const k = (y - top) / (py + TILE - top), hw = 2 + k * 3; F(cx - hw, y, hw * 2, 2, '#e5e7eb'); F(cx + hw - 1, y, 1, 2, '#cbd5e1'); }
      F(cx - 5, top - 3, 12, 6, '#f1f5f9');
      ctx.save(); ctx.translate(cx, top); ctx.rotate(t * 1.4); ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(0, -44); ctx.lineTo(3, -40); ctx.lineTo(2, 0); ctx.fill(); ctx.rotate(Math.PI * 2 / 3); }
      ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill(); ctx.restore();
    } else if (o.kind === 'headframe') {
      // Heisetårn over gruvesjakta: tømmerbukk med stort hjul som går rundt
      const x0 = px, x1 = px + o.w * TILE, top = py + TILE - TILE * 3.6, cx = (x0 + x1) / 2;
      line(x0 + 4, py + TILE - 2, cx - 4, top + 10, '#5b3a22', 4); line(x1 - 4, py + TILE - 2, cx + 4, top + 10, '#5b3a22', 4);
      line(x0 + 10, py + TILE * 0.2, x1 - 10, py + TILE * 0.2, '#6b4a2e', 3); line(x0 + 16, py - TILE * 0.8, x1 - 16, py - TILE * 0.8, '#6b4a2e', 3);
      F(cx - 2, top + 10, 4, py + TILE - top - 12, '#3f2d20');
      ctx.save(); ctx.translate(cx, top + 8); ctx.strokeStyle = '#374151'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.stroke();
      ctx.rotate(t * 0.8); ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.stroke(); ctx.rotate(Math.PI / 4); }
      ctx.restore(); F(cx - 3, top + 5, 6, 6, '#9ca3af');
      line(cx + 12, top + 10, cx + 12, py + TILE * 0.5, '#111827', 1);
    }
  }
}

// ---------- Egentegnet pynt (tegnes i stedet for et flisbilde) ----------
// Ferdigtegnede PNG-props fra V8-pakken. scale: pikselstørrelse (2 = samme som figurene). Ankeret er nederst til venstre i ruta.
const PNG_PROPS = {
  v8_campervan: { src: 'assets/props/v8_campervan.png', w: 96, h: 64, frames: 1, scale: 2 },
  v8_dinner: { src: 'assets/props/v8_dinner.png', w: 32, h: 32, frames: 4, ms: 220, scale: 1 },
  modellskip: { src: 'assets/props/modellskip.png', w: 32, h: 32, frames: 1, scale: 1 },   // slepetankmodellen i Båthuset
};
function drawProp(ctx, name, px, py, t) {
  if (name === 'none') return true;                         // usynlig, solid del av et større objekt
  const P = PNG_PROPS[name];
  if (P) {
    const f = P.frames > 1 ? Math.floor((t || 0) * 1000 / P.ms) % P.frames : 0, dh = P.h * P.scale;
    ctx.imageSmoothingEnabled = false;
    if (typeof blit === 'function') blit(ctx, P.src, f * P.w, 0, P.w, P.h, px, py + 32 - dh, P.w * P.scale, dh);
    return true;
  }
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(px + x, py + y, w, h); };
  const shadow = (w = 24) => { ctx.fillStyle = 'rgba(15,23,42,0.22)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 28, w / 2, 4, 0, 0, 7); ctx.fill(); };
  switch (name) {
    case 'cart': case 'cart_ore':
      shadow(28); F(3, 10, 26, 14, '#57534e'); F(3, 10, 26, 3, '#78716c'); F(5, 13, 22, 9, '#44403c'); F(3, 16, 26, 1, '#292524');
      if (name === 'cart_ore') for (let i = 0; i < 7; i++) F(6 + i * 3, 6 + (i * 5) % 4, 5, 6, i % 3 ? '#78716c' : '#fbbf24');
      F(5, 23, 6, 6, '#1f2937'); F(21, 23, 6, 6, '#1f2937'); F(7, 25, 2, 2, '#9ca3af'); F(23, 25, 2, 2, '#9ca3af'); return true;
    case 'lumber':
      shadow(30); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { F(2 + i * 7 + r * 3, 20 - r * 6, 7, 6, '#b07a45'); F(3 + i * 7 + r * 3, 21 - r * 6, 5, 4, '#d8a36a'); F(5 + i * 7 + r * 3, 22 - r * 6, 1, 1, '#8a5a30'); } return true;
    case 'mixer':
      shadow(26); F(6, 22, 20, 4, '#374151'); F(8, 25, 5, 5, '#111827'); F(20, 25, 5, 5, '#111827');
      ctx.save(); ctx.translate(px + 16, py + 13); ctx.rotate(-0.4 + Math.sin(t * 2) * 0.02);
      ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c2410c'; ctx.fillRect(-11, -1, 22, 2); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.ellipse(10, 0, 2, 5, 0, 0, 7); ctx.fill(); ctx.restore(); return true;
    case 'spool':
      shadow(24); F(5, 6, 4, 22, '#92400e'); F(23, 6, 4, 22, '#92400e'); F(9, 10, 14, 14, '#1f2937'); for (let y = 11; y < 24; y += 3) F(9, y, 14, 1, '#4b5563'); F(5, 6, 4, 2, '#b45309'); F(23, 6, 4, 2, '#b45309'); return true;
    case 'container':
      shadow(30); F(1, 6, 30, 22, '#b91c1c'); for (let x = 2; x < 30; x += 3) F(x, 7, 1, 20, '#7f1d1d'); F(1, 6, 30, 2, '#ef4444'); F(14, 9, 1, 18, '#450a0a'); return true;
    case 'container_b':
      shadow(30); F(1, 6, 30, 22, '#1d4ed8'); for (let x = 2; x < 30; x += 3) F(x, 7, 1, 20, '#1e3a8a'); F(1, 6, 30, 2, '#3b82f6'); F(14, 9, 1, 18, '#172554'); return true;
    case 'forklift':
      shadow(26); F(4, 12, 16, 12, '#f59e0b'); F(6, 4, 12, 9, 'rgba(125,211,252,0.6)'); F(5, 3, 14, 2, '#1f2937'); F(20, 4, 2, 22, '#374151'); F(22, 22, 8, 2, '#374151');
      F(5, 23, 6, 6, '#111827'); F(15, 23, 6, 6, '#111827'); return true;
    case 'valve':
      shadow(18); F(14, 12, 4, 16, '#64748b'); F(8, 22, 16, 4, '#475569');
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px + 16, py + 10, 7, 0, 7); ctx.stroke(); F(15, 3, 2, 14, '#dc2626'); F(9, 9, 14, 2, '#dc2626'); return true;
    case 'small_tank':
      shadow(22); for (let x = 0; x < 18; x++) F(7 + x, 8, 1, 18, x < 6 ? '#f1f5f9' : x < 13 ? '#cbd5e1' : '#94a3b8');
      F(7, 6, 18, 3, '#e2e8f0'); F(9, 14, 14, 4, '#16a34a'); F(10, 15, 12, 1, '#bbf7d0'); return true;
    case 'telescope':
      shadow(20); F(15, 16, 2, 12, '#374151'); F(10, 26, 12, 2, '#374151');
      ctx.save(); ctx.translate(px + 16, py + 15); ctx.rotate(-0.7 + Math.sin(t * 0.2) * 0.15); ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-4, -3, 18, 6); ctx.fillStyle = '#7c3aed'; ctx.fillRect(10, -4, 5, 8); ctx.fillStyle = '#1f2937'; ctx.fillRect(-6, -2, 3, 4); ctx.restore(); return true;
    case 'sundial':
      shadow(26); F(6, 16, 20, 10, '#d6d3d1'); F(6, 16, 20, 2, '#f5f5f4'); F(15, 6, 2, 11, '#a16207'); for (let i = 0; i < 6; i++) F(7 + i * 3, 21, 1, 2, '#57534e'); return true;
    case 'hv_sign':
      F(15, 14, 2, 14, '#6b7280'); for (let y = 0; y < 12; y++) F(16 - y / 2 - 1, 3 + y, y + 2, 1, '#facc15'); F(15, 6, 2, 5, '#1f2937'); F(15, 12, 2, 1, '#1f2937'); return true;
    case 'ore_pile':
      shadow(28); for (let i = 0; i < 10; i++) F(4 + (i * 7) % 22, 14 + (i * 5) % 10, 6, 5, i % 4 ? '#78716c' : '#f59e0b'); return true;
    case 'lantern':
      F(15, 10, 2, 18, '#3f2d20'); F(11, 6, 10, 8, '#78350f'); F(12, 7, 8, 6, `rgba(253,224,71,${(0.75 + Math.sin(t * 6) * 0.1).toFixed(2)})`); return true;
  }
  return false;
}
// Fot under master, rørbukker og kraner (selve konstruksjonen tegnes i drawOverhead)
const _drawPropBase = drawProp;
// eslint-disable-next-line no-func-assign
drawProp = function (ctx, name, px, py, t) {
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(px + x, py + y, w, h); };
  if (name === 'kayak') { F(4, 26, 26, 4, 'rgba(15,23,42,0.2)'); F(2, 12, 28, 8, '#ea580c'); F(0, 14, 2, 4, '#ea580c'); F(30, 14, 2, 4, '#ea580c'); F(4, 12, 24, 2, '#fb923c'); F(12, 14, 8, 4, '#1f2937'); F(6, 20, 2, 8, '#57534e'); F(24, 20, 2, 8, '#57534e'); return true; }
  if (name === 'kayak_b') { F(4, 26, 26, 4, 'rgba(15,23,42,0.2)'); F(2, 12, 28, 8, '#0ea5e9'); F(0, 14, 2, 4, '#0ea5e9'); F(30, 14, 2, 4, '#0ea5e9'); F(4, 12, 24, 2, '#7dd3fc'); F(12, 14, 8, 4, '#1f2937'); F(6, 20, 2, 8, '#57534e'); F(24, 20, 2, 8, '#57534e'); return true; }
  if (name === 'solar') { F(2, 26, 28, 4, 'rgba(15,23,42,0.2)'); F(14, 18, 4, 10, '#64748b'); F(1, 6, 30, 14, '#cbd5e1'); F(2, 7, 28, 12, '#1e3a8a'); for (let x = 2; x < 30; x += 7) F(x, 7, 1, 12, '#93c5fd'); F(2, 12, 28, 1, '#93c5fd'); F(3, 8, 8, 2, 'rgba(255,255,255,0.35)'); return true; }
  if (name === 'racecar') { F(2, 25, 28, 5, 'rgba(15,23,42,0.25)'); F(4, 14, 24, 8, '#dc2626'); F(10, 10, 10, 6, '#111827'); F(12, 11, 4, 3, '#7dd3fc'); F(0, 12, 4, 10, '#1f2937'); F(28, 12, 4, 10, '#1f2937'); F(4, 22, 6, 6, '#111827'); F(22, 22, 6, 6, '#111827'); F(4, 8, 6, 2, '#111827'); F(14, 17, 6, 2, '#f8fafc'); return true; }
  if (name === 'tire') { F(6, 24, 22, 5, 'rgba(15,23,42,0.2)'); for (let i = 0; i < 3; i++) { F(6, 20 - i * 5, 20, 5, '#1f2937'); F(11, 21 - i * 5, 10, 2, '#4b5563'); } return true; }
  if (name === 'foodtruck') { F(0, 26, 32, 5, 'rgba(15,23,42,0.25)'); F(0, 6, 32, 18, '#f59e0b'); F(2, 9, 18, 8, '#1f2937'); F(3, 10, 16, 6, '#fde68a'); F(0, 4, 32, 3, '#dc2626'); F(22, 9, 8, 7, '#7dd3fc'); F(3, 22, 7, 7, '#111827'); F(22, 22, 7, 7, '#111827'); F(4, 18, 14, 2, '#b45309'); return true; }
  if (name === 'statue') { F(6, 26, 22, 4, 'rgba(15,23,42,0.2)'); F(6, 20, 20, 8, '#a8a29e'); F(6, 20, 20, 2, '#d6d3d1'); F(12, 4, 8, 16, '#78716c'); F(13, 1, 6, 5, '#78716c'); F(10, 8, 12, 3, '#78716c'); return true; }
  if (name === 'bubbles') {   // bobler fra noe som ligger på bunnen
    ctx.fillStyle = 'rgba(15,23,42,0.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 20, 12, 5, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i / 5) % 1, bx = px + 8 + (i * 7) % 16 + Math.sin(t * 3 + i) * 2, by = py + 24 - k * 20;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - k).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(bx, by, 2 + i % 3, 0, 7); ctx.stroke(); }
    return true;
  }
  if (name === 'footing') { ctx.fillStyle = 'rgba(15,23,42,0.2)'; ctx.fillRect(px + 4, py + 24, 26, 6); ctx.fillStyle = '#9ca3af'; ctx.fillRect(px + 4, py + 20, 24, 8); ctx.fillStyle = '#d1d5db'; ctx.fillRect(px + 4, py + 20, 24, 2); return true; }
  return _drawPropBase(ctx, name, px, py, t);
};
