// Siving-Mon – levende tittelscene bak startmenyen: Trondheim i pikselstil med himmel etter klokka, nordlys,
// Tyholttårnet, bryggerekka med lys i vinduene, fjorden med speiling, snø om vinteren og monstre som hopper i vannet.
// Kalles fra loop() i game.js så lenge ingen lagring er lastet. Tegnes i halv oppløsning og skaleres opp.
(() => {
  const buf = document.createElement('canvas'), g = buf.getContext('2d');
  const still = () => typeof prefersReducedMotion === 'function' && prefersReducedMotion();
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // Lys ute etter norsk klokke og årstid
  function sky() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', hour: '2-digit', month: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    const winter = p.month >= 11 || p.month <= 2, snow = p.month === 12 || p.month <= 2;
    const up = winter ? 10 : 6, down = winter ? 15 : 21;
    const phase = p.hour >= up && p.hour < down ? 'day' : p.hour >= up - 2 && p.hour < down + 2 ? 'dusk' : 'night';
    return { phase, snow };
  }
  const SKY = { day: ['#4ea8de', '#bfe3f5'], dusk: ['#1f2a5c', '#e8916b'], night: ['#050b1e', '#14305a'] };
  const HOUSES = ['#b91c1c', '#d97706', '#0f766e', '#eab308', '#7c2d12', '#1d4ed8', '#e7e5e4', '#9a3412'];
  const JUMPERS = ['Krillo', 'Torsko', 'Glimmanet', 'Krillmaster'];

  function tower(x, base, lit, t) {   // Tyholttårnet
    const top = base - 112;
    rect('#8592a6', x - 3, top, 6, base - top); rect('#66738a', x + 1, top, 2, base - top);
    rect('#8592a6', x - 8, base - 6, 16, 6);
    rect('#3b475c', x - 17, top + 20, 34, 4); rect('#aab5c6', x - 20, top + 12, 40, 8); rect('#3b475c', x - 15, top + 8, 30, 4);
    for (let i = -18; i < 18; i += 4) rect(lit && (i + Math.floor(t * 2) * 4 + 400) % 20 < 12 ? '#fde68a' : '#1e293b', x + i, top + 14, 3, 4);
    rect('#8592a6', x - 1, top - 18, 2, 26);
    if (Math.floor(t * 1.4) % 2) rect('#ef4444', x - 1, top - 20, 3, 3);
  }
  function house(x, w, h, base, col, i, lit, snow, t) {
    rect(col, x, base - h, w, h);
    g.fillStyle = snow ? '#e8f1f8' : '#3f3f46';
    g.beginPath(); g.moveTo(x - 2, base - h); g.lineTo(x + w / 2, base - h - w * 0.45); g.lineTo(x + w + 2, base - h); g.fill();
    for (let wy = base - h + 5; wy < base - 8; wy += 9) for (let wx = x + 3; wx < x + w - 4; wx += 7) {
      const on = lit && hash(i * 31 + wx - x + (wy - base) * 7) > 0.4;
      rect(on ? '#fcd34d' : '#1e293b', wx, wy, 3, 5);
    }
    rect('rgba(0,0,0,.18)', x + w - 3, base - h, 3, h);
    for (let px = x + 2; px < x + w - 2; px += 7) rect('#3f2a1d', px, base, 2, 7);   // påler
  }
  function city(W, hz, lit, snow, t) {
    // åser
    for (const [amp, off, col] of [[34, 0, lit ? '#0d1d38' : '#6c93ad'], [20, 40, lit ? '#0a1730' : '#4f7a86']]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, hz);
      for (let x = 0; x <= W; x += 6) g.lineTo(x, hz - amp * 0.6 - amp * 0.5 * Math.sin((x + off) / 61) - 5 * Math.sin((x + off) / 17));
      g.lineTo(W, hz); g.fill();
    }
    tower(Math.round(W * 0.13), hz - 24, lit, t);
    // Nidarosdomen
    const nx = Math.round(W * 0.42), stone = lit ? '#263a55' : '#7d8d92';
    rect(stone, nx - 22, hz - 48, 44, 40);
    g.fillStyle = stone; g.beginPath(); g.moveTo(nx - 8, hz - 48); g.lineTo(nx, hz - 92); g.lineTo(nx + 8, hz - 48); g.fill();
    for (const sx of [-20, 14]) { rect(stone, nx + sx, hz - 60, 6, 14); g.beginPath(); g.moveTo(nx + sx, hz - 60); g.lineTo(nx + sx + 3, hz - 72); g.lineTo(nx + sx + 6, hz - 60); g.fill(); }
    g.fillStyle = lit ? '#fbbf24' : '#1e293b'; g.beginPath(); g.arc(nx, hz - 36, 5, 0, 7); g.fill();
    // bryggerekka
    for (let x = -4, i = 0; x < W; i++) { const w = 20 + Math.floor(hash(i + 3) * 14), h = 22 + Math.floor(hash(i + 9) * 22); house(x, w, h, hz - 5, HOUSES[i % HOUSES.length], i, lit, snow, t); x += w + 2; }
  }
  // Et monster hopper opp av fjorden med jevne mellomrom
  function jumpers(W, H, hz, t) {
    if (typeof ANIM === 'undefined' || !ANIM || typeof ID === 'undefined') return;
    for (let lane = 0; lane < 2; lane++) {
      const period = 4.6 + lane * 1.7, k = Math.floor(t / period + lane * 0.5), u = (t / period + lane * 0.5) % 1;
      const x = Math.round(W * (0.06 + hash(k * 7 + lane) * 0.4)), y = hz + 40 + lane * 46, id = ID[JUMPERS[(k + lane * 2) % JUMPERS.length]];
      const p = u / 0.36;
      if (p < 1 && id !== undefined) {
        const lift = Math.sin(p * Math.PI) * 58;
        g.save(); g.beginPath(); g.rect(0, 0, W, y + 2); g.clip();
        g.translate(x + p * 26, y - lift + 20); g.rotate((p - 0.5) * 0.7);
        ANIM.monster(g, String(id), 'front', 0, 12, 'idle', t * 1000, 0.8);
        g.restore();
      }
      for (const [at, dx] of [[0.02, 0], [0.34, 26]]) {   // plask ut og inn
        const s = (u - at) / 0.14;
        if (s < 0 || s > 1) continue;
        g.strokeStyle = `rgba(224,242,254,${0.9 * (1 - s)})`; g.lineWidth = 1;
        g.beginPath(); g.ellipse(x + dx, y + 2, 6 + s * 18, 2 + s * 4, 0, 0, 7); g.stroke();
        for (let n = -2; n <= 2; n++) rect('#e0f2fe', x + dx + n * 5 * (0.5 + s), y - Math.sin(s * Math.PI) * (12 - Math.abs(n) * 3), 2, 2);
      }
    }
  }

  window.titleScene = (ctx, now) => {
    const cv = ctx.canvas, W = Math.ceil(cv.width / 2), H = Math.ceil(cv.height / 2);
    if (buf.width !== W || buf.height !== H) { buf.width = W; buf.height = H; }
    const t = still() ? 2 : now / 1000, { phase, snow } = sky(), lit = phase !== 'day', hz = Math.round(H * 0.6);
    const grad = g.createLinearGradient(0, 0, 0, hz); grad.addColorStop(0, SKY[phase][0]); grad.addColorStop(1, SKY[phase][1]);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    if (lit) {
      for (let i = 0; i < 90; i++) if (hash(i) > 0.3) rect(`rgba(255,255,255,${0.35 + 0.55 * Math.abs(Math.sin(t * 0.8 + i))})`, hash(i + 1) * W, hash(i + 2) * hz * 0.7, 1, 1);
      // nordlys
      g.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) for (let x = 0; x < W; x += 3) {
        const y = 26 + b * 15 + Math.sin(x / 43 + t * 0.35 + b * 2) * 12 + Math.sin(x / 19 - t * 0.5) * 4;
        const a = (0.05 + 0.05 * Math.sin(x / 29 + t * 0.7 + b)) * (phase === 'night' ? 1.4 : 0.7);
        if (a <= 0) continue;
        rect(`rgba(52,211,153,${a})`, x, y, 3, 16); rect(`rgba(129,140,248,${a * 0.7})`, x, y - 8, 3, 8);
      }
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#f1f5f9'; g.beginPath(); g.arc(W * 0.3, 30, 9, 0, 7); g.fill();
      g.fillStyle = SKY[phase][0]; g.beginPath(); g.arc(W * 0.3 + 4, 27, 8, 0, 7); g.fill();
    } else {
      g.fillStyle = '#fde68a'; g.beginPath(); g.arc(W * 0.3, 34, 10, 0, 7); g.fill();
      for (let i = 0; i < 4; i++) { const x = ((hash(i + 40) * W + t * (3 + i)) % (W + 80)) - 40, y = 20 + i * 17; rect('rgba(255,255,255,.75)', x, y, 36, 6); rect('rgba(255,255,255,.75)', x + 8, y - 5, 18, 5); }
    }
    city(W, hz, lit, snow, t);
    // fjorden: speiling i bølgende striper
    rect(lit ? '#0a2342' : '#2b7ca6', 0, hz + 2, W, H - hz);
    for (let y = 0; y < H - hz - 2; y += 2) {
      const sy = hz - 6 - y * 1.1;
      if (sy < 0) break;
      const off = Math.sin(y / 5 + t * 2) * (1 + y / 22);
      g.globalAlpha = Math.max(0, 0.42 - y / 260); g.drawImage(buf, 0, sy, W, 2, off, hz + 2 + y, W, 2);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {
      const y = hz + 8 + hash(i + 70) * (H - hz - 10), x = (hash(i + 80) * W + t * (4 + i % 5)) % (W + 20) - 10;
      rect(`rgba(224,242,254,${0.12 + 0.2 * Math.abs(Math.sin(t + i))})`, x, y, 5 + (i % 4) * 2, 1);
    }
    // liten skøyte som tøffer forbi
    const bx = ((t * 7) % (W + 120)) - 60, by = hz + 22 + Math.sin(t * 2) * 1.2;
    rect('#b91c1c', bx, by, 26, 6); rect('#7f1d1d', bx + 3, by + 6, 20, 2); rect('#e7e5e4', bx + 14, by - 8, 9, 8); rect('#1e293b', bx + 16, by - 6, 4, 3); rect('#44403c', bx + 7, by - 14, 2, 14);
    jumpers(W, H, hz, t);
    if (snow) for (let i = 0; i < 90; i++) {
      const x = (hash(i + 100) * W + Math.sin(t + i) * 6 + t * 4 + W) % W, y = (hash(i + 101) * H + t * (9 + i % 13)) % H;
      rect('rgba(255,255,255,.85)', x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 2);
    }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(buf, 0, 0, W * 2, H * 2);
    // Mobil: menyen dekker hele skjermen, så scenen vises også som banner øverst i den
    const b = document.querySelector('.title-banner');
    if (b && b.offsetWidth) { const bx = b.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(buf, 0, 0, W, W / 2, 0, 0, b.width, b.height); }
  };
})();
