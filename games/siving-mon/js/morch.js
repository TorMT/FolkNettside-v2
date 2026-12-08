// Professor Mørchs hus (Tyholt): fasaden i byen, atriet inne og den store spiraltrappen.
// - Fasaden (tre etasjer i tre og glass, med trappen synlig bak glasset) lages som de andre generte fasadene (genFacade).
// - Innvendig tegner MORCH_TILE gulv, glassvegger, bokhyller, lesebord osv. for kartene «mts» og «mts_top».
// - Trappen tegnes oppå i 2,5D (morchStairTop / morchStairWell). Går du inn i den, spiller morchClimb en 3D-scene der
//   kameraet sirkler rundt trappen mens du klatrer mot lyset, omtrent som oppgangen til ligaen i Pokémon Black/White.
const MORCH_MAPS = new Set(['mts', 'mts_top']);
const MORCH_STAIR = { x: 9, y: 4, w: 7, h: 7 };     // fotavtrykket til trappen / lysgården i begge etasjene

// ---------- Fasaden i byen ----------
if (typeof FACADES !== 'undefined') FACADES.unshift(['Professor Mørchs hus', 'buildings/morch_hus.png']);
if (typeof genFacade === 'function') {
  const _genFacade = genFacade;
  genFacade = function (src, w, h, accent, variant) {
    if (src !== 'buildings/morch_hus.png') return _genFacade(src, w, h, accent, variant);
    const key = `morch|${w}|${h}`;
    if (FACADE_CACHE[key]) return FACADE_CACHE[key];
    const roofH = 54, W = w * 16, H = h * 16 + roofH;
    const cv = document.createElement('canvas'); cv.width = W + 2; cv.height = H + 2;
    const c = cv.getContext('2d'), R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x + 1, y + 1, ww, hh); };
    const floors = 3, gH = 20, fH = Math.floor((H - gH - 6) / (floors - 1));
    const atX = Math.floor(W / 2) - 22, atW = 44;                 // glassatriet midt på, der trappen synes
    // skygge og grunnflate
    R(2, H - 2, W - 2, 2, 'rgba(0,0,0,.25)');
    // øvre etasjer: tre-lameller foran mørke vinduer, lyse dekkekanter
    for (let f = 0; f < floors - 1; f++) {
      const y0 = 6 + f * fH;
      R(0, y0, W, fH, '#2b3441');                                   // vindusbånd bak lamellene
      for (let x = 0; x < W; x += 6) if (x + 4 < atX || x > atX + atW) {
        const wood = (x / 6 + f) % 3 === 0 ? '#b07a45' : (x / 6 + f) % 3 === 1 ? '#a06a38' : '#c08a52';
        R(x, y0 + 1, 3, fH - 3, wood); R(x, y0 + 1, 1, fH - 3, 'rgba(255,240,200,.35)');
        if ((x / 6 + f) % 5 === 2) R(x + 3, y0 + 3, 2, fH - 7, 'rgba(250,220,140,.55)');   // lys i et kontor
      }
      R(0, y0 + fH - 2, W, 2, '#d6d3d1'); R(0, y0 + fH - 2, W, 1, '#f5f5f4');               // dekkekant
    }
    // glassatriet med spiraltrappen bak
    const top = 6, bot = H - gH;
    const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#9ed4f0'); g.addColorStop(1, '#3d6e8c');
    c.fillStyle = g; c.fillRect(atX + 1, top + 1, atW, bot - top);
    for (let k = 0; k < 64; k++) {                                   // trappen: et skrått bånd som snor seg oppover
      const tt = k / 64, yy = bot - 4 - tt * (bot - top - 8), side = Math.sin(tt * Math.PI * 7);
      const xx = atX + atW / 2 + side * (atW / 2 - 7), front = Math.cos(tt * Math.PI * 7) > 0;
      R(Math.round(xx - 5), Math.round(yy), 10, 2, front ? '#d4a373' : '#8d6748'); if (front) R(Math.round(xx - 5), Math.round(yy) + 2, 10, 1, '#5b4636');
    }
    R(atX + atW / 2 - 1, top, 3, bot - top, 'rgba(240,240,240,.8)');   // sentersøylen
    for (let y = top; y < bot; y += fH) R(atX, y, atW, 1, 'rgba(255,255,255,.55)');
    for (let x = atX; x <= atX + atW; x += 11) R(x, top, 1, bot - top, 'rgba(30,41,59,.7)');
    R(atX + 2, top + 2, 6, bot - top - 6, 'rgba(255,255,255,.18)');    // refleks
    // tak: sedum og solceller, skilt
    R(0, 0, W, 6, '#e7e5e4'); R(0, 0, W, 2, '#78a35a');
    for (let x = 6; x < W - 10; x += 12) { R(x, -3, 9, 3, '#1e3a5f'); R(x + 1, -3, 7, 1, '#4b6b8f'); }
    R(atX + 4, top + 3, atW - 8, 5, '#0f172a'); for (let x = atX + 6; x < atX + atW - 6; x += 3) R(x, top + 5, 2, 1, '#e2e8f0');   // «MØRCHS HUS»
    // første etasje: glassfront, inngang med baldakin
    const y1 = H - gH;
    R(0, y1, W, gH, '#3b5568'); for (let x = 0; x < W; x += 8) { R(x, y1, 1, gH, '#cbd5e1'); R(x + 2, y1 + 2, 2, gH - 5, 'rgba(255,255,255,.22)'); }
    for (let x = 4; x < W; x += 16) R(x, y1 + 4, 5, gH - 8, 'rgba(253,230,138,.45)');                  // varmt lys inne
    const door = Math.floor(w / 2) * 16;
    R(door - 4, y1 - 3, 24, 3, '#e7e5e4'); R(door - 4, y1, 24, 1, '#78716c');                          // baldakin
    R(door + 2, y1 + 4, 12, gH - 4, '#1f2937'); R(door + 3, y1 + 5, 4, gH - 6, '#7dd3fc'); R(door + 9, y1 + 5, 4, gH - 6, '#7dd3fc');
    R(0, H - 1, W, 1, '#9ca3af');
    // kontur
    c.strokeStyle = 'rgba(15,23,42,.65)'; c.lineWidth = 1; c.strokeRect(1.5, 1.5, W - 1, H - 1);
    return (FACADE_CACHE[key] = cv);
  };
}

