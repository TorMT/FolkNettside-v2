// Siving-Mon – verden: kart, rendering og bevegelse.
// Kartet bygges med kode så det er lett å endre: alt starter som skog, og byer/ruter "graves ut".

const TILE = 32, MAP_W = 64, MAP_H = 48, VIEW_W = 20, VIEW_H = 15;

// walk = kan gå på, enc = ville monstre kan dukke opp (tabellen avgjøres av sonen)
const TILES = {
  '.': { color: '#d6c79a', walk: true },               // sti
  ':': { color: '#a8a29e', walk: true },               // asfalt (by)
  ',': { color: '#2f855a', walk: true, enc: true },    // tangskog / høyt gress
  ';': { color: '#276749', walk: true, enc: true },    // tett tang
  '*': { color: '#1e3a5f', walk: true, enc: true },    // dyprenna (grunt vann med monstre)
  '~': { color: '#2b6cb0', walk: false },              // sjø
  '=': { color: '#8b5e34', walk: true },               // brygge
  'T': { color: '#14532d', walk: false },              // skog
  'B': { color: '#7c2d12', walk: false },              // bygning
  'D': { color: '#111827', walk: true },               // dør (event)
  'S': { color: '#a16207', walk: false },              // skilt
  'N': { color: '#a8a29e', walk: false },              // NPC
  'G': { color: '#b91c1c', walk: false },              // bom / vakt (åpnes med nok tilbud)
  'x': { color: '#292524', walk: true },               // Dragvoll – mørk grunn
  'm': { color: '#2e1065', walk: true, enc: true },    // Dragvoll – skyggekratt
};

const map = [];
const doors = {};    // "x,y" -> { kind, id, town }
const signs = {};    // "x,y" -> tekst
const npcs = {};     // "x,y" -> { trainer, dir, color }
const gates = {};    // "x,y" -> { need, text }
const zones = [];    // { x, y, w, h, table }
const labels = [];   // { x, y, w, text }

function fill(x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (map[j] && i >= 0 && i < MAP_W) map[j][i] = ch; }
function building(x, y, w, h, text, door) {
  fill(x, y, w, h, 'B');
  const dx = x + Math.floor(w / 2), dy = y + h - 1;
  map[dy][dx] = 'D';
  doors[dx + ',' + dy] = door;
  labels.push({ x, y, w, text });
}
function sign(x, y, text) { map[y][x] = 'S'; signs[x + ',' + y] = text; }
function npc(x, y, trainer, dir = 'down', color = '#be123c') { map[y][x] = 'N'; npcs[x + ',' + y] = { trainer, dir, color }; }
function gate(x, y, w, h, need, text) { fill(x, y, w, h, 'G'); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) gates[i + ',' + j] = { need, text }; }
function zone(x, y, w, h, table) { zones.push({ x, y, w, h, table }); }

// En standard linjeforeningsby: 16x12 med DNV-kontor og linjeforeningskontor (= gym/søknad)
function town(x, y, name, lf, gym, signText) {
  fill(x, y, 16, 12, ':');
  building(x + 1, y + 1, 5, 3, 'DNV-kontor', { kind: 'heal', town: name });
  building(x + 9, y + 1, 6, 3, lf, { kind: 'gym', id: gym, town: name });
  sign(x + 7, y + 5, signText);
  labels.push({ x: x + 4, y: y + 10, w: 8, text: name.toUpperCase() });
}

// Bytene (rekkefølgen er spillets progresjon)
const TOWNS = [
  { name: 'Tyholt',       lf: 'Mannhullet',            type: 'HAV' },
  { name: 'Kjemiblokkene', lf: 'HC',                   type: 'KJEMI' },
  { name: 'Verkstedhallen', lf: 'Smørekoppen',         type: 'STAL' },
  { name: 'Gamle Elektro', lf: 'Elektro',              type: 'STROM' },
  { name: 'Bergbygget',    lf: 'BSF',                  type: 'STEIN' },
  { name: 'Byggtorget',    lf: 'H.M. Aarhønen',        type: 'BETONG' },
];

