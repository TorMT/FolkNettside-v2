// Kampeffekter (V19 fase 3): risting, kamerazoom, gnister, skadetall, stemning per bakgrunn, overganger per motstander,
// angrepskort og et bredformat-bakteppe på PC. Lagt oppå battle.js uten å endre reglene: kampen kaller BFX.begin/end
// rundt tegningen, BFX.hit når et treff lander og BFX.number når skaden er kjent.
Object.assign(PIX_ICONS, {
  fight: ["................", ".............kk.", "............kwlk", "...........kwlk.", "..........kwlk..", ".........kwlk...", "........kwlk....", ".......kwlk.....",
    "...kk.kwlk......", "...kyYwlk.......", "....kyYk........", ".....kYyk.......", "....kokkYk......", "...kok..kk......", "..kok...........", "..kk............"],
  run: ["................", "................", "..........k.....", ".........kbk....", ".........kbbk...", ".lll..kkkkbbbk..", ".....kbbbbbbbbk.", ".....kbbbbbbbbbk",
    "llll.kbbbbbbbbbk", ".....kbbbbbbbbk.", "......kkkkbbbk..", "..ll.....kbbk...", ".........kbk....", "..........k.....", "................", "................"],
});

const BFX_AMBIENT = {   // stemningspartikler per kampbakgrunn: farge, antall, bevegelse
  forest: { col: ['#a3e635', '#65a30d', '#fbbf24'], n: 14, kind: 'leaf' }, dragvoll: { col: ['#a3e635', '#fbbf24'], n: 10, kind: 'leaf' },
  coast: { col: ['#e0f2fe', '#7dd3fc'], n: 16, kind: 'bubble' }, lab: { col: ['#a7f3d0', '#6ee7b7'], n: 12, kind: 'bubble' },
  electric: { col: ['#fde047', '#fef9c3'], n: 12, kind: 'spark' }, workshop: { col: ['#fdba74', '#fb923c'], n: 10, kind: 'ember' },
  mine: { col: ['#d6d3d1', '#a8a29e'], n: 18, kind: 'dust' }, nabla: { col: ['#c4b5fd', '#a78bfa'], n: 14, kind: 'glyph' },
  server: { col: ['#22d3ee', '#4ade80'], n: 14, kind: 'bit' }, strip: { col: ['#f9a8d4', '#fde047'], n: 12, kind: 'confetti' },
  league: { col: ['#fde047', '#f8fafc'], n: 16, kind: 'confetti' }, sluppen: { col: ['#e2e8f0'], n: 20, kind: 'snow' },
};