// ---------- Innendørs ----------
const MP = { floor: '#c9a27a', floorB: '#bf9670', seam: '#a98260', concrete: '#d6d3d1', wall: '#e7e5e4', wallTop: '#a8a29e',
  glass: '#9fd0ea', mullion: '#475569', oak: '#b07a45', oakD: '#7c5530', book: ['#b91c1c', '#1d4ed8', '#ca8a04', '#15803d', '#7c3aed', '#0f766e'] };
function morchFloor(ctx, px, py, mx, my) {
  ctx.fillStyle = (mx + my) % 2 ? MP.floor : MP.floorB; ctx.fillRect(px, py, TILE, TILE);
  ctx.fillStyle = MP.seam; for (let k = 0; k < 4; k++) ctx.fillRect(px, py + k * 8 + ((mx % 2) * 4), TILE, 1);   // eikeparkett i stav
  ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(px + (mx * 7 % 20), py + 2 + (my * 5 % 20), 8, 2);
}
function morchTile(ctx, ch, px, py, mx, my, t) {
  const m = DRAW_MAP, top = m.id === 'mts_top';
  switch (ch) {
    case '#': {
      ctx.fillStyle = MP.wall; ctx.fillRect(px, py, TILE, TILE); ctx.fillStyle = MP.wallTop; ctx.fillRect(px, py + TILE - 5, TILE, 5);
      ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(px, py, TILE, 2); return true;
    }
    case 'A': {   // glassfasade: himmel, fjorden (nord) eller Tyholt-plassen (sør), med sprosser
      const north = my <= 1, h = typeof osloNow === 'function' ? osloNow().hour : 12, night = h >= 21 || h < 6;
      const g = ctx.createLinearGradient(0, py, 0, py + TILE);
      g.addColorStop(0, night ? '#0b1026' : '#93c5fd'); g.addColorStop(1, north ? (night ? '#1e293b' : '#2563eb') : (night ? '#1f2937' : '#94a3b8'));
      ctx.fillStyle = g; ctx.fillRect(px, py, TILE, TILE);
      if (north && top) { ctx.fillStyle = night ? '#334155' : '#64748b'; ctx.fillRect(px, py + 20, TILE, 6); if (mx === 17) { ctx.fillStyle = night ? '#cbd5e1' : '#f1f5f9'; ctx.fillRect(px + 15, py + 5, 3, 16); ctx.beginPath(); ctx.ellipse(px + 16.5, py + 9, 5, 3, 0, 0, 7); ctx.fill(); ctx.fillRect(px + 16, py + 1, 1, 4); if (night) { ctx.fillStyle = '#ef4444'; ctx.fillRect(px + 16, py + 1, 1, 1); } } }   // Tyholttårnet i det fjerne
      if (north && !top) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px + (t * 6 + mx * 13) % 32, py + 24, 6, 1); }   // bølger på fjorden
      ctx.fillStyle = MP.mullion; ctx.fillRect(px, py, 2, TILE); ctx.fillRect(px, py + TILE - 3, TILE, 3); ctx.fillRect(px, py, TILE, 2);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(px + 4, py + 4, 3, TILE - 10);
      return true;
    }
    case 'L': {   // bokhylle i eik
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = MP.oakD; ctx.fillRect(px + 1, py - 10, TILE - 2, TILE + 8); ctx.fillStyle = MP.oak; ctx.fillRect(px + 3, py - 8, TILE - 6, TILE + 4);
      for (let row = 0; row < 3; row++) { const y = py - 7 + row * 12;
        for (let k = 0; k < 6; k++) { ctx.fillStyle = MP.book[(mx * 3 + my + row * 2 + k) % 6]; ctx.fillRect(px + 4 + k * 4, y + ((k + row) % 3 === 0 ? 2 : 0), 3, 10 - ((k + row) % 3 === 0 ? 2 : 0)); }
        ctx.fillStyle = MP.oakD; ctx.fillRect(px + 3, y + 10, TILE - 6, 2); }
      return true;
    }
    case 'J': {   // lesebord med lampe og bøker
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(px + 2, py + 22, TILE - 2, 6);
      ctx.fillStyle = '#e7e5e4'; ctx.fillRect(px, py + 8, TILE, 16); ctx.fillStyle = '#d6d3d1'; ctx.fillRect(px, py + 22, TILE, 3);
      if ((mx + my) % 3 === 0) { ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 8, py + 10, 14, 9); ctx.fillStyle = '#38bdf8'; ctx.fillRect(px + 9, py + 11, 12, 6); }   // laptop
      else if ((mx + my) % 3 === 1) { ctx.fillStyle = '#b91c1c'; ctx.fillRect(px + 6, py + 12, 10, 7); ctx.fillStyle = '#f8fafc'; ctx.fillRect(px + 7, py + 13, 8, 1); }
      else { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(px + 16, py + 12, 4, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(253,224,71,.18)'; ctx.beginPath(); ctx.arc(px + 16, py + 14, 13, 0, 7); ctx.fill(); }
      return true;
    }
    case 'N': {   // sofa
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = '#0f766e'; ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4); ctx.fillStyle = '#14b8a6'; ctx.fillRect(px + 8, py + 4, TILE - 12, TILE - 8);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(px + 9, py + 5, 4, TILE - 12); return true;
    }
    case 'P': {   // stor plante i potte
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = '#57534e'; ctx.fillRect(px + 9, py + 18, 14, 12); ctx.fillStyle = '#78716c'; ctx.fillRect(px + 9, py + 18, 14, 3);
      const sw = typeof windAt === 'function' ? 0 : 0;
      ctx.fillStyle = '#15803d'; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42 + Math.sin(t * 1.3 + k) * 0.05 + sw;
        ctx.beginPath(); ctx.ellipse(px + 16 + Math.cos(a) * 9, py + 12 + Math.sin(a) * 10, 7, 3, a, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(px + 16, py + 6, 4, 6, 0, 0, 7); ctx.fill(); return true;
    }
    case 'Q': {   // resepsjon / servicesenter
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = '#f5f5f4'; ctx.fillRect(px, py + 4, TILE, 22); ctx.fillStyle = MP.oak; ctx.fillRect(px, py + 12, TILE, 16);
      for (let x = 2; x < TILE; x += 5) { ctx.fillStyle = MP.oakD; ctx.fillRect(px + x, py + 13, 1, 14); }
      if (mx % 2) { ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 10, py - 2, 12, 9); ctx.fillStyle = '#7dd3fc'; ctx.fillRect(px + 11, py - 1, 10, 6); }
      return true;
    }
    case 'W': {   // benk i eik
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(px + 1, py + 22, TILE - 1, 4); ctx.fillStyle = MP.oak; ctx.fillRect(px, py + 12, TILE, 10);
      for (let x = 0; x < TILE; x += 8) { ctx.fillStyle = MP.oakD; ctx.fillRect(px + x, py + 12, 1, 10); } return true;
    }
    case 'F': {   // monter med modellskip (slepetanken på Tyholt)
      morchFloor(ctx, px, py, mx, my);
      ctx.fillStyle = '#334155'; ctx.fillRect(px + 2, py + 20, TILE - 4, 10);
      ctx.fillStyle = 'rgba(186,230,253,.35)'; ctx.fillRect(px + 2, py - 6, TILE - 4, 26); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.strokeRect(px + 2.5, py - 5.5, TILE - 5, 25);
      ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(px + 5, py + 10); ctx.lineTo(px + 27, py + 10); ctx.lineTo(px + 23, py + 16); ctx.lineTo(px + 8, py + 16); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(px + 9, py + 4, 9, 6); ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 15, py + 1, 2, 4); return true;
    }
    case 'I': {   // glassrekkverk rundt lysgården
      morchFloor(ctx, px, py, mx, my);
      const S = MORCH_STAIR, inX = mx >= S.x && mx < S.x + S.w, inY = my >= S.y && my < S.y + S.h;
      ctx.fillStyle = 'rgba(186,230,253,.45)'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
      if (!inX) { const x = mx < S.x ? px + TILE - 6 : px + 2; ctx.fillRect(x, py, 4, TILE); ctx.beginPath(); ctx.moveTo(x + 2, py); ctx.lineTo(x + 2, py + TILE); ctx.stroke(); }
      else { const y = my < S.y ? py + TILE - 6 : py + 2; ctx.fillRect(px, y, TILE, 4); ctx.beginPath(); ctx.moveTo(px, y + 2); ctx.lineTo(px + TILE, y + 2); ctx.stroke(); }
      void inY; return true;
    }
    case 'Z': morchFloor(ctx, px, py, mx, my); return true;   // gulvet under trappen (trappen tegnes oppå)
    case 'V': return true;    // lysgården tegnes samlet av morchStairWell
    case 'f': case 'D': {
      morchFloor(ctx, px, py, mx, my);
      if (ch === 'D') { ctx.fillStyle = '#334155'; ctx.fillRect(px, py + TILE - 6, TILE, 6); ctx.fillStyle = '#94a3b8'; ctx.fillRect(px + 2, py + TILE - 5, TILE - 4, 2); }
      return true;
    }
  }
  return false;
}
if (typeof drawTile === 'function') {
  const _drawTile = drawTile;
  drawTile = function (ctx, ch, px, py, mx, my, t, ground) {
    if (DRAW_MAP && MORCH_MAPS.has(DRAW_MAP.id) && morchTile(ctx, ch, px, py, mx, my, t)) return;
    return _drawTile(ctx, ch, px, py, mx, my, t, ground);
  };
}

