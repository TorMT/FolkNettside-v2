// Siving-Mon – liv i prøvesalene: hver sal får bevegelse som passer temaet (lys i vannet, damp, lynbuer, gnister,
// portaler osv.), og en løst gåte feires med konfetti og lysglimt. Ren tegning: ingen kollisjon eller tilstand.
// Lastes etter js/data/gym-rooms-draw.js. Redusert bevegelse slår det av.
(() => {
  if (typeof drawWorld !== 'function') return;
  const still = () => typeof prefersReducedMotion === 'function' && prefersReducedMotion();
  const hash = n => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
  const cache = {};
  const objs = (m, uniq) => (cache[m.id + uniq] ||= Object.values(m.objects).filter(o => o.uniq === uniq || o.type === uniq));
  const glow = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const dot = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  // Partikler spredt i salen: flytter seg med fart (vx, vy) og går rundt
  function drift(ctx, c, n, t, vx, vy, draw) {
    for (let i = 0; i < n; i++) {
      const x = ((hash(i) * c.rw + t * vx * (0.6 + hash(i + 5)) + Math.sin(t + i) * 8) % c.rw + c.rw) % c.rw;
      const y = ((hash(i + 1) * c.rh + t * vy * (0.6 + hash(i + 7))) % c.rh + c.rh) % c.rh;
      draw(c.ox + x, c.oy + y, i);
    }
  }
  // Team Dragvolls base: jo lenger ned, jo mørkere og rødere. Løse ark svever og stearinlyset flakker.
  function dragvollBase(ctx, c, m, t, floor) {
    ctx.fillStyle = `rgba(30,8,48,${.1 + floor * .045})`; ctx.fillRect(c.ox, c.oy, c.rw, c.rh);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const x = c.ox + hash(i + floor) * c.rw, y = c.oy + hash(i + floor + 11) * c.rh; glow(ctx, x, y, 54 + Math.sin(t * 11 + i * 3) * 5, floor > 3 ? '248,113,113' : '192,132,252', .12 + .05 * Math.sin(t * 7 + i)); }
    drift(ctx, c, 10 + floor * 3, t, 5, -11, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(t * .5 + i); ctx.fillStyle = 'rgba(233,213,255,.22)'; ctx.fillRect(-4, -5, 8, 10); ctx.restore(); });
  }
  let dark = null;
  const LIFE = {
    // ---------- Sluttspillet ----------
    base1(ctx, c, m, t) { dragvollBase(ctx, c, m, t, 1); }, base2(ctx, c, m, t) { dragvollBase(ctx, c, m, t, 2); }, base3(ctx, c, m, t) { dragvollBase(ctx, c, m, t, 3); },
    base4(ctx, c, m, t) { dragvollBase(ctx, c, m, t, 4); }, base5(ctx, c, m, t) { dragvollBase(ctx, c, m, t, 5); }, bibkrypt(ctx, c, m, t) { dragvollBase(ctx, c, m, t, 1); },
    hovedbygningen(ctx, c, m, t) {   // skrå solstriper fra vinduene og gullstøv
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const x = c.ox + (i + .3) * c.rw / 5, a = 0.05 + 0.025 * Math.sin(t * .6 + i * 1.9); ctx.fillStyle = `rgba(253,230,138,${a})`;
        ctx.beginPath(); ctx.moveTo(x, c.oy); ctx.lineTo(x + 44, c.oy); ctx.lineTo(x - 80, c.oy + c.rh); ctx.lineTo(x - 140, c.oy + c.rh); ctx.fill(); }
      drift(ctx, c, 40, t, 3, -5, (x, y, i) => { ctx.fillStyle = `rgba(254,240,138,${.25 + .35 * Math.abs(Math.sin(t + i))})`; ctx.fillRect(x, y, 2, 2); });
    },
    sluppen(ctx, c, m, t) {   // eksamensark som daler ned, og kaldt lysrør som blinker
      drift(ctx, c, 18, t, 7, 22, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + i) * .7); ctx.fillStyle = 'rgba(248,250,252,.55)'; ctx.fillRect(-6, -8, 12, 16); ctx.fillStyle = 'rgba(71,85,105,.6)'; for (let k = -5; k < 6; k += 3) ctx.fillRect(-4, k, 8, 1); ctx.restore(); });
      if (hash(Math.floor(t * 9)) > .93) { ctx.fillStyle = 'rgba(226,232,240,.07)'; ctx.fillRect(c.ox, c.oy, c.rw, c.rh); }
    },
    havbasseng(ctx, c, m, t) {   // lysnett i vannet, bobler og glitring i isen
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2;
      for (let k = 0; k < 9; k++) {
        ctx.strokeStyle = `rgba(186,230,253,${0.1 + 0.06 * Math.sin(t + k)})`; ctx.beginPath();
        for (let x = 0; x <= c.rw; x += 12) { const y = 4 * c.T + k * 30 + Math.sin(x / 34 + t * 1.1 + k) * 7 + Math.sin(x / 13 - t * 1.7) * 3; x ? ctx.lineTo(c.ox + x, c.oy + y) : ctx.moveTo(c.ox + x, c.oy + y); }
        ctx.stroke();
      }
      drift(ctx, c, 26, t, 0, -16, (x, y, i) => { ctx.strokeStyle = 'rgba(224,242,254,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 1.5 + i % 3, 0, 7); ctx.stroke(); });
      for (let i = 0; i < 14; i++) { const s = Math.sin(t * 2 + i * 1.7); if (s < 0.6) continue; const x = c.ox + hash(i + 20) * c.rw, y = c.oy + (4 + hash(i + 30) * 11) * c.T, r = (s - 0.6) * 12; ctx.fillStyle = '#fff'; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); }
    },
    hc_lab(ctx, c, m, t) {   // bobler og damp fra reaktorene, molekyler i lufta
      for (const [n, o] of objs(m, 'reactor').entries()) {
        const x = c.sx(o.x), y = c.sy(o.y);
        ctx.globalCompositeOperation = 'lighter'; glow(ctx, x, y, 34 + Math.sin(t * 3 + n) * 4, '74,222,128', 0.3); ctx.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 5; i++) { const k = (t * 0.55 + i / 5 + n * 0.3) % 1; dot(ctx, x + Math.sin(k * 7 + i) * 6, y - 8 - k * 40, 2 + k * 6, `rgba(187,247,208,${0.5 * (1 - k)})`); }
      }
      drift(ctx, c, 9, t, 7, -5, (x, y, i) => { const a = t * 0.8 + i, dx = Math.cos(a) * 9, dy = Math.sin(a) * 9; ctx.strokeStyle = 'rgba(14,116,144,.35)'; ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke(); dot(ctx, x - dx, y - dy, 3.5, 'rgba(56,189,248,.6)'); dot(ctx, x + dx, y + dy, 2.5, 'rgba(244,114,182,.6)'); });
    },
    smor_gym(ctx, c, m, t) {   // roterende tannhjul, damp og varsellys
      for (const [n, o] of objs(m, 'machine').entries()) {
        const x = c.sx(o.x), y = c.sy(o.y) - 2, a = t * (n % 2 ? 1.6 : -1.6);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = 'rgba(226,232,240,.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.stroke();
        for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(8, -2, 4, 4); }
        ctx.restore();
        if (n % 4 === 0) for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4 + n * 0.17) % 1; dot(ctx, x + k * 10, y - 12 - k * 34, 3 + k * 7, `rgba(226,232,240,${0.35 * (1 - k)})`); }
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const [i, gx] of [2, 18].entries()) glow(ctx, c.sx(gx), c.sy(1), 90, '251,146,60', 0.22 * Math.max(0, Math.sin(t * 3 + i * Math.PI)));
    },
    omega_gym(ctx, c, m, t) {   // mørk sal: lys rundt deg og langs strømmen; alt tennes når kretsen er sluttet
      const ms = mapState(m.id).seq, solved = ms.fuses >= 2, boxes = objs(m, 'cabinet').slice().sort((a, b) => a.idx - b.idx), lines = objs(m, 'gate');
      const chain = solved ? boxes.map((o, i) => i) : omegaPower(ms).chain;
      dark ||= document.createElement('canvas');
      if (dark.width !== c.W || dark.height !== c.H) { dark.width = c.W; dark.height = c.H; }
      const d = dark.getContext('2d');
      d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, c.W, c.H); d.fillStyle = `rgba(2,6,23,${solved ? .1 : .78})`; d.fillRect(c.ox, c.oy, c.rw, c.rh);
      d.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a) => glow(d, x, y, r, '0,0,0', a);
      if (game.save) hole(c.sx(game.save.x), c.sy(game.save.y) - 8, 120, 1);
      hole(c.sx(3), c.sy(14), 60, .8);
      for (const i of chain) if (boxes[i]) { hole(c.sx(boxes[i].x), c.sy(boxes[i].y), 92, .95); }
      for (const o of lines) hole(c.sx(o.x), c.sy(o.y), 30, .6);
      ctx.drawImage(dark, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      for (const [i, o] of lines.entries()) if (!solved) glow(ctx, c.sx(o.x), c.sy(o.y), 36, '250,204,21', 0.13 + 0.06 * Math.sin(t * 9 + i * 1.3));
      for (const [n, i] of chain.entries()) if (boxes[i]) glow(ctx, c.sx(boxes[i].x), c.sy(boxes[i].y), 34, '250,204,21', 0.18 + 0.1 * Math.sin(t * 5 - n * .9));
      // gnist der strømmen stopper
      const last = chain.length && boxes[chain[chain.length - 1]];
      if (last && !solved && (t * 3) % 1 < .5) for (let k = 0; k < 3; k++) { const a = hash(Math.floor(t * 6) + k * 9) * 6.28; ctx.lineWidth = 1.5; ctx.strokeStyle = '#e0f2fe'; boltPath(ctx, c.sx(last.x), c.sy(last.y), c.sx(last.x) + Math.cos(a) * 24, c.sy(last.y) + Math.sin(a) * 24, 6); }
    },
    berg_gym(ctx, c, m, t) {   // støv i lyktelyset og steiner som drysser fra taket
      ctx.globalCompositeOperation = 'lighter';
      for (const [i, o] of objs(m, 'lantern').entries()) glow(ctx, c.sx(o.x), c.sy(o.y) - 6, 58 + Math.sin(t * 11 + i * 3) * 5 + Math.sin(t * 23 + i) * 3, '253,186,116', 0.16);
      drift(ctx, c, 40, t, 4, 7, (x, y, i) => dot(ctx, x, y, 1 + (i % 3) * 0.4, `rgba(254,215,170,${0.18 + 0.2 * Math.abs(Math.sin(t + i))})`));
      for (let i = 0; i < 3; i++) { const p = 2.6 + i, k = (t / p + hash(i)) % 1, q = Math.floor(t / p + hash(i)); if (k > 0.35) continue; const x = c.ox + hash(q * 3 + i) * c.rw, y = c.oy + k * 2.4 * c.rh * (0.3 + hash(q + i) * 0.5); ctx.fillStyle = '#a8a29e'; ctx.fillRect(x, y, 4, 4); ctx.fillRect(x + 3, y - 9, 2, 2); }
    },
    aar_gym(ctx, c, m, t) {   // solstråler, løv i vinden og glitter i elva
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const x = c.ox + (i * 0.27 + 0.06) * c.rw + Math.sin(t * 0.4 + i) * 14; const g = ctx.createLinearGradient(x, c.oy, x + 90, c.oy + c.rh); g.addColorStop(0, 'rgba(254,240,138,.16)'); g.addColorStop(1, 'rgba(254,240,138,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, c.oy); ctx.lineTo(x + 30, c.oy); ctx.lineTo(x + 130, c.oy + c.rh); ctx.lineTo(x + 60, c.oy + c.rh); ctx.fill(); }
      for (const [i, o] of objs(m, 'gate').entries()) { const s = Math.sin(t * 3 + i * 2.1); if (s > 0.75) { ctx.fillStyle = 'rgba(224,242,254,.9)'; ctx.fillRect(c.sx(o.x) - 5 + hash(i) * 8, c.sy(o.y) - 6 + hash(i + 2) * 10, 7 * (s - 0.5), 2); } }
      ctx.globalCompositeOperation = 'source-over';
      drift(ctx, c, 18, t, 22, 14, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = ['#65a30d', '#d97706', '#a3e635'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 2, 0, 0, 7); ctx.fill(); ctx.restore(); });
    },
    nabla_gym(ctx, c, m, t) {   // portalene pulserer og sender opp gnister, og symboler svever
      ctx.globalCompositeOperation = 'lighter';
      for (const [i, o] of objs(m, 'tpad').entries()) {
        const x = c.sx(o.x), y = c.sy(o.y) + 2, hue = (o.pair ?? i) * 47 % 360;
        for (let r = 0; r < 2; r++) { const k = (t * 0.8 + r / 2 + i * 0.13) % 1; ctx.strokeStyle = `hsla(${hue},90%,70%,${0.7 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - k * 12, 4 + k * 12, 2 + k * 5, 0, 0, 7); ctx.stroke(); }
        const k = (t * 0.9 + i * 0.29) % 1; ctx.fillStyle = `hsla(${hue},95%,80%,${1 - k})`; ctx.fillRect(x + Math.sin(k * 9 + i) * 7, y - k * 30, 2, 2);
      }
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      drift(ctx, c, 16, t, 6, -9, (x, y, i) => { ctx.fillStyle = `rgba(233,213,255,${0.2 + 0.2 * Math.abs(Math.sin(t * 0.7 + i))})`; ctx.fillText('∇∫∂∑π∞λΔ'[i % 8], x, y); });
    },
    abakus_gym(ctx, c, m, t) {   // binærregn, blinkende serverlys og en skannelinje
      ctx.globalCompositeOperation = 'lighter'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      for (let col = 0; col < 14; col++) { const x = c.ox + (col + 0.5) * c.rw / 14, head = (t * (45 + hash(col) * 60) + hash(col + 3) * c.rh) % (c.rh + 120);
        for (let j = 0; j < 7; j++) { const y = head - j * 13; if (y < 0 || y > c.rh) continue; ctx.fillStyle = `rgba(74,222,128,${0.42 * (1 - j / 7)})`; ctx.fillText(hash(col * 13 + j + Math.floor(t * 6)) > 0.5 ? '1' : '0', x, c.oy + y); } }
      for (const [i, o] of objs(m, 'rack').entries()) for (let j = 0; j < 4; j++) { if (hash(i * 7 + j + Math.floor(t * (2 + j))) < 0.45) continue; ctx.fillStyle = j % 2 ? '#38bdf8' : '#4ade80'; ctx.fillRect(c.sx(o.x) - 9 + j * 5, c.sy(o.y) - 8 + (j % 2) * 7, 3, 3); }
      const y = c.oy + (t * 60) % c.rh; ctx.fillStyle = 'rgba(56,189,248,.14)'; ctx.fillRect(c.ox, y, c.rw, 3);
    },
  };

  // ---------- Feiring når en gåte er løst ----------
  let party = null;
  if (typeof gymFx === 'function') {
    const base = gymFx;
    gymFx = function (map, x, y, kind, dur) { base(map, x, y, kind, dur); if (kind === 'sparkle' && dur >= 1400) party = { map, x, y, t0: performance.now() }; };
  }
  function celebrate(ctx, c, m, now) {
    if (!party || party.map !== m.id) return;
    const k = (now - party.t0) / 1800;
    if (k >= 1) { party = null; return; }
    const x = c.sx(party.x), y = c.sy(party.y);
    ctx.fillStyle = `rgba(254,249,195,${0.35 * Math.max(0, 1 - k * 4)})`; ctx.fillRect(0, 0, c.W, c.H);
    ctx.strokeStyle = `rgba(253,224,71,${1 - k})`; ctx.lineWidth = 5 * (1 - k); ctx.beginPath(); ctx.arc(x, y, k * 340, 0, 7); ctx.stroke();
    for (let i = 0; i < 90; i++) {
      const a = hash(i) * 6.28, v = 70 + hash(i + 1) * 230, s = k * 1.8;
      ctx.save(); ctx.translate(x + Math.cos(a) * v * s * 0.6, y + Math.sin(a) * v * s * 0.6 - 90 * s + 110 * s * s); ctx.rotate(s * 9 + i);
      ctx.globalAlpha = 1 - k * k; ctx.fillStyle = ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'][i % 5]; ctx.fillRect(-3, -2, 7, 4); ctx.restore();
    }
  }

  const baseWorld = drawWorld;
  drawWorld = function (ctx, m, player) {
    baseWorld(ctx, m, player);
    const fn = m && LIFE[m.id];
    if (!fn || still()) return;
    const [camX, camY] = roomCam(m, player), now = performance.now();
    const c = { T: TILE, ox: -camX * TILE, oy: -camY * TILE, rw: m.w * TILE, rh: m.h * TILE, W: VIEW_W * TILE, H: VIEW_H * TILE, sx: x => (x - camX) * TILE + 16, sy: y => (y - camY) * TILE + 16 };
    ctx.save(); ctx.beginPath(); ctx.rect(c.ox, c.oy, c.rw, c.rh); ctx.clip();
    fn(ctx, c, m, now / 1000);
    ctx.restore();
    ctx.save(); celebrate(ctx, c, m, now); ctx.restore();
  };
})();
