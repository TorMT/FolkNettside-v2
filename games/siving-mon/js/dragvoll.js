// Dragvoll bygget om etter det ekte universitetssenteret (Henning Larsen): bygningene ligger langs glassoverbygde gågater.
// Alt som sto her før (trenere, folk, ting, dører) flyttes til nye plasser, så historien og lagringer virker som før.
(function () {
  const X0 = 144, X1 = 183, Y0 = 83, Y1 = 146, GATE_Y = 82, GATE = [164, 167];
  TILES.G = { color: '#d9ccb4', walk: true };   // gulvet i glassgata
  const inRect = (x, y) => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;

  // ---------- Bygningene: [x, y, b, h, stil, nummer, navn] ----------
  const BLOCKS = [
    [151, 93, 11, 7, 'rod', '1', 'Bygg 1'], [169, 93, 11, 7, 'gul', '2', 'Bygg 2'],
    [151, 106, 11, 10, 'bla', '5', 'Bygg 5 · Sit'], [169, 106, 11, 10, 'bib', '8', 'Biblioteket'],
    [151, 122, 11, 8, 'gronn', '7', 'Bygg 7 · Akademika'], [169, 122, 11, 8, 'rod', '9', 'Bygg 9'],
    [148, 134, 13, 8, 'idrett', '', 'Idrettssenteret'], [169, 135, 8, 6, 'gard', '', 'Dragvoll gård'],
  ];
  const ACC = { rod: '#b4473a', gul: '#d8a32b', bla: '#3b6ea8', gronn: '#3f7d55', bib: '#6d28d9' };

  // ---------- Fasadene (tegnet i halv oppløsning, som resten av byen) ----------
  const cache = {};
  function paint(style, num, w, h) {
    const key = `${style}|${num}|${w}|${h}`;
    if (cache[key]) return cache[key];
    const roofH = style === 'idrett' ? 16 : style === 'gard' ? 18 : 12, W = w * 16, H = h * 16 + roofH, door = Math.floor(w / 2) * 16;
    const cv = document.createElement('canvas'); cv.width = W + 2; cv.height = H + 2;
    const c = cv.getContext('2d'), R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x + 1, y + 1, ww, hh); };
    if (style === 'gard') {
      R(0, roofH, W, H - roofH, '#9f2f28'); for (let x = 3; x < W; x += 5) R(x, roofH, 1, H - roofH, '#8a2721');
      for (let i = 0; i < roofH; i++) R(Math.max(0, (roofH - i) * 1.5 | 0), i, W - 2 * Math.max(0, (roofH - i) * 1.5 | 0), 1, i % 4 ? '#3f3f46' : '#52525b');
      R(0, roofH, W, 2, '#f8fafc'); R(0, roofH, 2, H - roofH, '#f8fafc'); R(W - 2, roofH, 2, H - roofH, '#f8fafc');
      for (let x = 10; x < W - 18; x += 24) if (Math.abs(x - door) > 18) { R(x, roofH + 12, 12, 14, '#f8fafc'); R(x + 2, roofH + 14, 8, 10, '#7dd3fc'); R(x + 5, roofH + 14, 2, 10, '#f8fafc'); }
      R(door - 4, H - 26, 24, 26, '#f8fafc'); R(door - 2, H - 24, 20, 24, '#7f1d1d'); c.strokeStyle = '#f8fafc'; c.beginPath(); c.moveTo(door - 1, H - 22); c.lineTo(door + 18, H); c.moveTo(door + 18, H - 22); c.lineTo(door - 1, H); c.stroke();
    } else if (style === 'idrett') {
      for (let i = 0; i < roofH; i++) { const inset = Math.round((1 - Math.sin((i + 1) / roofH * Math.PI / 2)) * W * .22); R(inset, i, W - inset * 2, 1, i % 3 ? '#64748b' : '#94a3b8'); }
      R(0, roofH, W, H - roofH, '#cbd5e1'); R(0, roofH, W, 3, '#1f2937');
      R(6, roofH + 10, W - 12, 28, '#1e3a5f'); for (let x = 8; x < W - 10; x += 12) { R(x, roofH + 12, 9, 24, '#60a5fa'); R(x, roofH + 12, 9, 5, '#bfdbfe'); }
      R(door - 6, H - 24, 28, 24, '#334155'); R(door - 3, H - 21, 10, 21, '#93c5fd'); R(door + 9, H - 21, 10, 21, '#93c5fd'); R(door - 10, H - 28, 36, 5, '#dc2626');
      for (let x = 10; x < W - 10; x += 16) if (Math.abs(x - door) > 24) R(x, H - 18, 8, 10, '#475569');
    } else {
      const acc = ACC[style];
      // flatt tak med overlys
      R(0, 0, W, roofH, '#4b5563'); R(2, 2, W - 4, roofH - 4, '#6b7280');
      for (let x = 10; x < W - 16; x += 26) { R(x, 3, 16, 6, '#1f2937'); R(x + 1, 4, 14, 3, '#a5d8f3'); }
      // lys betong med båndvinduer i hver etasje
      R(0, roofH, W, H - roofH, '#d8d0c2'); R(0, roofH, W, 3, '#374151'); R(0, H - 4, W, 4, '#8a8378');
      for (let y = roofH + 8; y < H - 34; y += 22) {
        R(3, y - 2, W - 6, 2, '#efe9dd'); R(3, y, W - 6, 11, '#334155');
        for (let x = 5; x < W - 8; x += 9) { R(x, y + 1, 7, 9, (x + y) % 5 ? '#7fb8dd' : '#fde68a'); R(x, y + 1, 7, 2, 'rgba(255,255,255,.55)'); }
        R(3, y + 11, W - 6, 2, '#b8b0a1');
      }
      // farget søyle med byggnummer
      R(8, roofH + 3, 18, H - roofH - 7, acc); R(8, roofH + 3, 3, H - roofH - 7, 'rgba(255,255,255,.25)');
      // inngang med baldakin
      R(door - 8, H - 26, 32, 4, acc); R(door - 4, H - 22, 24, 22, '#1f2937'); R(door - 2, H - 20, 9, 20, '#bae6fd'); R(door + 9, H - 20, 9, 20, '#bae6fd');
      for (let x = 34; x < W - 14; x += 14) if (Math.abs(x + 4 - door - 8) > 24) { R(x, H - 24, 10, 16, '#334155'); R(x + 1, H - 23, 8, 14, '#93c5e8'); }
      c.fillStyle = '#fff'; c.font = 'bold 13px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(num, 18, roofH + 14);
    }
    return (cache[key] = cv);
  }
  if (typeof genFacade === 'function') {
    const _gen = genFacade;
    genFacade = function (src, w, h, ...rest) {
      const m = /^buildings\/dv_(\w+?)_(\w*)\.png$/.exec(src);
      return m ? paint(m[1], m[2], w, h) : _gen(src, w, h, ...rest);
    };
  }

  // ---------- Gategulv og glasstak ----------
  if (typeof drawTerrain === 'function') {
    const _terr = drawTerrain;
    drawTerrain = function (ctx, m, ch, px, py, mx, my, t) {
      if (ch !== 'G') return _terr(ctx, m, ch, px, py, mx, my, t);
      ctx.fillStyle = '#d9ccb4'; ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#cbbb9d'; ctx.fillRect(px, py + 15, TILE, 1); ctx.fillRect(px, py + 31, TILE, 1);
      ctx.fillRect(px + (my % 2 ? 8 : 24), py, 1, 16); ctx.fillRect(px + (my % 2 ? 24 : 8), py + 16, 1, 16);
      if (mx % 7 === 0 && my % 5 === 0) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px + 4, py + 4, 20, 2); }
      return true;
    };
  }
  if (typeof drawOverhead === 'function') {
    const _over = drawOverhead;
    drawOverhead = function (ctx, m, camX, camY, t) {
      for (const o of m.over) {
        if (o.kind !== 'glass_v' && o.kind !== 'glass_h') continue;
        const v = o.kind === 'glass_v', px = (o.x - camX) * TILE, py = (o.y - camY) * TILE, w = o.w * TILE, h = o.h * TILE;
        ctx.fillStyle = 'rgba(186,230,253,.10)'; ctx.fillRect(px, py, w, h);
        ctx.fillStyle = 'rgba(71,85,105,.75)';
        if (v) { ctx.fillRect(px - 3, py, 4, h); ctx.fillRect(px + w - 1, py, 4, h); } else { ctx.fillRect(px, py - 3, w, 4); ctx.fillRect(px, py + h - 1, w, 4); }
        // sperrene: en møne midt i gata og buer på tvers
        ctx.strokeStyle = 'rgba(100,116,139,.55)'; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 1; i < (v ? o.h : o.w); i += 3) {
          if (v) { const y = py + i * TILE; ctx.moveTo(px, y); ctx.lineTo(px + w / 2, y - 12); ctx.lineTo(px + w, y); }
          else { const x = px + i * TILE; ctx.moveTo(x, py); ctx.lineTo(x + 12, py + h / 2); ctx.lineTo(x, py + h); }
        }
        if (v) { ctx.moveTo(px + w / 2, py - 12); ctx.lineTo(px + w / 2, py + h - 12); } else { ctx.moveTo(px + 12, py + h / 2); ctx.lineTo(px + w + 12, py + h / 2); }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.13)';   // glimt i glasset
        const k = ((t * 26) % 260);
        for (let s = k; s < (v ? h : w); s += 260) { if (v) ctx.fillRect(px + 8, py + s, w - 16, 5); else ctx.fillRect(px + s, py + 6, 5, h - 12); }
      }
      _over(ctx, m, camX, camY, t);
    };
  }

  // ---------- Kartet ----------
  const MOVE = {
    dragvoll_hjelper: [165, 88], drag_protest: [165, 95], creative_drag_ukjent: [147, 101], drag_socio: [156, 102], drag_source: [175, 102],
    drag_debate: [181, 111], drag_phil: [147, 113], drag_master: [155, 118], drag_political: [174, 118], drag_library: [165, 127], dragvoll_retur1: [165, 139],
  };
  const V8D = { dragvoll_hjelper: [164, 108], fictional_meeting_minutes: [167, 110], mg_debate: [163, 121], protest_1: [159, 103] };
  const SPARE = [[167, 92], [158, 101], [178, 103], [163, 99], [149, 117], [182, 119], [153, 131], [177, 132], [167, 134], [163, 143], [157, 144], [172, 144], [181, 130], [146, 130], [171, 102], [160, 118]];

  (MAP_DEFS.trondheim.after ||= []).push(m => {
    const keep = [];
    for (const [k, o] of Object.entries(m.objects)) {
      if (!inRect(o.x, o.y)) continue;
      delete m.objects[k];
      if (o.type !== 'deco') keep.push(o);
    }
    m.facades = m.facades.filter(f => !inRect(f.x, f.y));
    m.labels = m.labels.filter(l => !inRect(l.x, l.y));
    if (m.marks) for (const k of [...m.marks.keys()]) { const [x, y] = k.split(',').map(Number); if (inRect(x, y)) m.marks.delete(k); }
    const fill = (x, y, w, h, ch) => m.fill(x, y, w, h, ch);
    // skogkanten rundt, så man bare kommer inn gjennom bommen i nord
    fill(X0 - 1, GATE_Y, X1 - X0 + 4, Y1 - GATE_Y + 2, 'T'); fill(GATE[0], GATE_Y, GATE[1] - GATE[0] + 1, 1, '.');
    fill(X0, Y0, X1 - X0 + 1, Y1 - Y0 + 1, 'g');
    // plasser og gangveier
    fill(156, 83, 21, 7, 'q'); fill(150, 100, 31, 1, 'q'); fill(150, 116, 31, 1, 'q'); fill(150, 130, 31, 3, 'q');
    fill(149, 90, 2, 42, 'q'); fill(180, 90, 2, 46, 'q'); fill(154, 142, 27, 2, 'q'); fill(165, 133, 2, 9, 'q');
    // glassgatene
    fill(163, 90, 5, 43, 'G'); fill(150, 101, 31, 3, 'G'); fill(150, 117, 31, 3, 'G');
    m.overhead(163, 90, 5, 11, 'glass_v'); m.overhead(163, 104, 5, 13, 'glass_v'); m.overhead(163, 120, 5, 13, 'glass_v');
    m.overhead(150, 101, 31, 3, 'glass_h'); m.overhead(150, 117, 31, 3, 'glass_h');
    // skyggekratt i utkanten
    fill(144, 92, 4, 34, 'm'); fill(145, 84, 9, 6, 'm'); fill(182, 90, 2, 40, 'm'); fill(146, 143, 7, 4, 'm'); fill(174, 144, 9, 3, 'm'); fill(178, 84, 5, 5, 'm');

    for (const [x, y, w, h, style, num, name] of BLOCKS) {
      fill(x, y, w, h, 'B');
      m.facades.push({ x, y, w, h, src: `buildings/dv_${style}_${num}.png` });
      m.label(x, y, w, name, '#ede9fe');
    }
    // dører
    const door = (x, y, o) => { m.set(x, y, ':'); m.objects[x + ',' + y] = Object.assign(o, { x, y }); };
    door(156, 115, { type: 'warp', door: true, event: 'shop', shop: 'glos' });
    door(156, 129, { type: 'warp', door: true, event: 'shop', shop: 'glos' });
    const lib = keep.find(o => o.to === 'base1'), old = keep.find(o => o.to === 'bibkrypt'), rap = keep.find(o => o.event === 'rapido');
    if (lib) { door(174, 115, lib); m.anchors.base = { x: 174, y: 116 }; }
    if (rap) {
      fill(157, 84, 4, 3, 'B'); door(159, 86, rap); m.anchors.rapido_dragvoll = { x: 159, y: 87 };
      m.facades.push({ x: 157, y: 84, w: 4, h: 3, src: facadeFor('RAPIDO') }); m.label(157, 84, 4, 'RAPIDO', '#fecaca');
    }
    if (old) {
      fill(177, 136, 6, 4, 'B'); door(180, 139, old); m.anchors.bibkrypt = { x: 180, y: 140 };
      m.facades.push({ x: 177, y: 136, w: 6, h: 4, src: facadeFor('Det gamle biblioteket') }); m.label(177, 136, 6, 'Det gamle biblioteket');
    }
    // folk og ting på nye plasser
    let spare = 0;
    for (const o of keep) {
      if (o === lib || o === old || o === rap || o.y < Y0) continue;
      const v8 = typeof o.talk === 'string' && /^v8d:(\w+)@dragvoll/.exec(o.talk);
      const to = (v8 && V8D[v8[1]]) || MOVE[o.trainer] || MOVE[o.talk] || SPARE[spare++];
      if (!to) continue;
      [o.x, o.y] = to; m.objects[o.x + ',' + o.y] = o;
    }
    // pynt
    const deco = (x, y, img) => { if (!m.objects[x + ',' + y]) m.deco(x, y, img); };
    for (let y = 92; y <= 128; y += 6) { deco(162, y, 'lamp'); deco(168, y, 'lamp'); }
    for (const x of [153, 157, 173, 177]) { deco(x, 104, 'bench'); deco(x, 120, 'flowerbed'); deco(x, 91, 'birch'); }
    for (const x of [157, 160, 170, 173]) deco(x, 89, 'bicycle');
    for (const [x, y] of [[154, 144], [161, 145], [168, 145], [183, 143], [145, 133], [147, 138], [183, 133], [172, 85], [175, 87]]) deco(x, y, 'oak');
    m.sign(162, 89, 'DRAGVOLL universitetssenter. Følg glassgata. Bygg 8: bibliotek. Bygg 5: Sit. Idrettssenteret ligger i sør.');
    m.sign(168, 116, 'BYGG 8 · BIBLIOTEKET. Stille sone. Også i kjelleren, påstår noen.');
    m.label(161, 90, 9, 'DRAGVOLL', '#c4b5fd');
    for (const z of m.zones) if (z.table === 'dragvoll_ytre' && z.y >= GATE_Y) Object.assign(z, { x: X0, y: Y0, w: X1 - X0 + 1, h: Y1 - Y0 + 1 });
  });
  if (typeof V8D_PLACES !== 'undefined') for (const [k, [x, y]] of Object.entries(V8D)) if (V8D_PLACES[k + '@dragvoll']) V8D_PLACES[k + '@dragvoll'] = ['trondheim', x, y];
  const reg = OW_REGIONS.find(r => r[0] === 'dragvoll');
  if (reg) reg.splice(1, 4, X0, GATE_Y, X1 - X0 + 1, Y1 - GATE_Y + 1);

  // Lagringer fra før ombyggingen: står du (eller din siste RAPIDO) inne i det som nå er vegg, flyttes du til Dragvoll-RAPIDO.
  const timer = setInterval(() => {
    const s = game.save;
    if (!s || game.busy) return;
    if (s.flags.dragvoll_v2) return;
    const m = getMap('trondheim'), home = m.anchors.rapido_dragvoll;
    for (const pos of [s, s.respawn]) {
      if (pos && pos.map === 'trondheim' && inRect(pos.x, pos.y) && !walkable(m, pos.x, pos.y)) { pos.x = home.x; pos.y = home.y; if (pos === s) s.lvl = 0; }
    }
    s.flags.dragvoll_v2 = true;
  }, 500);
  if (timer.unref) timer.unref();
})();