const BFX = {
  shake: 0, zoom: 1, zx: 320, zy: 200, parts: [], nums: [], amb: [], bg: null, last: 0,
  get reduced() { return typeof prefersReducedMotion === 'function' && prefersReducedMotion(); },
  reset(bg) { this.shake = 0; this.zoom = 1; this.parts = []; this.nums = []; this.bg = bg; this.amb = []; this.last = 0;
    const cfg = BFX_AMBIENT[bg]; if (cfg && !this.reduced) for (let i = 0; i < cfg.n; i++) this.amb.push(this.ambientPart(cfg, true)); },
  ambientPart(cfg, anywhere) {
    const up = cfg.kind === 'bubble' || cfg.kind === 'ember' || cfg.kind === 'glyph' || cfg.kind === 'bit';
    return { x: Math.random() * 640, y: anywhere ? Math.random() * 360 : up ? 380 : -10, vx: (Math.random() - .5) * 14 + (cfg.kind === 'leaf' ? 18 : 0),
      vy: up ? -12 - Math.random() * 18 : 10 + Math.random() * 20, ph: Math.random() * 7, s: 1 + Math.random() * 2,
      c: cfg.col[Math.floor(Math.random() * cfg.col.length)], ch: cfg.kind === 'bit' ? (Math.random() < .5 ? '0' : '1') : '∇∂∑∫'[Math.floor(Math.random() * 4)] };
  },
  // Et treff: risting og gnister ved målet. Kritisk eller supereffektivt gir mer, og et knockout zoomer kameraet inn.
  hit(pos, ev = {}, ko = false) {
    if (this.reduced) return;
    const big = ev.crit || ev.mult > 1;
    this.shake = Math.max(this.shake, ko ? 14 : ev.crit ? 11 : ev.mult > 1 ? 8 : ev.mult < 1 ? 3 : 5);
    if (big || ko) { this.zoom = ko ? 1.12 : 1.07; this.zx = pos.x; this.zy = pos.y - 40; }
    const col = ev.crit ? ['#fde047', '#fff'] : ev.mult > 1 ? ['#f97316', '#fde047', '#fff'] : ['#fff', '#cbd5e1'];
    const n = ko ? 34 : big ? 24 : 14;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * (big ? 260 : 170);
      this.parts.push({ x: pos.x, y: pos.y - 42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: .45 + Math.random() * .35, t: 0, c: col[i % col.length], s: 2 + Math.random() * 3, g: 420 }); }
    this.parts.push({ ring: true, x: pos.x, y: pos.y - 42, t: 0, life: .32, c: col[0], r0: 10, r1: big ? 90 : 60 });
  },
  number(pos, dmg, ev = {}) {
    if (!dmg) return;
    const tag = ev.crit ? 'KRITISK!' : ev.mult >= 4 ? 'DOBBELT SUPER!' : ev.mult > 1 ? 'SUPER!' : ev.mult > 0 && ev.mult < 1 ? 'svakt' : '';
    this.nums.push({ x: pos.x + (Math.random() - .5) * 30, y: pos.y - 92, text: `-${dmg}`, tag, t: 0, big: ev.crit || ev.mult > 1, weak: ev.mult > 0 && ev.mult < 1 });
  },
  // Flygende/svevende monstre (etter motiv): løftes over plattformen og vugger litt
  FLOAT: new Set(['jelly', 'electricjelly', 'ghost', 'sheetghost', 'gull', 'crow', 'photon', 'orbit', 'singularity', 'snowflake', 'spark']),
  lift(species, scale = 2.5, t = 0) { const sp = SPECIES[species]; if (!sp || !this.FLOAT.has(sp.motif)) return 0;
    return (16 + (this.reduced ? 0 : Math.sin(t / 420) * 3)) * scale / 2.5; },
  hoverShadow(ctx, pos, lift) { const k = Math.max(.45, 1 - lift / 60); ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.28 * k})`;
    ctx.beginPath(); ctx.ellipse(pos.x, pos.y - 2, 26 * pos.s / 2.5 * k, 6 * pos.s / 2.5 * k, 0, 0, 7); ctx.fill(); ctx.restore(); },
  levelUp(pos) { if (this.reduced) return; this.nums.push({ x: pos.x, y: pos.y - 100, text: 'NIVÅ OPP!', tag: '', t: 0, big: true, col: '#7dd3fc' });
    for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 120 + Math.random() * 160;
      this.parts.push({ x: pos.x, y: pos.y - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .7, t: 0, c: i % 2 ? '#7dd3fc' : '#fff', s: 3, g: 200 }); } },
  heal(pos, amount) { if (amount > 0) this.nums.push({ x: pos.x, y: pos.y - 92, text: `+${amount}`, tag: '', t: 0, heal: true }); },
  begin(ctx, now) {
    const dt = Math.min(.05, this.last ? (now - this.last) / 1000 : 0); this.last = now; this.dt = dt;
    ctx.save();
    if (this.reduced) return;
    const z = this.zoom; if (z !== 1) { ctx.translate(this.zx, this.zy); ctx.scale(z, z); ctx.translate(-this.zx, -this.zy); }
    if (this.shake > .3) { const s = this.shake; ctx.translate((Math.random() - .5) * s, (Math.random() - .5) * s * .7); ctx.translate(320, 240); ctx.scale(1.03, 1.03); ctx.translate(-320, -240); }
    this.shake *= Math.pow(.0009, dt); this.zoom = 1 + (this.zoom - 1) * Math.pow(.02, dt); if (this.zoom < 1.002) this.zoom = 1;
  },
  // Stemning tegnes bak monstrene (rett etter bakgrunnen), effekter og tall foran.
  ambient(ctx, now) {
    const cfg = BFX_AMBIENT[this.bg]; if (!cfg || this.reduced) return;
    const dt = this.dt || 0, t = now / 1000;
    ctx.save();
    for (let i = 0; i < this.amb.length; i++) {
      const p = this.amb[i]; p.x += (p.vx + Math.sin(t * 1.3 + p.ph) * 12) * dt; p.y += p.vy * dt;
      if (p.y > 380 || p.y < -20 || p.x > 660 || p.x < -20) { this.amb[i] = this.ambientPart(cfg, false); continue; }
      ctx.fillStyle = p.c; ctx.globalAlpha = .55 + .35 * Math.sin(t * 2 + p.ph);
      const s = Math.round(p.s * 1.5);
      switch (cfg.kind) {
        case 'leaf': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(t * 2 + p.ph) * 1.2); ctx.fillRect(-s, -1, s * 2, 3); ctx.fillRect(-1, -s / 2, 2, s); ctx.restore(); break;
        case 'bubble': ctx.strokeStyle = p.c; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, s + 1, 0, 7); ctx.stroke(); break;
        case 'spark': if (Math.sin(t * 9 + p.ph) > .3) { ctx.fillRect(p.x, p.y, 2, s * 3); ctx.fillRect(p.x - s, p.y + s, s * 2 + 2, 2); } break;
        case 'glyph': case 'bit': ctx.font = `${10 + s * 2}px var(--pixel, monospace)`; ctx.fillText(p.ch, p.x, p.y); break;
        case 'confetti': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(t * 3 + p.ph); ctx.fillRect(-s, -1.5, s * 2, 3); ctx.restore(); break;
        default: ctx.fillRect(p.x, p.y, s, s);
      }
    }
    ctx.restore();
  },
  end(ctx) {
    ctx.restore();
    const dt = this.dt || 0;
    ctx.save();
    this.parts = this.parts.filter(p => (p.t += dt) < p.life);
    for (const p of this.parts) {
      const k = p.t / p.life; ctx.globalAlpha = 1 - k;
      if (p.ring) { ctx.strokeStyle = p.c; ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * Math.sqrt(k), 0, 7); ctx.stroke(); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97;
      ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    this.nums = this.nums.filter(n => (n.t += dt) < 1.25);
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const n of this.nums) {
      const k = n.t / 1.25, pop = n.t < .12 ? 1.6 - n.t * 5 : 1, y = n.y - 34 * Math.sqrt(k);
      ctx.globalAlpha = k > .7 ? (1 - k) / .3 : 1;
      const size = Math.round((n.big ? 34 : n.weak ? 20 : 26) * pop);
      ctx.font = `700 ${size}px "Pixelify Sans", system-ui`;
      ctx.lineWidth = 5; ctx.strokeStyle = '#0b1117'; ctx.strokeText(n.text, n.x, y);
      ctx.fillStyle = n.col || (n.heal ? '#4ade80' : n.big ? '#fde047' : n.weak ? '#cbd5e1' : '#fff'); ctx.fillText(n.text, n.x, y);
      if (n.tag) { ctx.font = `700 ${n.big ? 15 : 12}px "Pixelify Sans", system-ui`; ctx.lineWidth = 4; ctx.strokeText(n.tag, n.x, y - size + 4);
        ctx.fillStyle = n.big ? '#fb923c' : '#94a3b8'; ctx.fillText(n.tag, n.x, y - size + 4); }
    }
    ctx.restore();
  },
};

// Angrepskort: typefarget kort med navn, kategori, styrke, treffsikkerhet, PP-stolpe og hint om effektivitet.
function moveCard(id, pp, userTypes, eff = 1) {
  const m = moveObj(id), ty = TYPES[m.type] || { name: 'Typeløs', color: '#94a3b8' }, max = m.pp || 1, left = pp ? (pp[id] ?? max) : max;
  const cat = m.category === 'physical' ? 'Fysisk' : m.category === 'special' ? 'Spesial' : 'Status';
  const stab = m.power && userTypes && userTypes.includes(m.type);
  const effTag = !m.power || eff === 1 ? '' : eff === 0 ? '<i class="eff none">Ingen effekt</i>' : eff > 1 ? `<i class="eff up">Effektivt ×${eff}</i>` : `<i class="eff down">Svakt ×${eff}</i>`;
  return `<span class="mcard" style="--tc:${ty.color}" title="${esc(m.description || '')}">
    <span class="mc-top"><b>${esc(m.name)}</b>${effTag}</span>
    <span class="mc-mid"><em class="mc-type">${esc(ty.name)}</em><em>${cat}</em>${m.power ? `<em>⚔ ${m.power}${stab ? '<sup title="Samme type: ×1,5">STAB</sup>' : ''}</em>` : ''}${m.acc && m.acc < 100 ? `<em>◎ ${m.acc} %</em>` : ''}${m.priority ? `<em>⚡ +${m.priority}</em>` : ''}</span>
    <span class="mc-pp"><span class="mc-bar"><i style="width:${Math.round(100 * left / max)}%" class="${left / max <= .25 ? 'low' : ''}"></i></span><small>PP ${left}/${max}</small></span></span>`;
}
// Hovedvalgene i kamp som store fliser med pikselikon
function battleActions(labels) {
  const ico = { Angrip: 'fight', Lag: 'party', Bytt: 'party', Sekk: 'bag', Flykt: 'run', 'Gi opp': 'run' };
  return labels.map(l => typeof l === 'string' ? { html: `<span class="bact">${pixImg(ico[l] || 'fight', 28) || ''}<b>${esc(l)}</b></span>` } : l);
}

// Overgang inn i kamp etter motstandertype: villt = gresspiral, trener = diagonale skodder, mester/legende = knust glass
async function battleIntroFx(kind) {
  const el = document.getElementById('transition');
  if (!el || prefersReducedMotion()) return;
  const world = document.getElementById('game') || document.querySelector('.screen canvas');
  const cv = document.createElement('canvas'), r = el.getBoundingClientRect();
  cv.width = Math.max(320, Math.round(r.width)); cv.height = Math.max(240, Math.round(r.height)); cv.className = 'tfx';
  el.append(cv); const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  let snap = null; try { if (world && world.width) snap = world; } catch {}
  Sound.sfx('alert');
  const dur = kind === 'boss' || kind === 'legend' ? 1150 : 820;
  const shards = []; if (kind === 'boss' || kind === 'legend') {
    const n = 7, m = 5; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) shards.push({ x: i * W / n, y: j * H / m, w: W / n + 1, h: H / m + 1, vx: (i - n / 2) * 40 + (Math.random() - .5) * 60, vy: -120 - Math.random() * 160, rot: (Math.random() - .5) * 4, d: Math.random() * .15 });
  }
  await new Promise(res => {
    const t0 = performance.now();
    const f = now => {
      const t = Math.min(1, (now - t0) / dur); c.clearRect(0, 0, W, H);
      if (kind === 'wild') {   // gress-spiral: ruter som fylles i en spiral innover
        const cols = 16, rows = Math.ceil(16 * H / W), cw = W / cols, ch = H / rows, total = cols * rows, n = Math.floor(total * Math.min(1, t * 1.15));
        let x0 = 0, y0 = 0, x1 = cols - 1, y1 = rows - 1, k = 0;
        c.fillStyle = '#05080c';
        while (k < n && x0 <= x1 && y0 <= y1) {
          for (let x = x0; x <= x1 && k < n; x++, k++) c.fillRect(x * cw, y0 * ch, cw + 1, ch + 1); y0++;
          for (let y = y0; y <= y1 && k < n; y++, k++) c.fillRect(x1 * cw, y * ch, cw + 1, ch + 1); x1--;
          for (let x = x1; x >= x0 && k < n; x--, k++) c.fillRect(x * cw, y1 * ch, cw + 1, ch + 1); y1--;
          for (let y = y1; y >= y0 && k < n; y--, k++) c.fillRect(x0 * cw, y * ch, cw + 1, ch + 1); x0++;
        }
        if (t < .25) { c.fillStyle = `rgba(255,255,255,${.7 * (1 - t / .25)})`; c.fillRect(0, 0, W, H); }
      } else if (kind === 'trainer') {   // diagonale skodder fra begge sider, med en lysstripe
        const e = t < .5 ? 0 : 1, k = Math.min(1, t * 1.25), band = H / 6;
        for (let i = 0; i < 6; i++) { const dir = i % 2 ? 1 : -1, off = (1 - k) * (W + 200) * dir, y = i * band;
          c.fillStyle = i % 2 ? '#0b1117' : '#111827'; c.beginPath(); c.moveTo(off - 100, y); c.lineTo(off + W + 100, y); c.lineTo(off + W + 60, y + band + 1); c.lineTo(off - 140, y + band + 1); c.fill(); }
        c.fillStyle = `rgba(253,224,71,${(1 - Math.abs(t - .5) * 2) * .9})`; c.fillRect(0, H / 2 - 3, W * Math.min(1, t * 2), 6);
        void e;
      } else {   // knust glass: verden faller i biter, så kommer et rødt banner
        c.fillStyle = '#05080c'; c.fillRect(0, 0, W, H);
        const tt = t * dur / 1000;
        for (const s of shards) { const q = Math.max(0, tt - .18 - s.d);
          c.save(); c.translate(s.x + s.w / 2 + s.vx * q, s.y + s.h / 2 + s.vy * q + 900 * q * q); c.rotate(s.rot * q);
          if (snap) c.drawImage(snap, s.x / W * snap.width, s.y / H * snap.height, s.w / W * snap.width, s.h / H * snap.height, -s.w / 2, -s.h / 2, s.w, s.h);
          else { c.fillStyle = '#1e293b'; c.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); }
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h); c.restore(); }
        if (t > .45) { const k = Math.min(1, (t - .45) / .2), bh = 70;
          c.fillStyle = kind === 'legend' ? '#7c3aed' : '#b91c1c'; c.fillRect(0, H / 2 - bh / 2 * k, W, bh * k);
          c.fillStyle = '#fde047'; c.fillRect(0, H / 2 - bh / 2 * k - 4, W, 4); c.fillRect(0, H / 2 + bh / 2 * k, W, 4);
          c.font = `700 ${Math.round(34 * k)}px "Pixelify Sans", system-ui`; c.textAlign = 'center'; c.fillStyle = '#fff';
          c.fillText(kind === 'legend' ? 'LEGENDARISK!' : 'FAGMESTER!', W / 2 + (1 - k) * 200, H / 2 + 12 * k); }
        if (t < .15) { c.fillStyle = `rgba(255,255,255,${1 - t / .15})`; c.fillRect(0, 0, W, H); }
      }
      if (t < 1) requestAnimationFrame(f); else res();
    };
    requestAnimationFrame(f);
  });
  el.classList.add('bars');   // skjul overgangen bak svart til kampen tar over (battle.js fjerner klassen)
  cv.remove();
}

// PC: siden kampen er 4:3, fylles sidene med en uskarp, mørk utgave av kampbakgrunnen
function battleBackdrop(bg) {
  const el = document.getElementById('battle'); if (!el) return;
  el.style.setProperty('--bbg', `url("${new URL(`assets/backgrounds/${encodeURIComponent(bg)}.png`, location.href).href}")`); el.classList.add('has-bbg');
}
