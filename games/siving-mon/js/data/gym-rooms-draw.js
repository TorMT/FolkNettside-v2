// Tegning og effekter for de håndlagde prøverommene (js/data/gym-rooms.js).
// 2,5D: vegger har topp og front, lave flater (is, sjakt, elv) ligger under gulvet med kant og skygge.
// Effektene (ROOM_FX) tegnes oppå verden: risting, blink, lyn, damp, plask, teleport, dataregn, gnister og bannere.
const ROOM_THEME = {
  havbasseng: { floor: ['#e8edf3', '#cfd8e3'], top: '#7d8fa3', face: ['#4b5d72', '#2f3d4e'], line: '#0e7490', low: ['hice', 'bollard'] },
  hc_lab: { floor: ['#f1f5f9', '#d6dee8'], top: '#9aa7b5', face: ['#5b6b7c', '#3c4a5a'], line: '#16a34a', low: [] },
  smor_gym: { floor: ['#6b7280', '#4b5563'], top: '#78716c', face: ['#44403c', '#292524'], line: '#facc15', low: [] },
  omega_gym: { floor: ['#1e293b', '#334155'], top: '#475569', face: ['#334155', '#1e293b'], line: '#facc15', low: [] },
  berg_gym: { floor: ['#6b625a', '#57534e'], top: '#78716c', face: ['#44403c', '#1c1917'], line: '#f59e0b', low: ['pit', 'cart'] },
  aar_gym: { floor: ['#b98a57', '#8a5f35'], top: '#7c5a3a', face: ['#5b4027', '#3b2a1a'], line: '#65a30d', low: ['river'] },
  nabla_gym: { floor: ['#2e1065', '#5b21b6'], top: '#6d28d9', face: ['#3b0764', '#1e0336'], line: '#c084fc', low: [] },
  abakus_gym: { floor: ['#0f172a', '#1e3a5f'], top: '#334155', face: ['#1e293b', '#020617'], line: '#22c55e', low: [] },
};
const rTheme = m => ROOM_THEME[m.id] || ROOM_THEME.havbasseng;
const rHash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
const rKind = (m, x, y) => { if (tileAt(m, x, y) === '#') return 'wall'; const o = m.objects[x + ',' + y]; return o && rTheme(m).low.includes(o.uniq) ? 'low' : 'deck'; };
const PAD_COL = { a: '#f472b6', b: '#22d3ee', c: '#a3e635', d: '#facc15', e: '#fb923c', f: '#60a5fa', g: '#f8fafc', h: '#e879f9', i: '#34d399', j: '#f87171', k: '#c4b5fd', l: '#fde047' };
const shade = (ctx, px, py, w, h, a) => { ctx.fillStyle = `rgba(2,6,23,${a})`; ctx.fillRect(px, py, w, h); };
const ell = (ctx, x, y, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };

