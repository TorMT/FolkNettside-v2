// Liv i verden (V19 fase 5b): porter med skilt der de lange rutene begynner og slutter, utsiktspunkt med panorama og
// hvile på benken, og små livstegn utendørs: fugleflokker med skygge, sommerfugler i høyt gress, ildfluer om natta,
// fisk som hopper i vannet, og folk som ser seg rundt. Alt er bare pynt: ingenting her endrer reglene (trenere snur seg ikke,
// så synslinjene er de samme).
const LIFE = { birds: [], flies: [], jumps: [], scanAt: -1e9, grass: [], water: [], last: 0, nextFlock: 0 };
const lifeReduced = () => typeof prefersReducedMotion === 'function' && prefersReducedMotion();
const lifeHour = () => (typeof osloNow === 'function' ? osloNow().hour : 12);
function lifeCam(m, player) {
  const fx = player.x + (player.ox || 0) / TILE, fy = player.y + (player.oy || 0) / TILE;
  return [m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2))),
    m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)))];
}
const routeOf = m => (m && typeof LONG_ROUTES !== 'undefined' && LONG_ROUTES[m.id]) || null;
const lifePlaceName = r => (typeof REGION_NAMES !== 'undefined' && REGION_NAMES[r]) || (typeof BUS_STOPS !== 'undefined' && BUS_STOPS[r]?.name) || r;

