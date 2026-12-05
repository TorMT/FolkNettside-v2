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

function terrainClass(m, x, y) { const ch = tileAt(m, x, y); return TCLASS[ch] || (TILES[ch]?.walk ? 'dirt' : 'grass'); }

// Grunnlag: gress med små tuster (samme for alt som ikke er sti, plass, sand eller vann)
function drawGrass(ctx, px, py, mx, my, base) {
  ctx.fillStyle = base; ctx.fillRect(px, py, TILE, TILE);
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
  const [fill, edge] = FILL[cls].map(k => PAL[k]);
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
function drawTerrain(ctx, m, ch, px, py, mx, my, t) {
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
    const h = thash(mx, my, 9), kind = h % 9 < 5 ? 'pine' : h % 9 < 8 ? 'oak' : 'birch';
    const i = wimg('assets/tiles/' + kind + '.png'); if (!i.complete || !i.naturalWidth) continue;
    const sc = 1.3 + (h >>> 5) % 3 * 0.08, w = 32 * sc, ox = ((h >>> 9) % 7) - 3;
    const px = (mx - camX) * TILE + 16 - w / 2 + ox, py = (my - camY) * TILE + TILE - w + 2;
    ctx.fillStyle = 'rgba(20,50,20,0.25)'; ctx.beginPath(); ctx.ellipse(px + w / 2, py + w - 3, w * 0.32, 5, 0, 0, 7); ctx.fill();
    ctx.drawImage(i, 0, 0, 32, 32, Math.round(px), Math.round(py), Math.round(w), Math.round(w));
  }
}