function buildWorld() {
  for (let y = 0; y < MAP_H; y++) map.push(Array(MAP_W).fill('T'));

  // 1) Tyholt – Mannhullet (start). Sjø og dyprenna i sør.
  town(2, 2, 'Tyholt', 'Mannhullet', 'gym1', 'TYHOLT – Mannhullet, linjeforeningen for marin teknikk. Søknad 1 ligger på Mannhullet-kontoret.');
  building(3, 8, 6, 3, 'Marinteknisk senter', { kind: 'home', town: 'Tyholt' });
  fill(2, 14, 16, 8, '~');
  fill(9, 13, 1, 3, '=');
  fill(4, 16, 12, 4, '*'); zone(4, 16, 12, 4, 'dyprenna');
  sign(10, 13, 'Brygga til Dyprenna. Gå ut i grunna for å finne ville Siving-Mon.');
  // Tyholt er full av manhulitter
  npc(12, 9, 'luren', 'left', '#ea580c');
  npc(15, 11, 'pinnar', 'up', '#c026d3');
  npc(16, 7, 'mit', 'left', '#dc2626');
  npc(11, 12, 'sekstant', 'up', '#0284c7');
  npc(13, 7, 'dapt', 'down', '#1d4ed8');

  // Rute 1 → Kjemiblokkene
  fill(18, 6, 6, 4, '.'); fill(19, 6, 4, 4, ','); zone(18, 6, 6, 4, 'rute1');
  npc(19, 6, 'lauget', 'down', '#b45309');
  npc(21, 9, 'mgk', 'up', '#15803d');
  npc(20, 8, 'aegir1', 'right', '#0e7490');   // Ægir-folk (havbruk) holder til utenfor Tyholt
  npc(22, 6, 'aegir2', 'left', '#155e75');
  gate(23, 6, 1, 4, 1, 'Vakt: «Kom tilbake når du har fått sommerjobben fra Mannhullet-søknaden.»');

  // 2) Kjemiblokkene – HC
  town(24, 2, 'Kjemiblokkene', 'HC', 'gym2', 'KJEMIBLOKKENE – Høiskolens Chemikerforening (HC). En av de eldste linjeforeningene.');
  // Kjemiblokkene er full av chemikere
  npc(33, 11, 'pyro', 'left', '#65a30d');
  npc(26, 8, 'chem1', 'right', '#4d7c0f');
  npc(37, 9, 'chem2', 'left', '#f5f5f4');
  npc(30, 6, 'chem3', 'down', '#84cc16');

  // Rute 2 → Verkstedhallen
  fill(40, 6, 6, 4, '.'); fill(41, 6, 4, 4, ','); zone(40, 6, 6, 4, 'rute2');
  gate(45, 6, 1, 4, 2, 'Vakt: «Smørekoppen slipper bare inn folk med tilbud fra HC.»');

  // 3) Verkstedhallen – Smørekoppen
  town(46, 2, 'Verkstedhallen', 'Smørekoppen', 'gym3', 'VERKSTEDHALLEN – Akademisk Forening Smørekoppen, maskin.');

  // Rute 3 (sørover) → Gamle Elektro
  fill(52, 14, 4, 20, '.'); fill(52, 16, 4, 15, ';'); zone(52, 14, 4, 20, 'rute3');
  npc(53, 20, 'verksted', 'down', '#475569');
  gate(52, 33, 4, 1, 3, 'Vakt: «Høyspent område. Kun for folk med tilbud fra Smørekoppen.»');

  // 4) Gamle Elektro
  town(46, 34, 'Gamle Elektro', 'Elektro', 'gym4', 'GAMLE ELEKTRO – en av NTHs første bygninger fra 1910.');

  // Rute 4 (vestover) → Bergbygget
  fill(40, 38, 6, 4, '.'); fill(41, 38, 4, 4, ','); zone(40, 38, 6, 4, 'rute4');
  npc(43, 39, 'hoyspent', 'right', '#ca8a04');
  gate(40, 38, 1, 4, 4, 'Vakt: «BSF vil se tilbudet fra Elektro først.»');

  // 5) Bergbygget – BSF
  town(24, 34, 'Bergbygget', 'BSF', 'gym5', 'BERGBYGGET – Bergstuderendes Forening. Tradisjoner tilbake til 1757, og hytte på Røros.');

  // Rute 5 (vestover) → Byggtorget
  fill(18, 38, 6, 4, '.'); fill(19, 38, 4, 4, ','); zone(18, 38, 6, 4, 'rute5');
  npc(21, 39, 'roros', 'right', '#92400e');
  gate(18, 38, 1, 4, 5, 'Vakt: «Byggeplass! Bare adgang med tilbud fra BSF.»');

  // 6) Byggtorget – Hennes Majestet Aarhønen
  town(2, 34, 'Byggtorget', 'H.M. Aarhønen', 'gym6', 'BYGGTORGET – Hennes Majestet Aarhønen, bygg og miljø.');

  // Rute 6 (nordover fra Bergbygget) → Gløshaugen
  fill(30, 27, 4, 7, '.'); fill(30, 28, 4, 5, ';'); zone(30, 27, 4, 7, 'rute6');
  npc(31, 30, 'bygger', 'down', '#57534e');
  gate(30, 27, 4, 1, 6, 'Vakt: «Gløshaugen slipper bare inn studenter med seks tilbud i hånden.»');

  // Gløshaugen (ligaen) – Hovedbygningen med Rektor som siste boss
  fill(22, 15, 20, 12, ':');
  building(25, 16, 14, 5, 'HOVEDBYGNINGEN', { kind: 'league' });
  building(23, 22, 5, 3, 'DNV-kontor', { kind: 'heal', town: 'Gløshaugen' });
  sign(33, 24, 'GLØSHAUGEN – Hovedbygningen. Fire runder uten pause, og Rektor venter i Festsalen.');
  labels.push({ x: 28, y: 25, w: 8, text: 'GLØSHAUGEN' });

  // Dragvoll (valgfritt, Mørk type) – nord for Byggtorget
  fill(2, 23, 16, 10, 'x');
  fill(3, 24, 6, 4, 'm'); fill(10, 27, 6, 4, 'm'); fill(3, 30, 4, 2, 'm');
  zone(2, 23, 16, 10, 'dragvoll');
  fill(8, 33, 2, 1, 'x');
  sign(10, 32, 'DRAGVOLL. Det er mørkt her. Veldig mørkt. Ingen DNV-kontor i sikte.');
  labels.push({ x: 5, y: 23, w: 8, text: 'DRAGVOLL' });
  npc(12, 25, 'dragv1', 'left', '#7e22ce');
  npc(5, 29, 'dragv2', 'right', '#581c87');
  npc(15, 31, 'dragv3', 'up', '#3b0764');

  // Studenter fra andre linjer
  npc(28, 10, 'medisin', 'down', '#e11d48');
  npc(54, 26, 'indoker', 'down', '#1e293b');
  npc(30, 44, 'datatek', 'up', '#0369a1');
}