// ---------- Porter ved ruteendene ----------
const GATE_STYLE = {
  park: { post: '#3f6212', postL: '#65a30d', beam: '#14532d', deco: 'leaf', leaf: ['#22c55e', '#86efac'] },
  myr: { post: '#57534e', postL: '#78716c', beam: '#44403c', deco: 'moss', leaf: ['#4d7c0f', '#65a30d'] },
  industri: { post: '#475569', postL: '#94a3b8', beam: '#1e293b', deco: 'stripes' },
  fjell: { post: '#6b7280', postL: '#9ca3af', beam: '#78350f', deco: 'stone' },
  lov: { post: '#7c2d12', postL: '#c2410c', beam: '#431407', deco: 'leaf', leaf: ['#f97316', '#facc15', '#dc2626'] },
};
// Tegner en port over stien: to stolper (a og b er fotpunktene i skjermkoordinater) med en bjelke og et skilt oppå.
function drawGate(ctx, a, b, style, label, t) {
  const H = 46, st = GATE_STYLE[style] || GATE_STYLE.park;
  ctx.save();
  for (const p of [a, b]) {   // skygger og stolper
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 2, 9, 4, 0, 0, 7); ctx.fill();
    if (st.deco === 'stone') for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? st.post : st.postL; ctx.fillRect(p.x - 6 + (k % 2), p.y - (k + 1) * (H / 4), 12, H / 4 - 1); }
    else { ctx.fillStyle = st.post; ctx.fillRect(p.x - 4, p.y - H, 8, H); ctx.fillStyle = st.postL; ctx.fillRect(p.x - 4, p.y - H, 3, H); }
  }
  // bjelke mellom toppene
  const ta = { x: a.x, y: a.y - H }, tb = { x: b.x, y: b.y - H };
  ctx.strokeStyle = st.beam; ctx.lineWidth = 8; ctx.lineCap = 'square'; ctx.beginPath(); ctx.moveTo(ta.x - 6, ta.y); ctx.lineTo(tb.x + 6, tb.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ta.x - 6, ta.y - 3); ctx.lineTo(tb.x + 6, tb.y - 3); ctx.stroke();
  if (st.deco === 'stripes') { ctx.save(); ctx.beginPath(); ctx.moveTo(ta.x - 6, ta.y + 4); ctx.lineTo(tb.x + 6, tb.y + 4); ctx.lineTo(tb.x + 6, tb.y + 8); ctx.lineTo(ta.x - 6, ta.y + 8); ctx.clip();
    for (let k = -4; k < 40; k++) { ctx.fillStyle = k % 2 ? '#facc15' : '#0f172a'; ctx.fillRect(Math.min(ta.x, tb.x) - 6 + k * 6, Math.min(ta.y, tb.y) - 30, 6, 80); } ctx.restore();
    const blink = Math.sin(t * 4) > 0; ctx.fillStyle = blink ? '#f97316' : '#7c2d12'; ctx.beginPath(); ctx.arc((ta.x + tb.x) / 2, (ta.y + tb.y) / 2 - 8, 3, 0, 7); ctx.fill(); }
  if (st.leaf) for (let k = 0; k <= 10; k++) {   // girlander av blader langs bjelken, vugger i vinden
    const u = k / 10, x = ta.x + (tb.x - ta.x) * u, y = ta.y + (tb.y - ta.y) * u + 5 + Math.sin(u * Math.PI) * 6 + Math.sin(t * 2 + k) * 1.2;
    ctx.fillStyle = st.leaf[k % st.leaf.length]; ctx.beginPath(); ctx.ellipse(x, y, 4, 3, k, 0, 7); ctx.fill();
  }
  if (st.deco === 'moss') { ctx.fillStyle = '#4d7c0f'; for (let k = 0; k < 8; k++) { const u = k / 7; ctx.fillRect(ta.x + (tb.x - ta.x) * u - 2, ta.y + (tb.y - ta.y) * u + 3, 3, 3 + (k * 7 % 5)); } }
  // skilt midt på
  const mx = (ta.x + tb.x) / 2, my = (ta.y + tb.y) / 2 - 2;
  ctx.font = '700 11px "Pixelify Sans", system-ui'; const w = Math.max(56, ctx.measureText(label).width + 14);
  ctx.fillStyle = '#0f172a'; ctx.fillRect(mx - w / 2 - 1, my - 10, w + 2, 18);
  ctx.fillStyle = style === 'industri' ? '#facc15' : '#fef3c7'; ctx.fillRect(mx - w / 2, my - 9, w, 16);
  ctx.fillStyle = '#1c1917'; ctx.textAlign = 'center'; ctx.fillText(label, mx, my + 3);
  ctx.restore();
}
function drawRouteGates(ctx, m, camX, camY, t) {
  const R = routeOf(m); if (!R) return;
  const short = R.name.split('–').pop().trim().toUpperCase();
  for (const [anchor, other] of [['a', R.a], ['b', R.b]]) {
    const p = m.anchors[anchor]; if (!p) continue;
    const px = (p.x - camX) * TILE, py = (p.y - camY) * TILE;
    if (px < -TILE * 4 || py < -TILE * 4 || px > VIEW_W * TILE + TILE * 4 || py > VIEW_H * TILE + TILE * 4) continue;
    const label = anchor === 'a' ? short : `${short} → ${lifePlaceName(other).toUpperCase()}`;
    if (R.horiz) drawGate(ctx, { x: px + 16, y: py - TILE + 10 }, { x: px + 16, y: py + TILE * 2 + 2 }, R.theme, label, t);
    else drawGate(ctx, { x: px - TILE + 4, y: py + 24 }, { x: px + TILE * 2 - 4, y: py + 24 }, R.theme, label, t);
  }
}

