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
function terrainClass(m, x, y) { const ch = tileAt(m, x, y); return TCLASS[ch] || (TILES[ch]?.walk ? 'dirt' : 'grass'); }

// Grunnlag: gress med små tuster (samme for alt som ikke er sti, plass, sand eller vann)
function drawGrass(ctx, px, py, mx, my, base) {
  const th = themeAt(DRAW_MAP, mx, my);
  if (th && !th.town) base = base === PAL.grass ? th.grass : base === PAL.grassDark ? th.dark : base === PAL.grassLight ? th.light : base === PAL.forest ? th.forest : base;
  else if (th && th.town.lawn && base === PAL.grass) base = th.town.lawn;
  ctx.fillStyle = base; ctx.fillRect(px, py, TILE, TILE);
  if (th?.flowers && thash(mx, my, 17) % th.flowers === 0) { ctx.fillStyle = ['#f472b6', '#facc15', '#f8fafc', '#a78bfa'][thash(mx, my, 18) % 4]; ctx.fillRect(px + 6 + thash(mx, my, 19) % 18, py + 8 + thash(mx, my, 20) % 16, 3, 3); }
  if (th?.tint && thash(mx, my, 23) % 7 === 0) { ctx.fillStyle = ['#d97706', '#b45309', '#dc2626'][thash(mx, my, 24) % 3]; ctx.fillRect(px + 4 + thash(mx, my, 25) % 22, py + 6 + thash(mx, my, 26) % 20, 3, 2); }  // nedfalne blader
  const h = thash(mx, my, 1);
  for (let k = 0; k < 3; k++) {
    const hh = thash(mx, my, 2 + k);
    if (hh % 3) continue;
    const tx = px + 3 + hh % 24, ty = py + 5 + (hh >>> 8) % 22;
    ctx.fillStyle = k === 1 ? PAL.grassLight : PAL.grassDark;
    ctx.fillRect(tx, ty, 2, 4); ctx.fillRect(tx + 3, ty + 1, 2, 3);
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
    const bx = px + 3 + c * 10 + (r % 2) * 5, by = py + 12 + r * 14, sway = Math.round(Math.sin(t * 2 + mx * 0.7 + my * 0.4 + c) * 1.2);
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
  fyr: 'lighthouse', glasstarn: 'tower',
};
const REGION_ACCENT = { abakus: '#22d3ee', mannhullet: '#1d4ed8', tyholt: '#1d4ed8', solsiden: '#0e7490', laven: '#1d4ed8', hc: '#15803d', smorekoppen: '#ea580c', omega: '#ca8a04',
  berg: '#92400e', aarhonen: '#4d7c0f', nabla: '#7e22ce', stolavs: '#0369a1', samfundet: '#b91c1c', moholt: '#475569', dragvoll: '#6d28d9', glos: '#334155' };
const HOUSE_WALL = { house_blue: '#9fb8d6', house_red: '#d98e7a', house_yellow: '#ecd28a', student_hybel: '#d8d2c4', mannhullet_club: '#e8e2d2' };
const FACADE_CACHE = {};
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (h, f) => { const [r, g, b] = rgb(h); const c = v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))); return `rgb(${c(r)},${c(g)},${c(b)})`; };