const SPAWN = { x: 6, y: 11 }; // rett utenfor Marinteknisk senter

function tileAt(x, y) { return (map[y] && map[y][x]) || 'T'; }
function walkable(x, y, badges = 0) {
  const ch = tileAt(x, y);
  if (ch === 'G') return badges >= gates[x + ',' + y].need;
  return TILES[ch].walk;
}
function zoneAt(x, y) { return zones.find(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); }

// ---------- Tegning ----------
function drawWorld(ctx, player, badges) {
  const camX = Math.max(0, Math.min(MAP_W - VIEW_W, player.x - Math.floor(VIEW_W / 2)));
  const camY = Math.max(0, Math.min(MAP_H - VIEW_H, player.y - Math.floor(VIEW_H / 2)));
  const t = performance.now() / 1000;
  for (let y = 0; y < VIEW_H; y++) for (let x = 0; x < VIEW_W; x++) {
    const mx = x + camX, my = y + camY, ch = tileAt(mx, my), px = x * TILE, py = y * TILE;
    ctx.fillStyle = TILES[ch].color;
    if (ch === 'G' && badges >= gates[mx + ',' + my].need) ctx.fillStyle = '#d6c79a';
    ctx.fillRect(px, py, TILE, TILE);
    if (ch === '~' || ch === '*') {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath();
      const o = Math.sin(t * 2 + mx + my) * 3;
      ctx.moveTo(px + 6, py + 14 + o); ctx.quadraticCurveTo(px + 16, py + 8 + o, px + 26, py + 14 + o); ctx.stroke();
    } else if (ch === ',' || ch === ';') {
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath();
      for (const k of [8, 16, 24]) { ctx.moveTo(px + k, py + 28); ctx.lineTo(px + k + Math.sin(t * 2 + mx + k) * 3, py + 12); }
      ctx.stroke();
    } else if (ch === 'm') {
      ctx.strokeStyle = 'rgba(167,139,250,0.35)'; ctx.beginPath();
      for (const k of [8, 16, 24]) { ctx.moveTo(px + k, py + 28); ctx.lineTo(px + k + Math.sin(t + mx * k) * 4, py + 10); }
      ctx.stroke();
      if ((mx * 7 + my * 13) % 11 === 0) { ctx.fillStyle = '#fde047'; ctx.fillRect(px + 10, py + 12, 3, 3); ctx.fillRect(px + 18, py + 12, 3, 3); } // øyne i mørket
    } else if (ch === 'T') {
      ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(px + 16, py + 14, 12, 0, 7); ctx.fill();
    } else if (ch === 'D') {
      ctx.fillStyle = '#facc15'; ctx.fillRect(px + 22, py + 16, 4, 4);
    } else if (ch === 'S') {
      ctx.fillStyle = '#fde68a'; ctx.fillRect(px + 6, py + 6, 20, 14);
    } else if (ch === '=') {
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(px, py + 16); ctx.lineTo(px + TILE, py + 16); ctx.stroke();
    } else if (ch === 'G' && badges < gates[mx + ',' + my].need) {
      ctx.fillStyle = '#fff'; for (let k = 0; k < 4; k++) ctx.fillRect(px + k * 8, py + 12, 4, 8);
    }
    if (ch === 'N') drawPerson(ctx, px, py, npcs[mx + ',' + my].color, npcs[mx + ',' + my].dir);
  }
  ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  for (const l of labels) {
    const lx = (l.x - camX) * TILE + l.w * TILE / 2, ly = (l.y - camY) * TILE + 14;
    if (lx < -200 || lx > 840 || ly < -20 || ly > 500) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(lx - l.w * 16 + 4, ly - 11, l.w * 32 - 8, 16);
    ctx.fillStyle = '#fff'; ctx.fillText(l.text, lx, ly + 1);
  }
  drawPerson(ctx, (player.x - camX) * TILE, (player.y - camY) * TILE, '#0f766e', player.dir, true);
}