function roomFloor(ctx, m, o, px, py) {
  roomFloorBase(ctx, m, o, px, py);
  const seg = m.id === 'omega_gym' && omegaCable(o.x, o.y);
  if (!seg) return;
  const lit = omegaLit(seg, mapState(m.id).seq);
  for (const [w, col] of [[10, '#0b1220'], [4, lit ? '#facc15' : '#64748b']]) { ctx.fillStyle = col; if (seg.v) ctx.fillRect(px + 16 - w / 2, py, w, 32); else ctx.fillRect(px, py + 16 - w / 2, 32, w); }
}
function roomFloorBase(ctx, m, o, px, py) {
  const th = rTheme(m), h = rHash(o.x, o.y);
  ctx.fillStyle = th.floor[0]; ctx.fillRect(px, py, 32, 32);
  ctx.strokeStyle = th.floor[1]; ctx.lineWidth = 1;
  if (m.id === 'aar_gym') { for (const k of [8, 16, 24]) { ctx.beginPath(); ctx.moveTo(px, py + k + .5); ctx.lineTo(px + 32, py + k + .5); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(px + (h % 32) + .5, py); ctx.lineTo(px + (h % 32) + .5, py + 8); ctx.stroke(); }
  else if (m.id === 'smor_gym') { ctx.fillStyle = th.floor[1]; for (let a = 4; a < 32; a += 8) for (let b = 4; b < 32; b += 8) { ctx.fillRect(px + a + ((b / 8) % 2) * 4 - 2, py + b - 1, 4, 2); } }
  else if (m.id === 'berg_gym') { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(px + h % 22, py + (h >> 4) % 22, 7, 4); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(px + (h >> 8) % 24, py + (h >> 12) % 26, 5, 3); }
  else if (m.id === 'nabla_gym' || m.id === 'abakus_gym' || m.id === 'omega_gym') {
    ctx.strokeStyle = th.floor[1]; ctx.strokeRect(px + .5, py + .5, 31, 31);
    if (h % 4 === 0) { ctx.strokeStyle = th.line; ctx.globalAlpha = .25; ctx.beginPath(); ctx.moveTo(px, py + 16); ctx.lineTo(px + 12, py + 16); ctx.lineTo(px + 16, py + 12); ctx.lineTo(px + 16, py); ctx.stroke(); ctx.globalAlpha = 1; }
  } else { for (const k of [0, 16]) { ctx.beginPath(); ctx.moveTo(px + k + .5, py); ctx.lineTo(px + k + .5, py + 32); ctx.moveTo(px, py + k + .5); ctx.lineTo(px + 32, py + k + .5); ctx.stroke(); } }
  if (rKind(m, o.x, o.y + 1) === 'low') {   // kanten faller ned mot den lave flaten
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(px, py + 22, 32, 2);
    const g = ctx.createLinearGradient(0, py + 24, 0, py + 32); g.addColorStop(0, th.face[0]); g.addColorStop(1, th.face[1]);
    ctx.fillStyle = g; ctx.fillRect(px, py + 24, 32, 8);
  }
  if (rKind(m, o.x - 1, o.y) === 'low') shade(ctx, px, py, 3, 24, .15);
}
// Kablene i gulvet i strømgymmen. Hver strekning: hvilke to bokser den går mellom, og om den vannrett eller loddrett.
function omegaCable(x, y) {
  const col = (x - 3) / 4, row = (y - 6) / 3;
  if (x === 3 && y >= 13 && y <= 16) return { v: true, from: 'kilde' };
  if (x === 15 && y >= 4 && y <= 5) return { v: true, from: 'sperre' };
  if (Number.isInteger(row) && row >= 0 && row < 3 && x > 3 && x < 15 && !Number.isInteger(col)) { const c = Math.floor(col); return { v: false, a: row * 4 + c, b: row * 4 + c + 1 }; }
  if (Number.isInteger(col) && col >= 0 && col < 4 && y > 6 && y < 12 && !Number.isInteger(row)) { const r = Math.floor(row); return { v: true, a: r * 4 + col, b: (r + 1) * 4 + col }; }
  return null;
}
function omegaLit(seg, ms) {
  const p = omegaPower(ms);
  if (seg.from === 'kilde') return true;
  if (seg.from === 'sperre') return p.done || ms.fuses >= 2;
  const i = p.chain.indexOf(seg.a), j = p.chain.indexOf(seg.b);
  return i >= 0 && j >= 0 && Math.abs(i - j) === 1;
}
// gulv under ting som står på det (maskiner, skap, spaker …)
const underFloor = (ctx, m, o, px, py) => roomFloor(ctx, m, { x: o.x, y: o.y }, px, py);

const ROOM_DRAW = {
  wall(ctx, m, o, px, py) {
    const th = rTheme(m), below = rKind(m, o.x, o.y + 1), above = rKind(m, o.x, o.y - 1);
    if (below !== 'wall') {
      ctx.fillStyle = th.top; ctx.fillRect(px, py, 32, 12);
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px, py, 32, 2);
      const g = ctx.createLinearGradient(0, py + 12, 0, py + 32); g.addColorStop(0, th.face[0]); g.addColorStop(1, th.face[1]);
      ctx.fillStyle = g; ctx.fillRect(px, py + 12, 32, 20);
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
      for (const yy of [19, 26]) { ctx.beginPath(); ctx.moveTo(px, py + yy + .5); ctx.lineTo(px + 32, py + yy + .5); ctx.stroke(); }
      for (let k = (o.x % 2) * 8; k < 32; k += 16) { ctx.beginPath(); ctx.moveTo(px + k + .5, py + 12); ctx.lineTo(px + k + .5, py + 19); ctx.moveTo(px + k + 8.5, py + 19); ctx.lineTo(px + k + 8.5, py + 26); ctx.stroke(); }
      if (m.id === 'smor_gym') { for (let k = 0; k < 32; k += 8) { ctx.fillStyle = k % 16 ? '#111827' : '#facc15'; ctx.beginPath(); ctx.moveTo(px + k, py + 32); ctx.lineTo(px + k + 4, py + 28); ctx.lineTo(px + k + 8, py + 28); ctx.lineTo(px + k + 4, py + 32); ctx.fill(); } }
      if (m.id === 'abakus_gym' || m.id === 'nabla_gym') { ctx.fillStyle = th.line; ctx.globalAlpha = .6 + .4 * Math.sin(performance.now() / 500 + o.x); ctx.fillRect(px, py + 13, 32, 1); ctx.globalAlpha = 1; }
      if (below === 'low') { ctx.fillStyle = th.line; ctx.fillRect(px, py + 29, 32, 3); }
    } else {
      ctx.fillStyle = th.top; ctx.fillRect(px, py, 32, 32);
      const h = rHash(o.x, o.y); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(px + h % 24, py + (h >> 5) % 24, 6, 3);
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(px + (h >> 9) % 24, py + (h >> 13) % 26, 5, 2);
      if (above !== 'wall') { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px, py, 32, 2); }
    }
    if (rKind(m, o.x - 1, o.y) !== 'wall') { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(px, py, 2, below === 'wall' ? 32 : 12); }
    if (rKind(m, o.x + 1, o.y) !== 'wall') shade(ctx, px + 30, py, 2, 32, .35);
    return true;
  },
  deck(ctx, m, o, px, py) { roomFloor(ctx, m, o, px, py); return true; },
  hice(ctx, m, o, px, py, now) {
    const g = ctx.createLinearGradient(px - o.x * 32, py - o.y * 32, px - o.x * 32 + m.w * 32, py - o.y * 32 + m.h * 32);
    g.addColorStop(0, '#dff6fc'); g.addColorStop(.5, '#c3ecf8'); g.addColorStop(1, '#a6e1f3');
    ctx.fillStyle = g; ctx.fillRect(px, py, 32, 32);
    const h = rHash(o.x, o.y);
    if (h % 5 === 0) { ctx.strokeStyle = 'rgba(8,145,178,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 4 + h % 9, py + 27); ctx.lineTo(px + 13 + h % 7, py + 16); ctx.lineTo(px + 11 + h % 11, py + 6); ctx.stroke(); }
    if (h % 7 === 1) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(px + 6 + h % 13, py + 9 + h % 11, 8, 2); }
    if (o.y === 7 || o.y === 11) for (let k = 0; k < 4; k++) ell(ctx, px + 4 + k * 8, py + 16, 2.2, 2.2, (o.x + k) % 2 ? '#ef4444' : '#f8fafc');
    if (rKind(m, o.x, o.y - 1) !== 'low') { const s = ctx.createLinearGradient(0, py, 0, py + 12); s.addColorStop(0, 'rgba(8,47,73,.38)'); s.addColorStop(1, 'rgba(8,47,73,0)'); ctx.fillStyle = s; ctx.fillRect(px, py, 32, 12); }
    if (rKind(m, o.x - 1, o.y) !== 'low') { const s = ctx.createLinearGradient(px, 0, px + 8, 0); s.addColorStop(0, 'rgba(8,47,73,.3)'); s.addColorStop(1, 'rgba(8,47,73,0)'); ctx.fillStyle = s; ctx.fillRect(px, py, 8, 32); }
    const k = ((now / 2600) + (h % 97) / 97) % 1;
    if (k < .08) { ctx.fillStyle = `rgba(255,255,255,${1 - k / .08})`; ctx.fillRect(px + 22, py + 8, 3, 3); ctx.fillRect(px + 23, py + 5, 1, 9); ctx.fillRect(px + 19, py + 9, 9, 1); }
    return true;
  },
  bollard(ctx, m, o, px, py, now) {
    ROOM_DRAW.hice(ctx, m, o, px, py, now);
    ctx.fillStyle = 'rgba(8,47,73,.28)'; ctx.beginPath(); ctx.ellipse(px + 20, py + 28, 11, 4, -.15, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(px + 9, 0, px + 23, 0); g.addColorStop(0, '#111827'); g.addColorStop(.35, '#4b5563'); g.addColorStop(1, '#0b1220');
    ctx.fillStyle = g; ctx.fillRect(px + 9, py + 9, 14, 18);
    ctx.fillStyle = '#facc15'; ctx.fillRect(px + 9, py + 15, 14, 3); ctx.fillStyle = '#a16207'; ctx.fillRect(px + 19, py + 15, 4, 3);
    const t = ctx.createLinearGradient(px + 6, 0, px + 26, 0); t.addColorStop(0, '#374151'); t.addColorStop(.4, '#9ca3af'); t.addColorStop(1, '#1f2937');
    ctx.fillStyle = t; ctx.beginPath(); ctx.ellipse(px + 16, py + 9, 9, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(px + 12, py + 11, 2, 14);
    return true;
  },
  bench(ctx, m, o, px, py) {
    [['#1e3a8a', '#172554'], ['#2563eb', '#1e40af'], ['#3b82f6', '#1d4ed8']].forEach(([top, face], i) => { ctx.fillStyle = top; ctx.fillRect(px, py + i * 10, 32, 6); ctx.fillStyle = face; ctx.fillRect(px, py + i * 10 + 6, 32, 4); });
    const cols = ['#f59e0b', '#ef4444', '#10b981', '#a855f7', '#f472b6', '#22d3ee'];
    for (let k = 0; k < 2; k++) { const x = px + 7 + k * 16, y = py + 4 + ((o.x + k) % 2) * 10; ctx.fillStyle = cols[(o.x * 3 + k * 5) % 6]; ctx.fillRect(x - 4, y + 3, 9, 7); ell(ctx, x, y + 1, 3.5, 3.5, '#fcd9b6'); }
    shade(ctx, px, py + 30, 32, 2, .25);
    return true;
  },
  // ---- dekor (står på gulvet, kaster skygge) ----
  machine(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 18, py + 29, 14, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#334155'; ctx.fillRect(px + 2, py + 8, 28, 20); ctx.fillStyle = '#475569'; ctx.fillRect(px + 2, py + 4, 28, 6);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 2, py + 24, 28, 4);
    if (typeof drawGear === 'function') drawGear(ctx, px + 11, py + 16, 18, now / 300 + o.x, '#94a3b8');
    ell(ctx, px + 23, py + 14, 4, 4, '#0f172a'); ctx.strokeStyle = '#f87171'; ctx.beginPath(); ctx.moveTo(px + 23, py + 14); ctx.lineTo(px + 23 + Math.cos(now / 700 + o.y) * 3, py + 14 + Math.sin(now / 700 + o.y) * 3); ctx.stroke();
    ctx.fillStyle = Math.floor(now / 400 + o.x) % 2 ? '#22c55e' : '#14532d'; ctx.fillRect(px + 21, py + 21, 3, 2);
    return true;
  },
  rack(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 18, py + 30, 13, 3, 'rgba(0,0,0,.4)');
    ctx.fillStyle = '#020617'; ctx.fillRect(px + 4, py + 2, 24, 28); ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 4, py + 2, 24, 3);
    for (let r = 0; r < 5; r++) { ctx.fillStyle = '#0f172a'; ctx.fillRect(px + 6, py + 7 + r * 4.6, 20, 3); for (let k = 0; k < 3; k++) { const on = (rHash(o.x + k, o.y + r) + Math.floor(now / 180)) % 5 < 2; ctx.fillStyle = on ? (k === 2 ? '#38bdf8' : '#22c55e') : '#14532d'; ctx.fillRect(px + 20 + k * 2, py + 8 + r * 4.6, 1.5, 1.5); } }
    return true;
  },
  hood(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(px + 1, py + 2, 30, 26); ctx.fillStyle = '#94a3b8'; ctx.fillRect(px + 1, py + 2, 30, 4);
    ctx.fillStyle = 'rgba(56,189,248,.35)'; ctx.fillRect(px + 4, py + 8, 24, 14);
    for (let i = 0; i < 3; i++) { const k = ((now / 900) + i / 3 + o.x / 7) % 1; ell(ctx, px + 9 + i * 7, py + 20 - k * 11, 1.5 + k * 1.5, 1.5 + k * 1.5, `rgba(74,222,128,${1 - k})`); }
    ctx.fillStyle = '#64748b'; ctx.fillRect(px + 1, py + 24, 30, 4);
    return true;
  },
  labbench(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 17, py + 29, 15, 3, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(px, py + 10, 32, 8); ctx.fillStyle = '#94a3b8'; ctx.fillRect(px, py + 18, 32, 9);
    const cols = ['#22c55e', '#3b82f6', '#f43f5e', '#eab308', '#a855f7'], h = rHash(o.x, o.y);
    for (let k = 0; k < 2; k++) { const x = px + 6 + k * 14, c = cols[(h + k) % 5]; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x, py + 2, 5, 9); ctx.fillStyle = c; ctx.fillRect(x, py + 6, 5, 5); ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x + 1, py, 3, 3); }
    return true;
  },
  reactor(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 18, py + 29, 13, 3, 'rgba(0,0,0,.3)');
    if (m.id === 'omega_gym') {   // transformator
      ctx.fillStyle = '#374151'; ctx.fillRect(px + 3, py + 6, 26, 22); ctx.fillStyle = '#4b5563'; for (let k = 0; k < 5; k++) ctx.fillRect(px + 5 + k * 5, py + 8, 3, 18);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(px + 16, py + 10); ctx.lineTo(px + 22, py + 20); ctx.lineTo(px + 10, py + 20); ctx.fill(); ctx.fillStyle = '#111827'; ctx.fillRect(px + 15.5, py + 13, 1, 4);
      if ((now / 120 + o.x) % 40 < 1.5) { ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(px + 8, py + 4); ctx.lineTo(px + 12, py); ctx.lineTo(px + 10, py + 2); ctx.lineTo(px + 15, py - 3); ctx.stroke(); }
      return true;
    }
    const g = ctx.createLinearGradient(px + 4, 0, px + 28, 0); g.addColorStop(0, '#64748b'); g.addColorStop(.4, '#e2e8f0'); g.addColorStop(1, '#475569');
    ctx.fillStyle = g; ctx.fillRect(px + 4, py + 6, 24, 22); ell(ctx, px + 16, py + 6, 12, 4, '#cbd5e1');
    ctx.fillStyle = '#16a34a'; ctx.fillRect(px + 8, py + 12, 16, 12);
    for (let i = 0; i < 3; i++) { const k = ((now / 700) + i / 3 + o.y / 5) % 1; ell(ctx, px + 11 + i * 5, py + 23 - k * 10, 1.5, 1.5, `rgba(187,247,208,${1 - k})`); }
    return true;
  },
  tree(ctx, m, o, px, py) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 19, py + 28, 13, 4, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px + 14, py + 20, 5, 9);
    for (const [dy, r, c] of [[18, 13, '#14532d'], [12, 11, '#166534'], [6, 8, '#15803d']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(px + 16 - r, py + dy + 6); ctx.lineTo(px + 16, py + dy - 8); ctx.lineTo(px + 16 + r, py + dy + 6); ctx.fill(); }
    return true;
  },
  stump(ctx, m, o, px, py) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 18, py + 25, 12, 4, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#6b4423'; ctx.fillRect(px + 7, py + 12, 18, 12); ell(ctx, px + 16, py + 24, 9, 3, '#6b4423');
    ell(ctx, px + 16, py + 12, 9, 4, '#d6a76e'); ctx.strokeStyle = '#a0703d'; ctx.beginPath(); ctx.ellipse(px + 16, py + 12, 5, 2, 0, 0, 7); ctx.stroke();
    return true;
  },
  lantern(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py);
    ctx.fillStyle = '#292524'; ctx.fillRect(px + 15, py + 8, 3, 20); ctx.fillStyle = '#44403c'; ctx.fillRect(px + 10, py + 26, 13, 3);
    const f = .85 + .15 * Math.sin(now / 90 + o.x);
    ell(ctx, px + 16.5, py + 8, 6, 7, `rgba(253,186,116,${f})`); ell(ctx, px + 16.5, py + 8, 3, 4, '#fffbeb');
    return true;
  },
  // ---- mekanikk ----
  conveyor(ctx, m, o, px, py, now, ms) {
    const d = typeof beltDir === 'function' ? beltDir(ms, o) : o.dir;
    ctx.fillStyle = '#1f2937'; ctx.fillRect(px, py, 32, 32); ctx.fillStyle = '#111827'; ctx.fillRect(px, py + 28, 32, 4);
    const ang = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[d], off = (now / 40) % 10;
    ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate(ang); ctx.beginPath(); ctx.rect(-16, -14, 32, 28); ctx.clip();
    ctx.fillStyle = '#374151'; for (let k = -24; k < 24; k += 5) ctx.fillRect(k + off % 5, -12, 2, 24);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; for (let k = -20; k < 20; k += 10) { const x = k + off; ctx.beginPath(); ctx.moveTo(x - 4, -7); ctx.lineTo(x + 2, 0); ctx.lineTo(x - 4, 7); ctx.stroke(); }
    ctx.restore(); ctx.lineWidth = 1;
    ctx.fillStyle = '#6b7280'; ctx.fillRect(px, py, 32, 2);
    return true;
  },
  revers(ctx, m, o, px, py, now, ms) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 18, py + 29, 12, 3, 'rgba(0,0,0,.35)');
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(px + 6, py + 18, 20, 10); ctx.fillStyle = '#b91c1c'; ctx.fillRect(px + 6, py + 16, 20, 4);
    const a = ms.sw.rev ? .7 : -.7; ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 16, py + 18); ctx.lineTo(px + 16 + Math.sin(a) * 14, py + 18 - Math.cos(a) * 14); ctx.stroke(); ctx.lineWidth = 1;
    ell(ctx, px + 16 + Math.sin(a) * 14, py + 18 - Math.cos(a) * 14, 4, 4, '#ef4444');
    ctx.fillStyle = '#fef2f2'; ctx.font = 'bold 7px system-ui'; ctx.textAlign = 'center'; ctx.fillText('REVERS', px + 16, py + 26);
    return true;
  },
  dfloor(ctx, m, o, px, py, now) {
    ctx.fillStyle = '#0b1a33'; ctx.fillRect(px, py, 32, 32);
    ctx.fillStyle = 'rgba(56,189,248,.08)'; ctx.fillRect(px + 1, py + 1, 30, 30);
    ctx.strokeStyle = 'rgba(56,189,248,.18)'; ctx.strokeRect(px + .5, py + .5, 31, 31);
    const k = ((now / 1400) + rHash(o.x, o.y) % 100 / 100) % 1;
    ctx.fillStyle = `rgba(34,197,94,${.7 * (1 - k)})`; ctx.fillRect(px + 4 + (rHash(o.y, o.x) % 20), py + k * 32, 2, 3);
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(px + 3, py + 3, 10, 2);
    return true;
  },
  arrow(ctx, m, o, px, py, now) {
    ROOM_DRAW.dfloor(ctx, m, o, px, py, now);
    const ang = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[o.dir], p = .6 + .4 * Math.sin(now / 200 + o.x + o.y);
    ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate(ang);
    ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 8 * p; ctx.fillStyle = `rgba(74,222,128,${.6 + .4 * p})`;
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-2, -10); ctx.lineTo(-2, -4); ctx.lineTo(-10, -4); ctx.lineTo(-10, 4); ctx.lineTo(-2, 4); ctx.lineTo(-2, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  },
  quiz(ctx, m, o, px, py, now) {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(px, py, 32, 32);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(px + 3, py + 2, 26, 28); ctx.fillStyle = '#15803d'; ctx.fillRect(px + 3, py + 26, 26, 4);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(px + 8, py + 5, 16, 11);
    ctx.fillStyle = '#16a34a'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('?', px + 16, py + 15);
    const p = .5 + .5 * Math.sin(now / 300); ctx.fillStyle = `rgba(250,204,21,${p})`; ctx.fillRect(px + 22, py + 19, 3, 3);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(px + 7, py + 19, 6, 2);
    return true;
  },
  cabinet(ctx, m, o, px, py, now, ms) {   // strømboks med ett dreibart lederstykke
    underFloor(ctx, m, o, px, py); ell(ctx, px + 17, py + 29, 14, 4, 'rgba(0,0,0,.4)');
    const s = ms.seq, live = omegaPower(s).chain.includes(o.idx) || s.fuses >= 2, rot = omegaRot(s)[o.idx];
    ctx.fillStyle = '#1f2937'; ctx.fillRect(px + 1, py + 1, 30, 30); ctx.fillStyle = live ? '#57534e' : '#374151'; ctx.fillRect(px + 3, py + 3, 26, 24);
    ctx.fillStyle = '#9ca3af'; for (const [a, b] of [[4, 4], [26, 4], [4, 24], [26, 24]]) ctx.fillRect(px + a, py + b, 2, 2);
    const k = Math.max(0, 1 - (Date.now() - ((s.spin || {})[o.idx] || 0)) / 180);   // kort dreieanimasjon
    ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate((rot - k) * Math.PI / 2); ctx.lineCap = 'round';
    for (const [w, col] of [[10, '#111827'], [6, live ? '#facc15' : '#94a3b8'], [2, live ? '#fffbeb' : '#cbd5e1']]) {
      ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, -15);
      if (OMEGA_GRID.kind[o.idx] === 'I') ctx.lineTo(0, 15); else { ctx.quadraticCurveTo(0, 0, 15, 0); }
      ctx.stroke();
    }
    ctx.restore(); ctx.lineWidth = 1; ctx.lineCap = 'butt';
    return true;
  },
  barrier(ctx, m, o, px, py, now) {
    underFloor(ctx, m, o, px, py);
    if (o.open()) { ctx.fillStyle = 'rgba(250,204,21,.25)'; ctx.fillRect(px, py + 13, 32, 2); return true; }
    ctx.fillStyle = '#334155'; ctx.fillRect(px, py + 24, 32, 6); ctx.fillStyle = '#facc15'; for (let k = 0; k < 32; k += 8) ctx.fillRect(px + k, py + 24, 4, 2);
    ctx.strokeStyle = `rgba(253,224,71,${.6 + .4 * Math.random()})`; ctx.lineWidth = 2; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 6;
    for (let l = 0; l < 2; l++) { ctx.beginPath(); ctx.moveTo(px, py + 8 + l * 8); for (let x = 4; x <= 32; x += 4) ctx.lineTo(px + x, py + 8 + l * 8 + (Math.random() - .5) * 8); ctx.stroke(); }
    ctx.shadowBlur = 0; ctx.lineWidth = 1;
    return true;
  },
  river(ctx, m, o, px, py, now) {
    const filled = o.open();
    ctx.fillStyle = '#0c4a6e'; ctx.fillRect(px, py, 32, 32);
    const g = ctx.createLinearGradient(0, py, 0, py + 32); g.addColorStop(0, '#0369a1'); g.addColorStop(1, '#075985'); ctx.fillStyle = g; ctx.fillRect(px, py + 2, 32, 30);
    ctx.strokeStyle = 'rgba(186,230,253,.6)'; ctx.lineWidth = 1.5;
    for (let r = 0; r < 2; r++) { ctx.beginPath(); for (let x = 0; x <= 32; x += 2) { const yy = py + 9 + r * 13 + Math.sin(now / 200 + (o.x * 32 + x) / 9 + r * 2) * 2; x ? ctx.lineTo(px + x, yy) : ctx.moveTo(px, yy); } ctx.stroke(); }
    ctx.lineWidth = 1;
    if (rKind(m, o.x, o.y - 1) !== 'low') shade(ctx, px, py, 32, 6, .35);
    if (filled) {   // stokk som ligger på tvers i elva
      ell(ctx, px + 16, py + 27, 16, 3, 'rgba(0,0,0,.25)');
      ctx.fillStyle = '#7c4a1e'; ctx.fillRect(px + 9, py, 14, 32); ctx.fillStyle = '#a0632f'; ctx.fillRect(px + 11, py, 4, 32);
      ctx.fillStyle = '#5b3412'; for (let k = 6; k < 32; k += 11) ctx.fillRect(px + 9, py + k, 14, 1.5);
    }
    return true;
  },
  tpad(ctx, m, o, px, py, now) {
    roomFloor(ctx, m, o, px, py);
    const c = PAD_COL[o.pair] || '#fff', p = .5 + .5 * Math.sin(now / 250 + o.pair.charCodeAt(0));
    ell(ctx, px + 16, py + 18, 13, 9, '#1e0336'); ell(ctx, px + 16, py + 17, 12, 8, '#3b0764');
    ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 10 * p; ctx.strokeStyle = c; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(px + 16, py + 17, 10, 6.5, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = .35 + .3 * p; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px + 16, py + 17, 6, 4, 0, 0, 7); ctx.fill(); ctx.restore();
    for (let i = 0; i < 3; i++) { const k = ((now / 1000) + i / 3) % 1; ctx.fillStyle = c; ctx.globalAlpha = 1 - k; ctx.fillRect(px + 10 + i * 6, py + 15 - k * 14, 2, 2); } ctx.globalAlpha = 1;
    return true;
  },
  pit(ctx, m, o, px, py) {
    ctx.fillStyle = '#0c0a09'; ctx.fillRect(px, py, 32, 32);
    if (rKind(m, o.x, o.y - 1) !== 'low') { const g = ctx.createLinearGradient(0, py, 0, py + 14); g.addColorStop(0, '#292524'); g.addColorStop(1, '#0c0a09'); ctx.fillStyle = g; ctx.fillRect(px, py, 32, 14); }
    const rt = ROOM_RT[m.id];
    if (rt && rt.rails.has(o.x + ',' + o.y)) {
      const has = (dx, dy) => rt.rails.has((o.x + dx) + ',' + (o.y + dy)) || m.objects[(o.x + dx) + ',' + (o.y + dy)]?.uniq === 'cart';
      const hz = has(-1, 0) || has(1, 0), vt = has(0, -1) || has(0, 1);
      ctx.fillStyle = '#57391d';
      for (let i = 2; i < 32; i += 7) { if (vt || !hz) ctx.fillRect(px + 5, py + i, 22, 3); if (hz) ctx.fillRect(px + i, py + 5, 3, 22); }
      ctx.fillStyle = '#a8a29e';
      if (vt || !hz) { ctx.fillRect(px + 8, py, 2, 32); ctx.fillRect(px + 22, py, 2, 32); }
      if (hz) { ctx.fillRect(px, py + 8, 32, 2); ctx.fillRect(px, py + 22, 32, 2); }
    }
    return true;
  },
  cart(ctx, m, o, px, py, now) {
    ROOM_DRAW.pit(ctx, m, Object.assign({}, o), px, py);
    drawMineCart(ctx, px, py, now, false);
    return true;
  },
  switch(ctx, m, o, px, py, now, ms) {
    underFloor(ctx, m, o, px, py); ell(ctx, px + 17, py + 28, 10, 3, 'rgba(0,0,0,.35)');
    ctx.fillStyle = '#44403c'; ctx.fillRect(px + 8, py + 20, 16, 8);
    const on = !!ms.sw[o.key], a = on ? .7 : -.7; ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 16, py + 21); ctx.lineTo(px + 16 + Math.sin(a) * 13, py + 21 - Math.cos(a) * 13); ctx.stroke(); ctx.lineWidth = 1;
    ell(ctx, px + 16 + Math.sin(a) * 13, py + 21 - Math.cos(a) * 13, 3, 3, on ? '#4ade80' : '#f59e0b');
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.key, px + 16, py + 27);
    return true;
  },
  reset(ctx, m, o, px, py) {
    underFloor(ctx, m, o, px, py);
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(px + 7, py + 7, 18, 18, 4); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center'; ctx.fillText('↺', px + 16, py + 21);
    return true;
  },
};
function drawMineCart(ctx, px, py, now, front) {
  if (!front) ell(ctx, px + 17, py + 28, 13, 3, 'rgba(0,0,0,.5)');
  const y = py + (front ? 14 : 10);
  ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.moveTo(px + 3, y); ctx.lineTo(px + 29, y); ctx.lineTo(px + 26, y + 14); ctx.lineTo(px + 6, y + 14); ctx.fill();
  ctx.fillStyle = '#9a3412'; ctx.fillRect(px + 3, y, 26, 3); ctx.fillStyle = '#44403c'; ctx.fillRect(px + 5, y + 6, 22, 2);
  if (!front) { ctx.fillStyle = '#57534e'; ell(ctx, px + 11, y - 1, 4, 3, '#57534e'); ell(ctx, px + 19, y - 2, 5, 3, '#78716c'); }
  ell(ctx, px + 9, y + 15, 3, 3, '#111827'); ell(ctx, px + 23, y + 15, 3, 3, '#111827');
  const f = .8 + .2 * Math.sin(now / 80); ell(ctx, px + 27, y - 2, 3, 3, `rgba(253,224,71,${f})`);
}
// Kalles fra drawObject (gym-puzzles.js) for alle objekter med uniq. true = tegnet her.
function drawRoomObj(ctx, m, o, px, py, ms, now) {
  const f = ROOM_DRAW[o.uniq];
  return f ? (f(ctx, m, o, px, py, now, ms) !== false) : false;
}