function genFacade(src, w, h, accent) {
  const key = `${src}|${w}|${h}|${accent}`;
  if (FACADE_CACHE[key]) return FACADE_CACHE[key];
  const name = src.replace(/^buildings\//, '').replace(/\.png$/, ''), kind = BUILD_KIND[name] || 'house';
  const roofH = kind === 'house' || kind === 'club' ? 14 : kind === 'observatory' ? 16 : kind === 'tower' ? 40 : kind === 'lighthouse' ? 30 : 6;
  const W = w * 16, H = h * 16 + roofH, wallTop = roofH, door = Math.floor(w / 2) * 16;
  const cv = document.createElement('canvas'); cv.width = W + 2; cv.height = H + 2;
  const c = cv.getContext('2d'), R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x + 1, y + 1, ww, hh); };
  const wall = HOUSE_WALL[name] || { lab: '#e7e3da', hospital: '#f1f5f9', hall: '#d6d3d1', library: '#d9c7a7', workshop: '#9ca3af', wood: '#b07a45', power: '#a8a29e', observatory: '#e5e7eb', server: '#374151', mine: '#8b8178', station: '#a8a29e' }[kind];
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
  if (kind !== 'lighthouse' && kind !== 'tower') R(0, wallTop, W, H - wallTop, wall);
  if (kind !== 'lighthouse' && kind !== 'tower') { R(0, H - 3, W, 3, mix(wall, 0.72)); R(W - 3, wallTop, 3, H - wallTop, mix(wall, 0.85)); }
  if (kind === 'house' || kind === 'club') {
    for (let y = wallTop + 3; y < H - 3; y += 3) R(0, y, W - 3, 1, mix(wall, 0.9));   // panel
    // Saltak med takstein
    const roof = name === 'house_red' ? '#7f1d1d' : name === 'house_yellow' ? '#7c2d12' : kind === 'club' ? accent : '#334155';
    for (let y = 0; y < roofH + 2; y++) { const inset = Math.max(0, Math.round((roofH - y) * 0.5)); R(inset - 2, y, W - 2 * inset + 4, 1, y % 3 === 2 ? mix(roof, 0.75) : y < 3 ? mix(roof, 1.2) : roof); }
    R(-2, roofH, W + 4, 2, mix(roof, 0.6));
    R(W - 16, 0, 5, 8, '#7c5f52'); R(W - 17, -1, 7, 2, '#5b463c');                  // pipe
    for (let x = 6; x < W - 10; x += 16) if (Math.abs(x - door) > 10) { win(x, wallTop + 6); R(x - 1, wallTop + 16, 10, 3, '#4d7c0f'); R(x, wallTop + 16, 2, 2, '#f472b6'); R(x + 5, wallTop + 16, 2, 2, '#fde047'); }
    if (kind === 'club') { R(4, wallTop + 2, W - 8, 3, accent); }
    doorAt(false);
  } else if (kind === 'workshop' || kind === 'power' || kind === 'wood') {
    // Hall med sagtak og port
    const roof = kind === 'wood' ? '#57534e' : '#4b5563';
    for (let x = 0; x < W; x += 12) { for (let y = 0; y < 6; y++) R(x + y, wallTop - 6 + y + 6 - y, 12 - y, 1, roof); R(x, 0, 2, wallTop + 1, mix(roof, 0.7)); }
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
    const rows = Math.max(1, Math.floor((H - wallTop - 18) / 13));
    for (let r = 0; r < rows; r++) for (let x = 5; x < W - 8; x += 12) if (r < rows - 1 || Math.abs(x - door) > 12) win(x, wallTop + 6 + r * 13, 8, 8);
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
function drawPlateau(ctx, px, py, mx, my) { drawGrass(ctx, px, py, mx, my, PAL.grassLight); }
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
  // Kant på andre sider: platå-gress med mørk kantlinje utover
  drawPlateau(ctx, px, py, mx, my);
  ctx.fillStyle = '#6f604f';
  if (s) ctx.fillRect(px, py, TILE, 4);            // nordkant (platået ligger sør for denne)
  if (w) ctx.fillRect(px + TILE - 5, py, 5, TILE);
  if (e) ctx.fillRect(px, py, 5, TILE);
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
  for (const [k, axis] of m.decks) {
    const [x, y] = k.split(',').map(Number), px = Math.round((x - camX) * TILE), py = Math.round((y - camY) * TILE);
    if (px < -TILE || py < -TILE || px > VIEW_W * TILE + TILE || py > VIEW_H * TILE + TILE) continue;
    const v = axis === 'v';
    ctx.fillStyle = '#8b5e34'; ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#a5713f';
    for (let i = 0; i < 4; i++) v ? ctx.fillRect(px, py + i * 8 + 1, TILE, 6) : ctx.fillRect(px + i * 8 + 1, py, 6, TILE);
    // Rekkverk på ytterkantene av broen
    const side = (dx, dy) => m.decks.has((x + dx) + ',' + (y + dy));
    ctx.fillStyle = '#5b3b1f';
    if (v) { if (!side(-1, 0)) ctx.fillRect(px, py, 4, TILE); if (!side(1, 0)) ctx.fillRect(px + TILE - 4, py, 4, TILE); }
    else { if (!side(0, -1)) ctx.fillRect(px, py, TILE, 4); if (!side(0, 1)) ctx.fillRect(px, py + TILE - 4, TILE, 4); }
    // Skygge under broen på stien
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    if (v && !side(0, 1)) ctx.fillRect(px, py + TILE, TILE, 6);
    if (!v && !side(1, 0)) ctx.fillRect(px + TILE, py, 6, TILE);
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