function drawPerson(ctx, px, py, color, dir, isPlayer) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 28, 10, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(px + 9, py + 13, 14, 14);
  ctx.fillStyle = '#fcd9b6'; ctx.beginPath(); ctx.arc(px + 16, py + 10, 7, 0, 7); ctx.fill();
  if (isPlayer) { ctx.fillStyle = '#facc15'; ctx.fillRect(px + 9, py + 2, 14, 4); } // gul hjelm
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
  if (dir !== 'up') { ctx.fillStyle = '#111'; ctx.fillRect(px + 13 + d[0] * 3, py + 9, 2, 2); ctx.fillRect(px + 18 + d[0] * 3, py + 9, 2, 2); }
}

// Plassholder-tegning av en Siving-Mon (byttes ut med sprites senere: sett sprite: 'assets/x.png' i SPECIES)
function drawMon(ctx, speciesId, cx, cy, size, flip) {
  const sp = SPECIES[speciesId];
  if (sp.sprite) {
    const img = drawMon.cache[sp.sprite] ||= Object.assign(new Image(), { src: sp.sprite });
    if (img.complete && img.naturalWidth) { ctx.drawImage(img, cx - size, cy - size, size * 2, size * 2); return; }
  }
  const s = size, c = sp.color;
  ctx.save(); ctx.translate(cx, cy); if (flip) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, s * 0.95, s * 0.8, s * 0.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = c; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  switch (sp.shape) {
    case 'fish': ctx.ellipse(0, 0, s * 0.8, s * 0.5, 0, 0, 7); ctx.moveTo(-s * 0.7, 0); ctx.lineTo(-s * 1.1, -s * 0.4); ctx.lineTo(-s * 1.1, s * 0.4); ctx.closePath(); break;
    case 'angler': ctx.ellipse(0, 0, s * 0.8, s * 0.6, 0, 0, 7); ctx.moveTo(s * 0.4, -s * 0.5); ctx.quadraticCurveTo(s * 0.6, -s * 1.1, s * 0.95, -s * 0.8); break;
    case 'eel': for (let i = 0; i <= 10; i++) ctx.lineTo(-s + i * s * 0.2, Math.sin(i) * s * 0.3); ctx.lineWidth = s * 0.3; ctx.strokeStyle = c; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.arc(s, Math.sin(10) * s * 0.3, s * 0.25, 0, 7); break;
    case 'prop': for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * 2.09); ctx.ellipse(0, -s * 0.5, s * 0.25, s * 0.55, 0, 0, 7); ctx.restore(); } break;
    case 'gear': for (let i = 0; i < 16; i++) { const r = i % 2 ? s * 0.65 : s * 0.85, a = i * Math.PI / 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); break;
    case 'horn': ctx.moveTo(-s * 0.8, -s * 0.2); ctx.lineTo(s * 0.4, -s * 0.7); ctx.lineTo(s * 0.4, s * 0.7); ctx.lineTo(-s * 0.8, s * 0.2); ctx.closePath(); break;
    case 'yarn': ctx.arc(0, 0, s * 0.7, 0, 7); break;
    case 'jelly': ctx.arc(0, -s * 0.1, s * 0.65, Math.PI, 0); ctx.lineTo(s * 0.65, s * 0.1); for (let i = 0; i <= 6; i++) ctx.lineTo(s * 0.65 - i * s * 0.217, s * (i % 2 ? 0.9 : 0.1)); ctx.closePath(); break;
    case 'flask': ctx.moveTo(-s * 0.2, -s * 0.9); ctx.lineTo(s * 0.2, -s * 0.9); ctx.lineTo(s * 0.2, -s * 0.3); ctx.lineTo(s * 0.75, s * 0.7); ctx.lineTo(-s * 0.75, s * 0.7); ctx.lineTo(-s * 0.2, -s * 0.3); ctx.closePath(); break;
    case 'drop': ctx.moveTo(0, -s * 0.9); ctx.quadraticCurveTo(s * 0.9, s * 0.3, 0, s * 0.75); ctx.quadraticCurveTo(-s * 0.9, s * 0.3, 0, -s * 0.9); break;
    case 'coil': ctx.rect(-s * 0.6, -s * 0.7, s * 1.2, s * 1.4); break;
    case 'rock': ctx.moveTo(-s * 0.8, s * 0.6); ctx.lineTo(-s * 0.6, -s * 0.4); ctx.lineTo(-s * 0.1, -s * 0.8); ctx.lineTo(s * 0.6, -s * 0.5); ctx.lineTo(s * 0.85, s * 0.6); ctx.closePath(); break;
    case 'ghost': ctx.arc(0, -s * 0.15, s * 0.65, Math.PI, 0); ctx.lineTo(s * 0.65, s * 0.8); for (let i = 1; i <= 4; i++) ctx.lineTo(s * 0.65 - i * s * 0.325, s * (i % 2 ? 0.55 : 0.8)); ctx.closePath(); break;
    case 'block': ctx.rect(-s * 0.75, -s * 0.6, s * 1.5, s * 1.3); break;
    default: ctx.ellipse(0, s * 0.1, s * 0.8, s * 0.65, 0, 0, 7);
  }
  ctx.fill(); ctx.stroke();
  if (sp.shape === 'yarn') { ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(-s * 0.6, i * s * 0.2); ctx.quadraticCurveTo(0, i * s * 0.2 + s * 0.2, s * 0.6, i * s * 0.2); } ctx.stroke(); }
  if (sp.shape === 'coil') { ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(-s * 0.6, i * s * 0.25); ctx.lineTo(s * 0.6, i * s * 0.25 + s * 0.1); } ctx.stroke(); }
  if (sp.shape !== 'prop' && sp.shape !== 'gear') {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.15, s * 0.14, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.15, s * 0.07, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, 0, s * 0.15, 0, 7); ctx.fill();
  }
  ctx.restore();
}
drawMon.cache = {};