// ---------- Effekter oppå verden ----------
const ROOM_FX = [];
function roomFx(kind, o = {}) {
  if (typeof prefersReducedMotion === 'function' && prefersReducedMotion() && ['shake', 'rain', 'dust', 'snow'].includes(kind)) return;
  ROOM_FX.push(Object.assign({ kind, t0: performance.now(), dur: 900, map: typeof game !== 'undefined' && game.save ? game.save.map : null }, o));
}
function roomCam(m, player) {
  const fx = player.x + (player.ox || 0) / TILE, fy = player.y + (player.oy || 0) / TILE;
  const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
  const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
  return [camX, camY];
}
function boltPath(ctx, x1, y1, x2, y2, spread) {
  ctx.beginPath(); ctx.moveTo(x1, y1); const n = 9;
  for (let i = 1; i < n; i++) { const t = i / n; ctx.lineTo(x1 + (x2 - x1) * t + (Math.random() - .5) * spread, y1 + (y2 - y1) * t + (Math.random() - .5) * spread); }
  ctx.lineTo(x2, y2); ctx.stroke();
}
const RAIN_GLYPHS = '01アイウエオカキクケコサシスセソ{}<>=+';
function drawRoomFx(ctx, m, player, now) {
  const [camX, camY] = roomCam(m, player), W = VIEW_W * TILE, H = VIEW_H * TILE;
  const sx = gx => (gx - camX) * TILE + 16, sy = gy => (gy - camY) * TILE + 16;
  // gruvelamper: litt lys i mørket (tegnes etter mørkeleggingen)
  if (m.id === 'berg_gym') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const o of Object.values(m.objects)) if (o.uniq === 'lantern' || o.uniq === 'cart') {
      const x = sx(o.x), y = sy(o.y) - 6, r = o.uniq === 'lantern' ? 70 : 40, g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(253,186,116,.35)'); g.addColorStop(1, 'rgba(253,186,116,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }
  // tømmerstokker (Årsmøtet): kassene i elvebyggeriet tegnes som stokker
  if (m.id === 'aar_gym') { const ms = mapState(m.id); for (const c of m.crates) { const [cx, cy] = (ms.crates[c.id] || (c.x + ',' + c.y)).split(',').map(Number); if (cx < 0) continue;
    const px = (cx - camX) * TILE, py = (cy - camY) * TILE; roomFloor(ctx, m, { x: cx, y: cy }, px, py); ell(ctx, px + 17, py + 27, 15, 3, 'rgba(0,0,0,.3)');
    ctx.fillStyle = '#7c4a1e'; ctx.fillRect(px + 3, py + 10, 26, 14); ctx.fillStyle = '#a0632f'; ctx.fillRect(px + 3, py + 12, 26, 4);
    ell(ctx, px + 4, py + 17, 4, 7, '#d6a76e'); ctx.strokeStyle = '#a0703d'; ctx.beginPath(); ctx.ellipse(px + 4, py + 17, 2, 4, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#5b3412'; ctx.fillRect(px + 12, py + 10, 1.5, 14); ctx.fillRect(px + 21, py + 10, 1.5, 14); } }
  if (ROOM_RIDE.on) drawMineCart(ctx, (player.x - camX) * TILE + (player.ox || 0), (player.y - camY) * TILE + (player.oy || 0), now, true);
  for (let i = ROOM_FX.length - 1; i >= 0; i--) {
    const f = ROOM_FX[i], k = (now - f.t0) / f.dur;
    if (k >= 1 || (f.map && f.map !== m.id)) { ROOM_FX.splice(i, 1); continue; }
    const a = 1 - k, at = f.at ? [sx(f.at[0]), sy(f.at[1])] : [W / 2, H / 2];
    ctx.save();
    switch (f.kind) {
      case 'flash': ctx.fillStyle = `rgba(${f.color || '255,255,255'},${(f.a || .5) * a})`; ctx.fillRect(0, 0, W, H); break;
      case 'banner': {
        const e = Math.min(1, k * 6), out = k > .8 ? (1 - k) / .2 : 1, y = H * .3;
        ctx.globalAlpha = out; ctx.fillStyle = 'rgba(2,6,23,.65)'; ctx.fillRect(0, y - 34 * e, W, 68 * e);
        ctx.fillStyle = f.color || '#fff'; ctx.font = `900 ${Math.round(38 + 8 * (1 - e))}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.shadowColor = f.color || '#fff'; ctx.shadowBlur = 18; ctx.fillText(f.text, W / 2 + (1 - e) * 120, y); break;
      }
      case 'gear': {
        ctx.globalAlpha = .55 * a; ctx.translate(W / 2, H / 2); ctx.rotate(k * 4);
        ctx.fillStyle = '#facc15'; ctx.beginPath();
        for (let t = 0; t < 32; t++) { const an = t / 32 * Math.PI * 2, r = t % 2 ? 120 : 145; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
        ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); break;
      }
      case 'bolt': {
        const [tx, ty] = [sx(f.to[0]), sy(f.to[1])];
        ctx.strokeStyle = `rgba(254,240,138,${a})`; ctx.lineWidth = 4; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 20; boltPath(ctx, at[0], at[1], tx, ty, 40);
        ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 1.5; boltPath(ctx, at[0], at[1], tx, ty, 18); break;
      }
      case 'zap': {
        const px = (player.x - camX) * TILE + 16, py = (player.y - camY) * TILE + 10;
        ctx.strokeStyle = `rgba(253,224,71,${a})`; ctx.lineWidth = 2.5; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 14;
        for (let n = 0; n < 5; n++) { const an = Math.random() * 7; boltPath(ctx, px, py, px + Math.cos(an) * 40, py + Math.sin(an) * 40, 14); } break;
      }
      case 'acid': {
        ctx.fillStyle = `rgba(22,163,74,${.8 * Math.max(0, 1 - k * 2)})`; ctx.fillRect(at[0] - 13, at[1] - 14 + k * 28, 26, 28 * (1 - k));
        for (let n = 0; n < 14; n++) { const an = n * 1.7, r = 6 + k * 40; ell(ctx, at[0] + Math.cos(an) * r * .7, at[1] - k * 50 + Math.sin(an) * r * .4, 5 + k * 9, 5 + k * 9, `rgba(187,247,208,${.55 * a})`); } break;
      }
      case 'steam': for (let n = 0; n < 26; n++) { const x = (n * 97 % W), r = 18 + k * 50; ell(ctx, x, H - k * H * .9 - (n % 5) * 30, r, r * .7, `rgba(241,245,249,${.35 * a})`); } break;
      case 'splash': {
        ctx.strokeStyle = `rgba(186,230,253,${a})`; ctx.lineWidth = 3; for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.ellipse(at[0], at[1] + 6, 10 + k * 40 + r * 12, (10 + k * 40 + r * 12) * .45, 0, 0, 7); ctx.stroke(); }
        for (let n = 0; n < 18; n++) { const an = -Math.PI * (n / 17), v = 60 + (n % 4) * 18; ell(ctx, at[0] + Math.cos(an) * v * k, at[1] + Math.sin(an) * v * k + 120 * k * k, 3, 3, `rgba(224,242,254,${a})`); } break;
      }
      case 'warp': {
        ctx.strokeStyle = `rgba(216,180,254,${a})`; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 16;
        for (let r = 0; r < 4; r++) { ctx.lineWidth = 3 - r * .5; ctx.beginPath(); ctx.arc(at[0], at[1], 6 + ((k + r * .22) % 1) * 70, 0, 7); ctx.stroke(); }
        for (let n = 0; n < 16; n++) { const an = n / 16 * 7 + k * 9, r = 50 * (1 - k); ell(ctx, at[0] + Math.cos(an) * r, at[1] + Math.sin(an) * r, 2.5, 2.5, `rgba(250,232,255,${a})`); } break;
      }
      case 'rain': {
        ctx.fillStyle = `rgba(2,6,23,${.35 * Math.sin(k * Math.PI)})`; ctx.fillRect(0, 0, W, H);
        ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
        for (let c = 0; c < W / 16; c++) { const sp = 300 + (c * 137 % 300), y0 = ((now - f.t0) / 1000 * sp + c * 53) % (H + 200) - 100;
          for (let j = 0; j < 8; j++) { ctx.fillStyle = j ? `rgba(34,197,94,${(1 - j / 8) * a})` : `rgba(220,252,231,${a})`; ctx.fillText(RAIN_GLYPHS[(c * 7 + j + Math.floor(now / 90)) % RAIN_GLYPHS.length], c * 16 + 8, y0 - j * 16); } }
        break;
      }
      case 'snow': {
        ctx.fillStyle = `rgba(224,242,254,${.25 * Math.sin(k * Math.PI)})`; ctx.fillRect(0, 0, W, H);
        for (let n = 0; n < 70; n++) { const x = (n * 89 + k * 60 * (n % 3 - 1)) % W, y = ((n * 53) % H + k * 260) % H; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, 3, 3); ctx.fillRect(x + 1, y - 2, 1, 7); ctx.fillRect(x - 2, y + 1, 7, 1); }
        break;
      }
      case 'sparks': for (let n = 0; n < 16; n++) { const an = n * 2.4, v = 30 + (n % 5) * 10; ell(ctx, at[0] + Math.cos(an) * v * k, at[1] + Math.sin(an) * v * k + 60 * k * k, 2, 2, `rgba(253,186,116,${a})`); } break;
      case 'dust': for (let n = 0; n < 40; n++) { const x = n * 53 % W, y = (n * 31 % H) * .3 + k * H * .7; ell(ctx, x, y, 2 + n % 3, 2 + n % 3, `rgba(214,211,209,${.6 * a})`); } break;
    }
    ctx.restore();
  }
}
const roomShake = now => {
  let amp = 0;
  for (const f of ROOM_FX) if (f.kind === 'shake') { const k = (now - f.t0) / f.dur; if (k < 1) amp = Math.max(amp, f.amp * (1 - k)); }
  return amp ? [(Math.random() - .5) * 2 * amp, (Math.random() - .5) * 2 * amp] : null;
};
if (typeof drawWorld === 'function') {
  const _drawWorld = drawWorld;
  drawWorld = function (ctx, m, player) {
    if (!m || !GYM_ROOMS[m.id]) return _drawWorld(ctx, m, player);
    const now = performance.now(), sh = roomShake(now);
    if (sh) { ctx.save(); ctx.translate(sh[0], sh[1]); }
    _drawWorld(ctx, m, player);
    if (sh) ctx.restore();
    drawRoomFx(ctx, m, player, now);
  };
}