// ---------- Livstegn utendørs ----------
function lifeScan(m, camX, camY) {
  LIFE.grass = []; LIFE.water = [];
  for (let y = Math.floor(camY); y < camY + VIEW_H + 1; y++) for (let x = Math.floor(camX); x < camX + VIEW_W + 1; x++) {
    const c = m.tiles[y]?.[x]; if (c === ',') LIFE.grass.push([x, y]); else if (c === 'w' || c === '~') LIFE.water.push([x, y]);
  }
}
function drawLife(ctx, m, player, now) {
  const dt = Math.min(.05, LIFE.last ? (now - LIFE.last) / 1000 : 0); LIFE.last = now;
  if (lifeReduced()) return;
  const [camX, camY] = lifeCam(m, player), W = VIEW_W * TILE, H = VIEW_H * TILE, t = now / 1000, h = lifeHour(), night = h >= 21 || h < 6;
  if (now - LIFE.scanAt > 1500) { LIFE.scanAt = now; lifeScan(m, camX, camY); }
  const sx = x => (x - camX) * TILE, sy = y => (y - camY) * TILE;
  // fugleflokk: kommer innimellom på dagtid, flyr med vinden (vestfra) og kaster skygge på bakken
  if (!night && now > LIFE.nextFlock) {
    LIFE.nextFlock = now + 14000 + Math.random() * 16000;
    // fuglene lever i verdenskoordinater (piksler i kartet), så de ligger fast i verden når du går
    const n = 3 + Math.floor(Math.random() * 4), y0 = camY * TILE + 40 + Math.random() * (H - 160), x0 = camX * TILE - 30, v = 70 + Math.random() * 40;
    for (let i = 0; i < n; i++) LIFE.birds.push({ x: x0 - i * 18 - Math.abs(i - n / 2) * 6, y: y0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 12, v, ph: Math.random() * 6, map: m.id });
  }
  ctx.save();
  LIFE.birds = LIFE.birds.filter(b => b.map === m.id);
  const ox = camX * TILE, oy = camY * TILE;
  for (const b of LIFE.birds) { b.x += b.v * dt; b.y += Math.sin(t * 1.5 + b.ph) * 6 * dt;
    ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.beginPath(); ctx.ellipse(b.x - ox + 40, b.y - oy + 70, 5, 2, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const b of LIFE.birds) { const f = Math.sin(t * 9 + b.ph) * 4, X = b.x - ox, Y = b.y - oy;
    ctx.beginPath(); ctx.moveTo(X - 6, Y - f); ctx.lineTo(X, Y); ctx.lineTo(X + 6, Y - f); ctx.stroke(); }
  LIFE.birds = LIFE.birds.filter(b => b.x - ox < W + 60 && b.x - ox > -W && Math.abs(b.y - oy - H / 2) < H * 1.5);   // forsvinner når de er langt utenfor bildet
  // sommerfugler (dag) og ildfluer (natt) over høyt gress
  const want = night ? 12 : 6;
  if (LIFE.grass.length && LIFE.flies.length < want && Math.random() < .05) {
    const [gx, gy] = LIFE.grass[Math.floor(Math.random() * LIFE.grass.length)];
    LIFE.flies.push({ x: gx + .5, y: gy + .3, ph: Math.random() * 7, life: 0, max: 6 + Math.random() * 6, night, c: ['#fde047', '#f9a8d4', '#a5f3fc', '#fdba74'][Math.floor(Math.random() * 4)] });
  }
  for (const f of LIFE.flies) {
    f.life += dt; f.x += Math.sin(t * 1.3 + f.ph) * .6 * dt; f.y += Math.cos(t * 1.1 + f.ph * 2) * .45 * dt;
    const X = sx(f.x), Y = sy(f.y) - 10 + Math.sin(t * 3 + f.ph) * 4, fade = Math.min(1, f.life, f.max - f.life);
    if (f.night) { ctx.globalAlpha = fade * (.4 + .6 * Math.max(0, Math.sin(t * 2.4 + f.ph))); const g = ctx.createRadialGradient(X, Y, 0, X, Y, 7); g.addColorStop(0, 'rgba(253,250,160,1)'); g.addColorStop(1, 'rgba(253,250,160,0)'); ctx.fillStyle = g; ctx.fillRect(X - 7, Y - 7, 14, 14); }
    else { ctx.globalAlpha = fade; const w = Math.abs(Math.sin(t * 14 + f.ph)) * 3 + 1; ctx.fillStyle = f.c; ctx.fillRect(X - w - 1, Y - 2, w, 4); ctx.fillRect(X + 1, Y - 2, w, 4); ctx.fillStyle = '#1f2937'; ctx.fillRect(X - .5, Y - 2, 1.5, 4); }
  }
  ctx.globalAlpha = 1; LIFE.flies = LIFE.flies.filter(f => f.life < f.max && f.night === night);
  // fisk som hopper i vannet
  if (LIFE.water.length && Math.random() < .012 && LIFE.jumps.length < 2) { const [wx, wy] = LIFE.water[Math.floor(Math.random() * LIFE.water.length)]; LIFE.jumps.push({ x: wx + .5, y: wy + .5, t: 0, dir: Math.random() < .5 ? -1 : 1 }); }
  for (const j of LIFE.jumps) {
    j.t += dt; const k = j.t / .9, X = sx(j.x) + j.dir * (k - .5) * 18, Y = sy(j.y) - Math.sin(Math.min(1, k) * Math.PI) * 14;
    if (k < 1) { ctx.fillStyle = '#94a3b8'; ctx.save(); ctx.translate(X, Y); ctx.rotate(j.dir * (k - .5) * 2); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.2, 0, 0, 7); ctx.fill(); ctx.fillRect(j.dir * -6, -2, 2, 4); ctx.restore(); }
    for (const at of [0, 1]) { const r = (k - at) * 12; if (r > 0 && r < 12) { ctx.strokeStyle = `rgba(255,255,255,${.6 * (1 - r / 12)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx(j.x) + j.dir * (at - .5) * 18, sy(j.y), r, r * .45, 0, 0, 7); ctx.stroke(); } }
  }
  LIFE.jumps = LIFE.jumps.filter(j => j.t < 1.6);
  ctx.restore();
}
// Folk ser seg rundt innimellom og snur seg tilbake. Gjelder bare vanlige folk (ikke trenere), så synslinjer ikke endres.
function lifeLookAround(m, now) {
  if (lifeReduced() || (typeof GYM_ROOMS !== 'undefined' && GYM_ROOMS[m.id])) return;
  for (const o of Object.values(m.objects)) {
    if (o.type !== 'npc' || o.trainer || o.still || !o.talk) continue;
    if (o._home === undefined) { o._home = o.dir || 'down'; o._next = now + 3000 + Math.random() * 7000; }
    if (now < o._next) continue;
    if (o._looking) { o.dir = o._home; o._looking = false; o._next = now + 4000 + Math.random() * 8000; }
    else { const opts = ['left', 'right', 'down', 'up'].filter(d => d !== o._home); o.dir = opts[Math.floor(Math.random() * opts.length)]; o._looking = true; o._next = now + 900 + Math.random() * 900; }
  }
}
if (typeof drawWorld === 'function') {
  const _drawWorld = drawWorld;
  drawWorld = function (ctx, m, player) {
    const now = performance.now();
    if (m) lifeLookAround(m, now);
    _drawWorld(ctx, m, player);
    if (!m) return;
    const [camX, camY] = lifeCam(m, player);
    drawRouteGates(ctx, m, camX, camY, now / 1000);
    if (m.id === 'trondheim' || m.outdoor) drawLife(ctx, m, player, now);
  };
}

// ---------- Utsiktspunkt: panorama fra benken ----------
const VIEW_LAND = { park: ['#4d7c0f', '#65a30d', '#84cc16'], myr: ['#3f6212', '#4d7c0f', '#57534e'], industri: ['#334155', '#475569', '#64748b'],
  fjell: ['#57534e', '#78716c', '#a8a29e'], lov: ['#9a3412', '#c2410c', '#eab308'] };
async function viewPanorama(theme, title) {
  const screen = document.querySelector('.screen'), r = screen.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); cv.className = 'life-view'; screen.append(cv);
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, h = lifeHour(), night = h >= 21 || h < 6, dusk = !night && (h >= 17 || h < 8);
  const land = VIEW_LAND[theme] || VIEW_LAND.park, still = lifeReduced();
  const sky = night ? ['#020617', '#1e1b4b', '#312e81'] : dusk ? ['#1e3a8a', '#c026d3', '#fb923c'] : ['#38bdf8', '#7dd3fc', '#e0f2fe'];
  const ridge = (seed, base, amp, freq, x0) => { const pts = []; for (let x = -20; x <= W + 20; x += 6 * dpr) { const u = (x + x0) / W;
    pts.push([x, base - (Math.sin(u * freq + seed) * .5 + Math.sin(u * freq * 2.3 + seed * 2) * .3 + Math.sin(u * freq * 5.1 + seed * 3) * .2) * amp]); } return pts; };
  const fillRidge = (pts, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-20, H); for (const [x, y] of pts) c.lineTo(x, y); c.lineTo(W + 20, H); c.fill(); };
  let done = false; const stop = () => { done = true; };
  const onKey = e => { if (['Enter', 'Escape', ' ', 'z', 'x'].includes(e.key)) stop(); };
  addEventListener('keydown', onKey); cv.addEventListener('pointerdown', stop);
  const t0 = performance.now(), stars = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H * .45, Math.random()]);
  await new Promise(res => {
    const frame = now => {
      const T = (now - t0) / 1000, pan = still ? 0 : T * 6 * dpr, k = Math.min(1, T / .6);
      const g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, sky[0]); g.addColorStop(.6, sky[1]); g.addColorStop(1, sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (night) for (const [x, y, s] of stars) { c.fillStyle = `rgba(255,255,255,${.4 + .6 * Math.abs(Math.sin(T * (1 + s) + x))})`; c.fillRect(x, y, dpr * (s > .8 ? 2 : 1), dpr * (s > .8 ? 2 : 1)); }
      // sol eller måne
      const sunX = W * (.72 - .02 * T), sunY = H * (night ? .18 : dusk ? .5 : .2);
      const sg = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, H * .25); sg.addColorStop(0, night ? 'rgba(226,232,240,.9)' : 'rgba(255,247,200,1)'); sg.addColorStop(.12, night ? 'rgba(226,232,240,.5)' : 'rgba(255,237,160,.7)'); sg.addColorStop(1, 'rgba(255,237,160,0)');
      c.fillStyle = sg; c.fillRect(0, 0, W, H);
      // Bymarka i det fjerne, fjorden, byen med Nidarosdomen og Tyholttårnet
      fillRidge(ridge(1.3, H * .5, H * .07, 6, pan * .2), night ? '#1e1b4b' : dusk ? '#6d28d9' : '#93c5fd');
      c.fillStyle = night ? '#0c1a3a' : dusk ? '#7c3aed' : '#2563eb'; c.fillRect(0, H * .5, W, H * .08);
      for (let i = 0; i < 26; i++) { const x = (i * 97 + T * 20 * dpr) % W, y = H * .51 + (i * 13 % 9) * H * .007; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, 10 * dpr, dpr); }
      // land på andre siden av fjorden (Byåsen/Ila), så byen står på bakken
      c.fillStyle = night ? '#14213d' : dusk ? '#5b21b6' : '#5b8c5a'; c.fillRect(0, H * .575, W, H * .12);
      fillRidge(ridge(3.3, H * .6, H * .015, 9, pan * .3), night ? '#1b2a4a' : dusk ? '#6d28d9' : '#6f9e5f');
      const cityX = W * .2 - pan * .4, base = H * .58;
      c.fillStyle = night ? '#111827' : '#475569';
      for (let i = 0; i < 30; i++) { const w = (8 + (i * 7 % 9)) * dpr, hh = (6 + (i * 11 % 13)) * dpr; c.fillRect(cityX + i * 10 * dpr, base - hh, w, hh); }
      const nx = cityX + 120 * dpr; c.fillRect(nx, base - 26 * dpr, 40 * dpr, 26 * dpr); c.beginPath(); c.moveTo(nx + 14 * dpr, base - 26 * dpr); c.lineTo(nx + 20 * dpr, base - 58 * dpr); c.lineTo(nx + 26 * dpr, base - 26 * dpr); c.fill();   // domen med tårn
      const tx = cityX + 330 * dpr; c.fillRect(tx, base - 70 * dpr, 4 * dpr, 70 * dpr); c.beginPath(); c.ellipse(tx + 2 * dpr, base - 56 * dpr, 9 * dpr, 5 * dpr, 0, 0, 7); c.fill(); c.fillRect(tx + 1.5 * dpr, base - 86 * dpr, dpr, 16 * dpr);   // Tyholttårnet
      if (night) { c.fillStyle = '#fde68a'; for (let i = 0; i < 40; i++) c.fillRect(cityX + (i * 37 % 300) * dpr, base - (2 + i * 5 % 14) * dpr, dpr * 1.5, dpr * 1.5); c.fillStyle = '#ef4444'; if (Math.sin(T * 3) > 0) c.fillRect(tx + 1.5 * dpr, base - 87 * dpr, 1.5 * dpr, 1.5 * dpr); }
      // åsene rundt ruta i rutens farger, med trær
      fillRidge(ridge(4.1, H * .66, H * .06, 4, pan * .7), land[0]);
      fillRidge(ridge(2.2, H * .76, H * .05, 3, pan * 1.1), land[1]);
      for (let i = 0; i < 24; i++) { const x = ((i * 83) % (W + 80)) - 40 - (pan * 1.1) % 83, y = H * .74 + (i * 17 % 7) * dpr * 2;
        c.fillStyle = land[i % 2 ? 0 : 2]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9 * dpr, y - 24 * dpr); c.lineTo(x + 18 * dpr, y); c.fill(); }
      // forgrunn: platåkanten med gress, benken og deg sett bakfra
      fillRidge(ridge(.7, H * .88, H * .02, 2, 0), land[2]);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, H * .9, W, H * .1);
      const bx = W * .5, by = H * .9;
      c.fillStyle = '#78350f'; c.fillRect(bx - 60 * dpr, by - 22 * dpr, 120 * dpr, 8 * dpr); c.fillRect(bx - 52 * dpr, by - 14 * dpr, 6 * dpr, 14 * dpr); c.fillRect(bx + 46 * dpr, by - 14 * dpr, 6 * dpr, 14 * dpr);
      c.fillStyle = '#92400e'; c.fillRect(bx - 60 * dpr, by - 44 * dpr, 120 * dpr, 6 * dpr); c.fillRect(bx - 60 * dpr, by - 34 * dpr, 120 * dpr, 6 * dpr);
      if (typeof drawPerson === 'function') { const me = document.createElement('canvas'); me.width = 64; me.height = 72; const mc = me.getContext('2d'); mc.imageSmoothingEnabled = false;
        const sheet = (typeof SKINS !== 'undefined' && game.save.skinId && SKINS[game.save.skinId]?.sprite) || 'spiller_01';
        drawPerson(mc, 8, 32, game.save.color || '#0f766e', 'up', true, sheet, false, 0); c.imageSmoothingEnabled = false; c.drawImage(me, bx - 48 * dpr, by - 118 * dpr, 96 * dpr, 108 * dpr); }
      // fugler
      if (!still) { c.strokeStyle = night ? '#e2e8f0' : '#1f2937'; c.lineWidth = 1.5 * dpr;
        for (let i = 0; i < 5; i++) { const x = ((T * 40 + i * 30) * dpr) % (W + 100) - 50, y = H * (.25 + i * .02), f = Math.sin(T * 8 + i) * 4 * dpr;
          c.beginPath(); c.moveTo(x - 6 * dpr, y - f); c.lineTo(x, y); c.lineTo(x + 6 * dpr, y - f); c.stroke(); } }
      // tittel
      c.globalAlpha = Math.min(1, T * 1.5); c.textAlign = 'center'; c.font = `700 ${Math.round(26 * dpr)}px "Pixelify Sans", system-ui`;
      c.lineWidth = 6 * dpr; c.strokeStyle = 'rgba(15,23,42,.7)'; c.strokeText(title, W / 2, H * .1); c.fillStyle = '#fff'; c.fillText(title, W / 2, H * .1);
      c.font = `${Math.round(13 * dpr)}px "Pixelify Sans", system-ui`; c.lineWidth = 4 * dpr; c.strokeText('Trykk for å reise deg', W / 2, H * .97); c.fillStyle = '#e2e8f0'; c.fillText('Trykk for å reise deg', W / 2, H * .97); c.globalAlpha = 1;
      if (k < 1) { c.fillStyle = `rgba(0,0,0,${1 - k})`; c.fillRect(0, 0, W, H); }
      if (!done || T < .4) requestAnimationFrame(frame); else res();
    };
    requestAnimationFrame(frame);
  });
  removeEventListener('keydown', onKey);
  cv.style.transition = 'opacity .35s'; cv.style.opacity = '0'; setTimeout(() => cv.remove(), 380);
}
