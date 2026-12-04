// Siving-Mon – verden: kart, rendering og bevegelse.
// Kartet bygges med kode så det er lett å endre: alt starter som skog, og byer/ruter "graves ut".

const TILE = 32, MAP_W = 92, MAP_H = 60, VIEW_W = 20, VIEW_H = 15;

// walk = kan gå på, enc = ville monstre kan dukke opp (tabellen avgjøres av sonen)
const TILES = {
  '.': { color: '#d6c79a', walk: true },               // sti
  ':': { color: '#a8a29e', walk: true },               // asfalt (by)
  '_': { color: '#cbd5e1', walk: true },               // Stripa
  ',': { color: '#2f855a', walk: true, enc: true },    // høyt gress / tang
  ';': { color: '#276749', walk: true, enc: true },    // tett gress
  '*': { color: '#1e3a5f', walk: true, enc: true },    // dyprenna (grunt vann med monstre)
  '~': { color: '#2b6cb0', walk: false, enc: true, field: 'seile' },  // sjø (Seile)
  't': { color: '#d6c79a', walk: false, field: 'motorsag' },          // lite tre (Motorsag)
  'R': { color: '#d6c79a', walk: false, field: 'sprenge' },           // steinblokk (Sprenge)
  '=': { color: '#8b5e34', walk: true },               // brygge
  'T': { color: '#14532d', walk: false },              // skog
  'B': { color: '#7c2d12', walk: false },              // bygning
  'D': { color: '#111827', walk: true },               // dør (event)
  'S': { color: '#a16207', walk: false },              // skilt
  'K': { color: '#be185d', walk: false },              // stand på Stripa
  'N': { color: '#a8a29e', walk: false },              // NPC
  'G': { color: '#b91c1c', walk: false },              // bom / vakt (åpnes med nok merker)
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

// En linjeforeningsby: 16 × 12 ruter med DNV-kontor, linjeforeningens prøve (gym) og SiT-kiosk.
function town(x, y, t) {
  fill(x, y, 16, 12, ':');
  building(x + 1, y + 1, 5, 3, 'DNV-kontor', { kind: 'heal', town: t.name });
  building(x + 9, y + 1, 6, 3, t.gymLabel, { kind: 'gym', id: t.gym, town: t.name });
  building(x + 1, y + 7, 4, 3, 'SiT-kiosk', { kind: 'shop', town: t.name });
  sign(x + 7, y + 5, t.sign);
  labels.push({ x: x + 5, y: y + 11, w: 6, text: t.name.toUpperCase() });
}

// Byene i spillrekkefølge. Navnene er det linjeforeningene faktisk heter.
const TOWNS = [
  { name: 'Mannhullet',  type: 'HAV',     gym: 'gym1', gymLabel: 'Havbassenget',   x: 2,  y: 2,  sign: 'TYHOLT – Mannhullet, linjeforeningen for marin teknikk. Her bor manhulittene. Prøve 1: modellforsøk i Havbassenget.' },
  { name: 'HC',          type: 'KJEMI',   gym: 'gym2', gymLabel: 'Laben',          x: 26, y: 2,  sign: 'KJEMIBLOKKENE – Høiskolens Chemikerforening, en av de eldste linjeforeningene. Prøve 2: labeksamen.' },
  { name: 'Smørekoppen', type: 'STAL',    gym: 'gym3', gymLabel: 'Verkstedhallen', x: 50, y: 2,  sign: 'VERKSTEDHALLEN – Akademisk Forening Smørekoppen, maskin. Prøve 3: verkstedkurset.' },
  { name: 'Omega',       type: 'STROM',   gym: 'gym4', gymLabel: 'Høyspentlaben',  x: 74, y: 2,  sign: 'ELEKTRO-BYGGET – Sct. Omega Broderskab, elektro. Prøve 4: høyspenningslaben.' },
  { name: 'Berg',        type: 'BERG',    gym: 'gym5', gymLabel: 'Feltkurset',     x: 74, y: 46, sign: 'BERGBYGGET – Bergstuderendes Forening, for bergmenn. Hytte på Røros. Prøve 5: feltkurset.' },
  { name: 'Aarhønen',    type: 'TRE',     gym: 'gym6', gymLabel: 'Trebyggeriet',   x: 50, y: 46, sign: 'BYGGTORGET – Hennes Majestet Aarhønen, bygg. Hytte i Selbu og Aarhønekroa i kjelleren. Prøve 6: trebyggerverkstedet.' },
  { name: 'Abakus',      type: 'DATA',    gym: 'gym7', gymLabel: 'Hackathon',      x: 26, y: 46, sign: 'REALFAGBYGGET – Abakus, datateknologi. Prøve 7: hackathon.' },
  { name: 'Janus',       type: 'KAPITAL', gym: 'gym8', gymLabel: 'Casekonkurransen', x: 2, y: 46, sign: 'INDØK – Janus linjeforening, for alle janusere. Prøve 8: casekonkurransen.' },
];

function buildWorld() {
  for (let y = 0; y < MAP_H; y++) map.push(Array(MAP_W).fill('T'));
  for (const t of TOWNS) town(t.x, t.y, t);

  // --- Mannhullet (start) med Marinteknisk senter og Dyprenna
  building(11, 8, 6, 3, 'Marinteknisk senter', { kind: 'home', town: 'Mannhullet' });
  fill(2, 14, 16, 8, '~');
  fill(9, 14, 1, 2, '=');
  fill(4, 16, 12, 4, '*'); zone(4, 16, 12, 4, 'dyprenna');
  zone(2, 14, 16, 8, 'havet');                      // dypt vann rundt Dyprenna: krever Seile (etter dyprenna, så zoneAt treffer den først)
  sign(8, 12, 'Brygga til Dyprenna. Gå ut i grunna for å finne ville Siving-Mon.');
  npc(8, 9, 'luren', 'right', '#ea580c');
  npc(10, 12, 'pinnar', 'up', '#c026d3');
  npc(17, 7, 'mit', 'left', '#dc2626');
  npc(9, 4, 'sekstant', 'down', '#0284c7');
  npc(16, 12, 'dapt', 'left', '#1d4ed8');

  // --- Rute 1 → HC (Mannhullet-folk og Ægir)
  fill(18, 6, 8, 4, '.'); fill(19, 6, 6, 4, ','); zone(18, 6, 8, 4, 'rute1');
  npc(20, 6, 'lauget', 'down', '#b45309');
  npc(22, 9, 'mgk', 'up', '#15803d');
  npc(24, 6, 'aegir1', 'down', '#0e7490');
  npc(20, 9, 'aegir2', 'up', '#155e75');
  gate(25, 6, 1, 4, 1, 'Vakt: «Chemikerne slipper bare inn folk med Bølgemerket fra Mannhullet.»');

  // --- HC
  npc(34, 8, 'chem1', 'left', '#4d7c0f');
  npc(38, 10, 'chem2', 'up', '#f5f5f4');
  npc(30, 12, 'chem3', 'right', '#84cc16');
  npc(40, 7, 'pyro', 'left', '#65a30d');

  // --- Rute 2 → Smørekoppen
  fill(42, 6, 8, 4, '.'); fill(43, 6, 6, 4, ','); zone(42, 6, 8, 4, 'rute2');
  npc(45, 6, 'medisin', 'down', '#e11d48');
  gate(49, 6, 1, 4, 2, 'Vakt: «Verkstedhallen er bare for folk med Erlenmeyermerket.»');

  // --- Smørekoppen
  npc(58, 8, 'smor1', 'left', '#475569');
  npc(62, 11, 'smor2', 'up', '#334155');
  npc(54, 12, 'smor3', 'right', '#64748b');

  // --- Rute 3 → Omega
  fill(66, 6, 8, 4, '.'); fill(67, 6, 6, 4, ','); zone(66, 6, 8, 4, 'rute3');
  npc(69, 9, 'omega1', 'up', '#ca8a04');
  gate(73, 6, 1, 4, 3, 'Vakt: «Høyspent! Bare adgang med Tannhjulmerket.»');

  // --- Omega
  npc(82, 8, 'omega2', 'left', '#eab308');
  npc(86, 11, 'omega3', 'up', '#a16207');

  // --- Rute 4 (lang, sørover) → Berg
  fill(79, 14, 4, 32, '.'); fill(79, 16, 4, 27, ';'); zone(79, 14, 4, 32, 'rute4');
  fill(79, 15, 4, 1, 't');                          // småtrær: krever Motorsag
  sign(78, 14, 'Rute 4 sørover mot Berg. Småtrærne må kappes med Motorsag.');
  npc(79, 20, 'r4a', 'right', '#92400e');
  npc(82, 28, 'r4b', 'left', '#c2410c');
  npc(79, 36, 'r4c', 'right', '#6366f1');
  gate(79, 45, 4, 1, 4, 'Vakt: «Bergmennene vil se Lynmerket før du får komme ned i gruva.»');

  // --- Berg
  npc(82, 52, 'berg1', 'left', '#78350f');
  npc(86, 55, 'berg2', 'up', '#57534e');

  // --- Rute 5 (vestover) → Aarhønen
  fill(66, 50, 8, 4, '.'); fill(67, 50, 6, 4, ','); zone(66, 50, 8, 4, 'rute5');
  npc(70, 51, 'aar1', 'right', '#16a34a');
  gate(66, 50, 1, 4, 5, 'Vakt: «Byggeplass! Bare adgang med Geologhammermerket.»');

  // --- Aarhønen
  npc(58, 52, 'aar2', 'right', '#14532d');
  npc(62, 55, 'aar3', 'up', '#facc15');

  // --- Rute 6 → Abakus
  fill(42, 50, 8, 4, '.'); fill(43, 50, 6, 4, ','); zone(42, 50, 8, 4, 'rute6');
  fill(48, 50, 1, 4, 'R');                          // steinblokker: krever Sprenge
  npc(46, 53, 'abakus1', 'up', '#0284c7');
  gate(42, 50, 1, 4, 6, 'Vakt: «Abakus slipper bare inn folk med Limtremerket.»');

  // --- Abakus
  npc(34, 52, 'abakus2', 'left', '#ef4444');
  npc(38, 55, 'abakus3', 'up', '#0ea5e9');

  // --- Rute 7 → Janus
  fill(18, 50, 8, 4, '.'); fill(19, 50, 6, 4, ','); zone(18, 50, 8, 4, 'rute7');
  fill(23, 47, 2, 10, '~');                         // elva: krever Seile
  npc(20, 50, 'janus1', 'down', '#1e293b');
  gate(18, 50, 1, 4, 7, 'Vakt: «Janus tar bare imot folk med Kompilertmerket.»');

  // --- Janus
  npc(10, 52, 'janus2', 'right', '#0f766e');
  npc(14, 55, 'janus3', 'up', '#1e3a8a');

  // --- Dragvoll (Mørk) – nord for Janus, på vei til Stripa
  fill(2, 24, 16, 20, 'x');
  fill(3, 25, 6, 5, 'm'); fill(10, 30, 7, 5, 'm'); fill(3, 36, 8, 5, 'm');
  zone(2, 24, 16, 20, 'dragvoll');
  fill(8, 44, 2, 2, 'x');
  sign(11, 42, 'DRAGVOLL. Det er mørkt her. Veldig mørkt. Ingen DNV-kontor i sikte.');
  labels.push({ x: 6, y: 24, w: 6, text: 'DRAGVOLL' });
  npc(12, 26, 'dragv1', 'left', '#7e22ce');
  npc(5, 32, 'dragv2', 'right', '#581c87');
  npc(14, 38, 'dragv3', 'up', '#3b0764');
  npc(8, 41, 'dragv4', 'right', '#4c0519');

  // --- Stripa: rett strekning til Gløshaugen med stands og trenere på begge sider
  fill(18, 29, 5, 4, 'x');
  gate(22, 29, 1, 4, 8, 'Vakt: «Stripa er bare for studenter med alle åtte merkene.»');
  fill(23, 29, 33, 4, '_');
  const stands = ['TEKNA', 'Samfundet', 'UKA', 'ISFiT', 'NTNUI', 'Revolve', 'Orbit', 'Dusken', 'Kantina'];
  const standTrainers = ['s_tekna', 's_samf', 's_uka', 's_isfit', 's_ntnui', 's_revolve', 's_orbit', 's_dusken', 's_kantine'];
  stands.forEach((text, i) => {
    const x = 24 + i * 3 + (i > 4 ? 1 : 0), top = i % 2 === 0;
    fill(x, top ? 28 : 33, 3, 1, 'K');
    labels.push({ x, y: top ? 28 : 33, w: 3, text });
    npc(x + 1, top ? 29 : 32, standTrainers[i], top ? 'down' : 'up', '#be185d');
  });
  labels.push({ x: 33, y: 30, w: 6, text: 'STRIPA' });

  // --- Gløshaugen (ligaen): Hovedbygningen med Rektor
  fill(56, 18, 20, 23, ':');
  building(59, 19, 14, 5, 'HOVEDBYGNINGEN', { kind: 'league' });
  building(57, 34, 5, 3, 'DNV-kontor', { kind: 'heal', town: 'Gløshaugen' });
  building(70, 34, 4, 3, 'SiT-kiosk', { kind: 'shop', town: 'Gløshaugen' });
  fill(60, 38, 12, 2, ';'); zone(60, 38, 12, 2, 'hovedplenen');
  sign(64, 26, 'GLØSHAUGEN – Hovedbygningen. Fire runder uten pause, og Rektor venter i Festsalen.');
  labels.push({ x: 61, y: 40, w: 8, text: 'GLØSHAUGEN' });
}

const SPAWN = { x: 14, y: 11 }; // rett utenfor Marinteknisk senter

// Feltstatus settes av spillet: ryddede hindre (fra lagringen) og hvilke feltangrep spilleren kan bruke nå.
let CLEARED = new Set(), ABILITIES = new Set();
function setFieldState(cleared, abilities) { CLEARED = cleared; ABILITIES = abilities; }

function tileAt(x, y) { return CLEARED.has(x + ',' + y) ? '.' : (map[y] && map[y][x]) || 'T'; }
function walkable(x, y, badges = 0) {
  const ch = tileAt(x, y);
  if (ch === 'G') return badges >= gates[x + ',' + y].need;
  if (ch === '~') return ABILITIES.has('seile');
  return TILES[ch].walk;
}
// Trener som ser spilleren (står vendt mot spilleren, inntil 4 ruter, fri sikt). beaten = liste med slåtte.
function spottedBy(px, py, beaten, badges) {
  const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  for (const [key, n] of Object.entries(npcs)) {
    if (beaten.includes(n.trainer)) continue;
    const [nx, ny] = key.split(',').map(Number), [dx, dy] = D[n.dir];
    for (let d = 1; d <= 4; d++) {
      const x = nx + dx * d, y = ny + dy * d;
      if (x === px && y === py) return { key, npc: n };
      if (!walkable(x, y, badges)) break;
    }
  }
  return null;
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
    } else if (ch === 't') {
      ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(px + 16, py + 14, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#78350f'; ctx.fillRect(px + 14, py + 20, 4, 8);
    } else if (ch === 'R') {
      ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.ellipse(px + 16, py + 18, 13, 11, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#44403c'; ctx.stroke();
    } else if (ch === 'K') {
      ctx.fillStyle = '#fbcfe8'; ctx.fillRect(px + 2, py + 18, TILE - 4, 10);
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
  const ppx = (player.x - camX) * TILE, ppy = (player.y - camY) * TILE;
  if (tileAt(player.x, player.y) === '~') { ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.ellipse(ppx + 16, ppy + 26, 15, 6, 0, 0, 7); ctx.fill(); } // båt
  drawPerson(ctx, ppx, ppy, '#0f766e', player.dir, true);
  // Mørket på Dragvoll uten Lys
  const z = zoneAt(player.x, player.y);
  if (z && z.table === 'dragvoll' && !ABILITIES.has('lys')) {
    const g = ctx.createRadialGradient(ppx + 16, ppy + 16, 30, ppx + 16, ppy + 16, 110);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.97)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W * TILE, VIEW_H * TILE);
  }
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
    case 'tree': ctx.moveTo(0, -s * 0.95); ctx.lineTo(s * 0.7, s * 0.4); ctx.lineTo(s * 0.15, s * 0.4); ctx.lineTo(s * 0.15, s * 0.85); ctx.lineTo(-s * 0.15, s * 0.85); ctx.lineTo(-s * 0.15, s * 0.4); ctx.lineTo(-s * 0.7, s * 0.4); ctx.closePath(); break;
    case 'mush': ctx.arc(0, -s * 0.1, s * 0.75, Math.PI, 0); ctx.lineTo(s * 0.25, -s * 0.1); ctx.lineTo(s * 0.25, s * 0.8); ctx.lineTo(-s * 0.25, s * 0.8); ctx.lineTo(-s * 0.25, -s * 0.1); ctx.closePath(); break;
    case 'bug': ctx.ellipse(0, 0, s * 0.55, s * 0.75, 0, 0, 7); for (let i = -1; i <= 1; i++) { ctx.moveTo(-s * 0.5, i * s * 0.35); ctx.lineTo(-s * 0.9, i * s * 0.45); ctx.moveTo(s * 0.5, i * s * 0.35); ctx.lineTo(s * 0.9, i * s * 0.45); } break;
    case 'crab': ctx.ellipse(0, s * 0.1, s * 0.75, s * 0.45, 0, 0, 7); ctx.moveTo(s * 0.95, -s * 0.5); ctx.arc(s * 0.75, -s * 0.5, s * 0.2, 0, 7); ctx.moveTo(-s * 0.55, -s * 0.5); ctx.arc(-s * 0.75, -s * 0.5, s * 0.2, 0, 7); break;
    case 'bird': ctx.ellipse(0, s * 0.1, s * 0.6, s * 0.45, 0, 0, 7); ctx.moveTo(s * 0.5, -s * 0.2); ctx.lineTo(s * 1.0, -s * 0.05); ctx.lineTo(s * 0.5, s * 0.05); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(-s * 0.9, -s * 0.5); ctx.lineTo(-s * 0.5, s * 0.2); break;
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