// ---------- Spiraltrappen sett ovenfra (2,5D) ----------
const STAIR = { turns: 1.6, steps: 30, rIn: 0.13, rOut: 0.47 };
function stairStep(i) { const a = Math.PI / 2 - i * (Math.PI * 2 * STAIR.turns / STAIR.steps); return { a0: a, a1: a - Math.PI * 2 * STAIR.turns / STAIR.steps * 0.74 }; }   // 0,74: åpne opptrinn, du ser gjennom mellom trinnene
// Første etasje: trappen reiser seg mot taket. Trinnene forskyves oppover etter høyden, så spiralen ser ut til å stige.
function morchStairTop(ctx, cx, cy, size, t) {
  const R = size * STAIR.rOut, r = size * STAIR.rIn, rise = size * 0.36, sq = 0.62;
  ctx.save();
  // lys fra takvinduet
  const lg = ctx.createRadialGradient(cx, cy - rise * .6, 10, cx, cy - rise * .4, R * 1.5);
  lg.addColorStop(0, 'rgba(255,250,230,.55)'); lg.addColorStop(1, 'rgba(255,250,230,0)'); ctx.fillStyle = lg; ctx.fillRect(cx - R * 1.6, cy - R * 1.8, R * 3.2, R * 3.2);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(cx, cy + 8, R * 1.05, R * sq * 1.05, 0, 0, 7); ctx.fill();
  const pts = (a, rad, h) => [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * sq - h];
  const step = (i, pass) => {
    const { a0, a1 } = stairStep(i), h = rise * i / STAIR.steps, back = Math.sin((a0 + a1) / 2) < 0;
    if (back !== (pass === 0)) return;
    const lit = 0.55 + 0.45 * i / STAIR.steps;
    // fasade/tykkelse under trinnet
    ctx.fillStyle = `rgb(${Math.round(96 * lit)},${Math.round(68 * lit)},${Math.round(44 * lit)})`;
    ctx.beginPath(); let p = pts(a0, R, h); ctx.moveTo(...p); p = pts(a1, R, h); ctx.lineTo(...p); p = pts(a1, R, h - 7); ctx.lineTo(...p); p = pts(a0, R, h - 7); ctx.lineTo(...p); ctx.fill();
    // trinnet (eik)
    ctx.fillStyle = `rgb(${Math.round((back ? 170 : 205) * lit)},${Math.round((back ? 125 : 158) * lit)},${Math.round((back ? 82 : 108) * lit)})`;
    ctx.beginPath(); p = pts(a0, r, h); ctx.moveTo(...p); p = pts(a0, R, h); ctx.lineTo(...p); p = pts(a1, R, h); ctx.lineTo(...p); p = pts(a1, r, h); ctx.lineTo(...p); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,.35)'; ctx.beginPath(); p = pts(a0, r, h); ctx.moveTo(...p); p = pts(a0, R, h); ctx.lineTo(...p); p = pts(a0 - 0.03, R, h); ctx.lineTo(...p); p = pts(a0 - 0.03, r, h); ctx.lineTo(...p); ctx.fill();
    // glassrekkverk på yttersiden
    ctx.fillStyle = 'rgba(186,230,253,.28)'; ctx.beginPath(); p = pts(a0, R, h); ctx.moveTo(...p); p = pts(a1, R, h); ctx.lineTo(...p); p = pts(a1, R, h + 16); ctx.lineTo(...p); p = pts(a0, R, h + 16); ctx.lineTo(...p); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.beginPath(); p = pts(a0, R, h + 16); ctx.moveTo(...p); p = pts(a1, R, h + 16); ctx.lineTo(...p); ctx.stroke();
    };
  for (let i = 0; i < STAIR.steps; i++) step(i, 0);      // bakre halvdel, så søylen, så den fremre
  // sentersøylen
  const cg = ctx.createLinearGradient(cx - r, 0, cx + r, 0); cg.addColorStop(0, '#d6d3d1'); cg.addColorStop(.4, '#fafaf9'); cg.addColorStop(1, '#a8a29e');
  ctx.fillStyle = cg; ctx.fillRect(cx - r * .55, cy - rise - size * .5, r * 1.1, rise + size * .5);
  const fade = ctx.createLinearGradient(0, cy - rise - size * .5, 0, cy - rise - size * .15); fade.addColorStop(0, 'rgba(201,162,122,1)'); fade.addColorStop(1, 'rgba(201,162,122,0)');   // søylen forsvinner opp mot taket
  ctx.fillStyle = fade; ctx.fillRect(cx - r * .6, cy - rise - size * .5, r * 1.2, size * .36);
  for (let i = 0; i < STAIR.steps; i++) step(i, 1);
  // svevende støv i lyset
  ctx.fillStyle = 'rgba(255,250,220,.7)';
  for (let k = 0; k < 10; k++) { const ph = k * 1.7; ctx.fillRect(cx + Math.sin(t * .3 + ph) * R * .8, cy - rise * .5 + Math.cos(t * .23 + ph * 2) * R * .6, 2, 2); }
  ctx.restore();
}
// Øverste etasje: du ser ned i lysgården. Trinnene lenger ned blir mindre og mørkere.
function morchStairWell(ctx, x, y, w, h, t) {
  const cx = x + w / 2, cy = y + h / 2, size = Math.min(w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * .7); g.addColorStop(0, '#0b0f17'); g.addColorStop(1, '#3f3a36');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let f = 3; f >= 1; f--) {   // dekkekantene til etasjene under
    const k = 1 / (1 + f * .55); ctx.strokeStyle = `rgba(214,211,209,${.6 * k})`; ctx.lineWidth = 3 * k;
    ctx.strokeRect(cx - w / 2 * k, cy - h / 2 * k, w * k, h * k);
  }
  const N = 48;
  for (let i = 0; i < N; i++) {                                   // nederst først
    const depth = (N - i) / 16, k = 1 / (1 + depth * .55), a = -Math.PI / 2 - i * Math.PI * 2 / 16, da = Math.PI * 2 / 16 * 0.72;   // åpne opptrinn: svingene under synes gjennom
    const R = size * .46 * k, r = size * .17 * k, lit = .12 + .88 * Math.pow(k, 3.2), alt = i % 2 ? 1 : .9;
    ctx.fillStyle = `rgb(${Math.round(205 * lit * alt)},${Math.round(155 * lit * alt)},${Math.round(105 * lit * alt)})`;
    ctx.beginPath(); ctx.arc(cx, cy, R, a - da, a); ctx.arc(cx, cy, r, a, a - da, true); ctx.fill();
    ctx.strokeStyle = `rgba(40,26,16,${.7 * lit})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke();   // forkant på trinnet
    ctx.strokeStyle = `rgba(186,230,253,${.5 * lit})`; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(cx, cy, R, a - da, a); ctx.stroke();
  }
  // åpen kjerne: et mørkt øye rundt en slank søyle som går helt ned
  const eye = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * .17); eye.addColorStop(0, 'rgba(0,0,0,0)'); eye.addColorStop(1, 'rgba(0,0,0,.35)');
  ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(cx, cy, size * .17, 0, 7); ctx.fill();
  ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.arc(cx, cy, size * .045, 0, 7); ctx.fill();
  ctx.fillStyle = '#a8a29e'; ctx.beginPath(); ctx.arc(cx + size * .01, cy + size * .01, size * .03, 0, 7); ctx.fill();
  // lys fra takvinduet over
  const lg = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * .8); lg.addColorStop(0, 'rgba(255,250,230,.18)'); lg.addColorStop(1, 'rgba(255,250,230,0)');
  ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
  void t; ctx.restore();
}
// Trappen tegnes oppå verden i begge etasjene (fotavtrykket er massivt, så spilleren står aldri under den)
if (typeof drawWorld === 'function') {
  const _drawWorld = drawWorld;
  drawWorld = function (ctx, m, player) {
    _drawWorld(ctx, m, player);
    if (!m || !MORCH_MAPS.has(m.id)) return;
    const W = VIEW_W * TILE, H = VIEW_H * TILE;
    const fx = player.x + (player.ox || 0) / TILE, fy = player.y + (player.oy || 0) / TILE;
    const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
    const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
    const S = MORCH_STAIR, x = (S.x - camX) * TILE, y = (S.y - camY) * TILE, w = S.w * TILE, h = S.h * TILE, t = performance.now() / 1000;
    if (m.id === 'mts') morchStairTop(ctx, x + w / 2, y + h * .62, w, t);
    else morchStairWell(ctx, x, y, w, h, t);
    morchStairMark(ctx, (12 - camX) * TILE, (10 - camY) * TILE, m.id === 'mts', t);
    // sollys gjennom glassfasaden i nord: skrå, myke lysflekker på gulvet
    const hr = typeof osloNow === 'function' ? osloNow().hour : 12, day = hr >= 8 && hr < 20;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = day ? .07 : 0;
    for (let k = 0; k < 6; k++) { const bx = (2 + k * 4 - camX) * TILE, by = (2 - camY) * TILE;
      ctx.fillStyle = '#fff7d6'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + TILE * 1.4, by); ctx.lineTo(bx + TILE * 3.2, by + TILE * 6); ctx.lineTo(bx + TILE * 1.8, by + TILE * 6); ctx.fill(); }
    ctx.restore();
    if (!day) {   // kveld: varme lyskjegler fra taklampene
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [lx, ly] of [[4, 3], [20, 3], [4, 12], [20, 12], [12, 13]]) { const X = (lx - camX) * TILE, Y = (ly - camY) * TILE;
        const g = ctx.createRadialGradient(X, Y, 0, X, Y, TILE * 3.2); g.addColorStop(0, 'rgba(255,214,150,.16)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(X - TILE * 3.2, Y - TILE * 3.2, TILE * 6.4, TILE * 6.4); }
      ctx.restore();
    }
    void W; void H;
  };
}

// Tydelig inngang til trappen: lysende første trinn, pulserende piler og et lite skilt
function morchStairMark(ctx, px, py, up, t) {
  const pulse = .5 + .5 * Math.sin(t * 3.2);
  ctx.save();
  ctx.fillStyle = `rgba(253,224,71,${.18 + .22 * pulse})`; ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
  ctx.strokeStyle = `rgba(253,224,71,${.6 + .4 * pulse})`; ctx.lineWidth = 2; ctx.strokeRect(px + 2.5, py + 2.5, TILE - 5, TILE - 5);
  ctx.fillStyle = '#fde047';
  for (let k = 0; k < 2; k++) { const yy = py + (up ? 20 - k * 9 - pulse * 3 : 8 + k * 9 + pulse * 3);
    ctx.beginPath(); if (up) { ctx.moveTo(px + 9, yy + 5); ctx.lineTo(px + 16, yy - 1); ctx.lineTo(px + 23, yy + 5); } else { ctx.moveTo(px + 9, yy - 5); ctx.lineTo(px + 16, yy + 1); ctx.lineTo(px + 23, yy - 5); } ctx.lineTo(px + 23, yy + (up ? 8 : -8)); ctx.lineTo(px + 16, yy + (up ? 2 : -2)); ctx.lineTo(px + 9, yy + (up ? 8 : -8)); ctx.fill(); }
  const label = up ? '▲ Trapp opp' : '▼ Trapp ned';
  ctx.font = '700 11px "Pixelify Sans", system-ui'; const w = ctx.measureText(label).width + 12, lx = px + TILE / 2 - w / 2, ly = py + TILE + 6;
  ctx.fillStyle = 'rgba(15,23,42,.85)'; ctx.fillRect(lx, ly, w, 16); ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.fillText(label, px + TILE / 2, ly + 12);
  ctx.restore();
}

// ---------- 3D-scenen i trappen ----------
// Spiralen modelleres i 3D (trinn, sentersøyle, glassrekkverk, etasjeskiller, glassvegg og takvindu) og projiseres med et
// kamera som går i bane rundt trappen like bak spilleren. Alt sorteres bakfra og fram (malerens algoritme).
async function morchClimb(up) {
  if (typeof prefersReducedMotion === 'function' && prefersReducedMotion()) return;
  const screen = document.querySelector('.screen'), r0 = screen.getBoundingClientRect();
  const cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r0.width * dpr); cv.height = Math.round(r0.height * dpr); cv.className = 'morch-climb'; screen.append(cv);
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, F = H * 1.05;
  const STEPS_PER_TURN = 16, FLOORS = 2, N = STEPS_PER_TURN * FLOORS, rise = 0.19, rIn = 0.32, rOut = 1.55, thick = 0.07;
  const dA = Math.PI * 2 / STEPS_PER_TURN, floorH = STEPS_PER_TURN * rise;
  const hour = typeof osloNow === 'function' ? osloNow().hour : 12, night = hour >= 21 || hour < 6, dusk = !night && (hour >= 17 || hour < 8);
  const sky = night ? ['#0b1026', '#1e1b4b'] : dusk ? ['#fb923c', '#7c3aed'] : ['#bfe3ff', '#7cc0ee'];
  // spilleren som et lite bilde (samme figur som i verden)
  const me = document.createElement('canvas'); me.width = 64; me.height = 72; const mc = me.getContext('2d'); mc.imageSmoothingEnabled = false;
  const sheet = (typeof SKINS !== 'undefined' && game.save.skinId && SKINS[game.save.skinId]?.sprite) || 'spiller_01';
  const dur = up ? 5400 : 2800, t0 = performance.now();
  let skip = false; const onKey = e => { if (['Enter', 'Escape', ' ', 'z', 'x'].includes(e.key)) skip = true; };
  addEventListener('keydown', onKey); cv.addEventListener('pointerdown', () => { skip = true; });
  let lastStep = -1, lastFloor = 0, floorPop = 0;
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  try {
    await new Promise(res => {
      const frame = now => {
        const T = Math.min(1, (now - t0) / dur), e = ease(T);
        const s = up ? e * N : (1 - e) * N;                         // trinnet spilleren står på
        const aP = -s * dA, yP = s * rise, rP = (rIn + rOut) / 2;
        // kamera: i bane utenfor trappen, litt bak spilleren, svakt nedoverblikk; trekker seg ut og opp mot slutten
        const out = up ? Math.max(0, (T - .78) / .22) : 0;
        const yaw = aP + 0.72 + out * .5, dist = 3.6 + out * 1.6, camY = yP + 1.05 + out * 1.4 + Math.sin(s * Math.PI) * 0.015;
        const C = [Math.cos(yaw) * dist, camY, Math.sin(yaw) * dist], fx = -Math.cos(yaw), fz = -Math.sin(yaw), rx = -fz, rz = fx;
        const pitch = 0.2 + out * .25, cp = Math.cos(pitch), sp = Math.sin(pitch);
        const P = (x, y, z) => { const dx = x - C[0], dy = y - C[1], dz = z - C[2]; const zc = dx * fx + dz * fz, xc = dx * rx + dz * rz;
          const y2 = dy * cp + zc * sp, z2 = zc * cp - dy * sp; return z2 < .12 ? null : [W / 2 + xc * F / z2, H * .55 - y2 * F / z2, z2]; };
        const polys = [];
        const quad = (pts, fill, stroke, lw) => { const q = pts.map(p => P(...p)); if (q.some(v => !v)) return; polys.push({ z: q.reduce((a, v) => a + v[2], 0) / q.length, q, fill, stroke, lw }); };
        const polar = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
        // bakgrunn: himmel gjennom takvinduet og glassveggene
        const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, sky[0]); bg.addColorStop(1, sky[1]); c.fillStyle = bg; c.fillRect(0, 0, W, H);
        // glassvegger (sylinder rundt atriet) med etasjeskiller, vinduer og lys på kontorene
        const WALL_R = 7.5, segs = 28;
        for (let f = -1; f <= FLOORS + 1; f++) for (let k = 0; k < segs; k++) {
          const a0 = k / segs * Math.PI * 2, a1 = (k + 1) / segs * Math.PI * 2, y0 = f * floorH, y1 = y0 + floorH;
          const lit = (k * 7 + f * 3) % 5 === 0;
          quad([polar(a0, WALL_R, y0 + .35), polar(a1, WALL_R, y0 + .35), polar(a1, WALL_R, y1), polar(a0, WALL_R, y1)], lit ? (night ? 'rgba(253,224,71,.55)' : 'rgba(255,247,214,.5)') : (night ? 'rgba(30,41,59,.85)' : 'rgba(148,190,220,.55)'), 'rgba(51,65,85,.5)', 1);
          quad([polar(a0, WALL_R, y0), polar(a1, WALL_R, y0), polar(a1, WALL_R, y0 + .35), polar(a0, WALL_R, y0 + .35)], '#d6d3d1', null);
        }
        // etasjeskiller: ringer rundt lysgården med glassrekkverk
        for (let f = 0; f <= FLOORS; f++) for (let k = 0; k < segs; k++) {
          const a0 = k / segs * Math.PI * 2, a1 = (k + 1) / segs * Math.PI * 2, y = f * floorH, RI = 2.3;
          if (f > 0) quad([polar(a0, RI, y), polar(a1, RI, y), polar(a1, WALL_R, y), polar(a0, WALL_R, y)], f === FLOORS ? '#c9a27a' : '#b8b2ab', null);
          quad([polar(a0, RI, y - .28), polar(a1, RI, y - .28), polar(a1, RI, y), polar(a0, RI, y)], '#e7e5e4', null);
          quad([polar(a0, RI, y), polar(a1, RI, y), polar(a1, RI, y + .55), polar(a0, RI, y + .55)], 'rgba(186,230,253,.18)', 'rgba(203,213,225,.7)', 1.5);
        }
        // gulvet i første etasje
        for (let k = 0; k < segs; k++) { const a0 = k / segs * Math.PI * 2, a1 = (k + 1) / segs * Math.PI * 2;
          quad([polar(a0, 0.01, -0.002), polar(a0, WALL_R, -0.002), polar(a1, WALL_R, -0.002), polar(a1, 0.01, -0.002)], k % 2 ? '#c9a27a' : '#bf9670', null); }
        // trappen
        for (let i = 0; i < N; i++) {
          const a0 = -i * dA, a1 = a0 - dA * 0.78, a2 = a0 - dA * 1.02, y = (i + 1) * rise, bright = .7 + .3 * (i / N);   // trinnet dekker 78 %: åpne opptrinn
          const wood = `rgb(${Math.round(212 * bright)},${Math.round(163 * bright)},${Math.round(112 * bright)})`, woodD = `rgb(${Math.round(120 * bright)},${Math.round(84 * bright)},${Math.round(54 * bright)})`;
          quad([polar(a0, rIn, y), polar(a0, rOut, y), polar(a1, rOut, y), polar(a1, rIn, y)], wood, 'rgba(90,60,40,.35)', 1);
          quad([polar(a0, rIn, y - thick), polar(a0, rOut, y - thick), polar(a0, rOut, y), polar(a0, rIn, y)], woodD, null);                 // trinnets forkant (tykkelse), ingen tett opptrinn
          quad([polar(a0, rOut, y - thick * 1.4), polar(a2, rOut, y + rise - thick * 1.4), polar(a2, rOut, y + rise - thick * .4), polar(a0, rOut, y - thick * .4)], '#f5f5f4', null);   // slank vange som stiger med trappa
          quad([polar(a0, rOut, y), polar(a2, rOut, y + rise), polar(a2, rOut, y + rise + .62), polar(a0, rOut, y + .62)], 'rgba(186,230,253,.12)', null);
          quad([polar(a0, rOut + .01, y + .62), polar(a2, rOut + .01, y + rise + .62), polar(a2, rOut + .01, y + rise + .66), polar(a0, rOut + .01, y + .66)], '#94a3b8', null);   // håndløper
          // sentersøylen i biter, så den sorteres riktig mot trinnene
          quad([polar(a0, rIn * .35, y - rise), polar(a2, rIn * .35, y - rise), polar(a2, rIn * .35, y), polar(a0, rIn * .35, y)], Math.cos(a0 - yaw) > 0 ? '#fafaf9' : '#d6d3d1', null);
        }
        // pendellamper som henger ned i lysgården
        for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4, y = FLOORS * floorH - 0.6 - (k % 3) * .9, p = P(...polar(a, 2.0, y)), q = P(...polar(a, 2.0, FLOORS * floorH + 1));
          if (p && q) polys.push({ z: p[2], lamp: [p, q] }); }
        // spilleren
        const pp = P(...polar(aP - dA * .5, rP, yP + rise));
        if (pp) polys.push({ z: pp[2] - .01, me: pp });
        polys.sort((a, b) => b.z - a.z);
        for (const o of polys) {
          if (o.lamp) { const [p, q] = o.lamp, k = F / p[2] * .02; c.strokeStyle = 'rgba(30,41,59,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
            const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], k * 6); g.addColorStop(0, 'rgba(255,244,200,.95)'); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], k * 6, 0, 7); c.fill(); continue; }
          if (o.me) {
            mc.clearRect(0, 0, 64, 72); drawPerson(mc, 8, 32, game.save.color || '#0f766e', up ? 'up' : 'down', true, sheet, T < .98, now / 1000);
            const sc = F / o.me[2] * 0.012, wpx = 64 * sc, hpx = 72 * sc; c.imageSmoothingEnabled = false;
            c.drawImage(me, o.me[0] - wpx / 2, o.me[1] - hpx * .9, wpx, hpx); continue;
          }
          if (!o.fill && !o.stroke) continue;
          c.beginPath(); c.moveTo(o.q[0][0], o.q[0][1]); for (let k = 1; k < o.q.length; k++) c.lineTo(o.q[k][0], o.q[k][1]); c.closePath();
          if (o.fill) { c.fillStyle = o.fill; c.fill(); }
          if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.lw || 1; c.stroke(); }
        }
        // takvinduet: lys som strømmer ned langs søylen
        const top = P(0, FLOORS * floorH + 1.2, 0);
        if (top) { c.save(); c.globalCompositeOperation = 'lighter';
          const g = c.createRadialGradient(top[0], top[1], 0, top[0], top[1] + H * .3, H * .9); g.addColorStop(0, night ? 'rgba(165,180,252,.35)' : 'rgba(255,250,225,.55)'); g.addColorStop(1, 'rgba(255,250,225,0)');
          c.fillStyle = g; c.fillRect(0, 0, W, H);
          for (let k = 0; k < 5; k++) { c.fillStyle = `rgba(255,250,225,${.035 + k * .008})`; c.beginPath(); c.moveTo(top[0] - 20 * dpr + k * 9, top[1]); c.lineTo(top[0] + 26 * dpr + k * 9, top[1]); c.lineTo(top[0] + (160 + k * 60) * dpr, H); c.lineTo(top[0] + (60 + k * 50) * dpr, H); c.fill(); }
          c.restore(); }
        // filmstriper, vignett og etasjeskilt
        const bar = H * .09 * Math.min(1, T * 6, (1 - T) * 8 + .0001);
        c.fillStyle = '#000'; c.fillRect(0, 0, W, bar); c.fillRect(0, H - bar, W, bar);
        const v = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .9); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
        const feet = yP + rise, floorNow = Math.max(1, Math.min(FLOORS + 1, Math.floor((feet + rise * .5) / floorH) + 1));   // etasje = hvilket dekke føttene er over
        if (floorNow !== lastFloor) { if (lastFloor) floorPop = now; lastFloor = floorNow; }
        if (floorPop && now - floorPop < 900) { const k = (now - floorPop) / 900, a = k < .15 ? k / .15 : 1 - Math.max(0, (k - .6) / .4);
          c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = `700 ${Math.round(40 * dpr * (1 + (1 - Math.min(1, k * 5)) * .3))}px "Pixelify Sans", system-ui`;
          c.lineWidth = 7 * dpr; c.strokeStyle = 'rgba(15,23,42,.75)'; c.strokeText(`${floorNow}. ETASJE`, W / 2, H * .42); c.fillStyle = '#fde68a'; c.fillText(`${floorNow}. ETASJE`, W / 2, H * .42); c.restore(); }
        c.font = `700 ${Math.round(22 * dpr)}px "Pixelify Sans", system-ui`; c.textAlign = 'left'; c.fillStyle = 'rgba(255,255,255,.85)';
        c.fillText(`${floorNow}. ETASJE`, 24 * dpr, H - bar - 18 * dpr);
        if (up && T > .8) { const k = Math.min(1, (T - .8) / .12); c.globalAlpha = k; c.textAlign = 'center'; c.font = `700 ${Math.round(30 * dpr)}px "Pixelify Sans", system-ui`;
          c.lineWidth = 6 * dpr; c.strokeStyle = 'rgba(15,23,42,.7)'; c.strokeText('PROFESSOR MØRCHS HUS', W / 2, H * .22); c.fillStyle = '#fff'; c.fillText('PROFESSOR MØRCHS HUS', W / 2, H * .22); c.globalAlpha = 1; }
        // fottrinn
        const step = Math.floor(s); if (step !== lastStep && T < .97) { lastStep = step; if (step % 2 === 0 && typeof UIFX !== 'undefined') UIFX.tick(); }
        // inn fra svart, ut i hvitt
        const fadeIn = Math.max(0, 1 - T * 8), fadeOut = Math.max(0, (T - .9) / .1);
        if (fadeIn) { c.fillStyle = `rgba(0,0,0,${fadeIn})`; c.fillRect(0, 0, W, H); }
        if (fadeOut) { c.fillStyle = `rgba(255,255,255,${fadeOut})`; c.fillRect(0, 0, W, H); }
        if (T < 1 && !skip) requestAnimationFrame(frame); else res();
      };
      requestAnimationFrame(frame);
    });
  } finally {
    removeEventListener('keydown', onKey);
    setTimeout(() => cv.remove(), 450); cv.style.transition = 'opacity .4s'; cv.style.opacity = '0';
  }
}

// Hendelsene morch_opp / morch_ned (selve turen opp og ned) står i js/data/story.js

// Gamle lagringer som sto i det gamle Marinteknisk senter, flyttes til inngangen (kartet er bygget om)
function morchRelocate(save) {
  if (!save || (save.flags && save.flags.morch_v1)) return false;
  save.flags = save.flags || {}; save.flags.morch_v1 = true;
  if (save.map !== 'mts') return false;
  const a = getMap('mts').anchors.entry; save.x = a.x; save.y = a.y; save.lvl = 0; return true;
}
