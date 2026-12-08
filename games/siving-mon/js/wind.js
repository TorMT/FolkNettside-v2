// Vind i verden (V19): en svak bris pluss vindkast som feier over kartet fra vest mot øst. Trærne bøyer seg (mest i
// toppen, stammen står), gresset legger seg og vindkastene tar med seg løv. Været styrer styrken: tordenvær blåser
// hardest, tåke nesten ingenting. Avslått for dem som har bedt om mindre bevegelse.
const WIND_TREES = new Set(['oak', 'birch', 'small_tree', 'pine']);
const WIND_BY_WEATHER = { thunder: 2.3, rain: 1.6, sleet: 1.6, snow: 1.25, cloudy: 1.15, clear: 1, fog: 0.35 };
const WIND = { t: 0, mult: 1, multAt: -1e9, on: true, leaves: [], last: 0 };

function windAt(mx, my, t = WIND.t) {
  if (!WIND.on) return 0;
  // Bris: svak, langsom bølge. Vindkast: en front som går østover omtrent 8 ruter i sekundet, hvert 18. sekund eller så.
  const breeze = 0.28 * Math.sin(t * 0.9 + mx * 0.15 + my * 0.05) + 0.12;
  const phase = t * 0.35 - mx * 0.045 - my * 0.018, gust = Math.pow(Math.max(0, Math.sin(phase)), 8);
  return (breeze + gust * 1.1) * WIND.mult;
}
function windUpdate(now) {
  WIND.t = now / 1000;
  WIND.on = !(typeof prefersReducedMotion === 'function' && prefersReducedMotion());
  if (now - WIND.multAt > 5000) {
    WIND.multAt = now;
    try { WIND.mult = WIND_BY_WEATHER[typeof currentWeather === 'function' ? currentWeather().kind : 'clear'] ?? 1; } catch { WIND.mult = 1; }
  }
}

// Skjærer tegningen rundt et punkt ved foten: alt over foten forskyves mot høyre i forhold til hvor høyt det er.
function windShear(ctx, baseX, baseY, amount, draw) {
  if (!amount) return draw();
  ctx.save(); ctx.translate(baseX, baseY); ctx.transform(1, 0, -amount, 1, 0, 0); ctx.translate(-baseX, -baseY);
  try { draw(); } finally { ctx.restore(); }
}
// Hvert tre svaier litt i sin egen takt (fra posisjonen), og bøyer seg i vindkastene.
const treeSway = (mx, my) => { const w = windAt(mx, my); return 0.05 * w + 0.035 * Math.sin(WIND.t * 1.7 + mx * 1.3 + my * 0.7) * (0.4 + w); };

// Skogen: samme tegning som terrain.js, men hvert tre skjæres rundt foten
if (typeof drawForest === 'function') {
  drawForest = function (ctx, m, camX, camY, t) {
    const x0 = Math.floor(camX) - 1, y0 = Math.floor(camY) - 1;
    for (let my = y0; my <= y0 + VIEW_H + 3; my++) for (let mx = x0; mx <= x0 + VIEW_W + 2; mx++) {
      if (tileAt(m, mx, my) !== 'T' || mx < 0 || my < 0 || mx >= m.w || my >= m.h) continue;
      const h = thash(mx, my, 9), th = themeAt(m, mx, my);
      const kind = th && th.trees ? th.trees[h % th.trees.length] : h % 9 < 5 ? 'pine' : h % 9 < 8 ? 'oak' : 'birch';
      const i = th && th.tint && kind !== 'pine' ? tintedTree(kind, th.tint, h % 2) : wimg('assets/tiles/' + kind + '.png'); if (!i.complete && !i.getContext || i.naturalWidth === 0) continue;
      const sc = 1.3 + (h >>> 5) % 3 * 0.08, w = 32 * sc, ox = ((h >>> 9) % 7) - 3;
      const px = (mx - camX) * TILE + 16 - w / 2 + ox, py = (my - camY) * TILE + TILE - w + 2;
      const sway = treeSway(mx, my) * (kind === 'pine' ? 0.7 : 1);
      ctx.fillStyle = 'rgba(20,50,20,0.25)'; ctx.beginPath(); ctx.ellipse(px + w / 2 + sway * 10, py + w - 3, w * 0.32, 5, 0, 0, 7); ctx.fill();
      windShear(ctx, Math.round(px + w / 2), Math.round(py + w - 4), sway, () => ctx.drawImage(i, 0, 0, 32, 32, Math.round(px), Math.round(py), Math.round(w), Math.round(w)));
    }
  };
}
// Enkeltstående trær (pynt-objekter) svaier også
if (typeof drawObject === 'function') {
  const _drawObject = drawObject;
  drawObject = function (ctx, m, o, px, py, ms, t) {
    if (o && o.type === 'deco' && WIND_TREES.has(o.img) && WIND.on) return windShear(ctx, px + TILE / 2, py + TILE, treeSway(o.x, o.y), () => _drawObject(ctx, m, o, px, py, ms, t));
    return _drawObject(ctx, m, o, px, py, ms, t);
  };
}

// Løv i vindkastene: blåser inn fra venstre over utendørskartet når kastet er sterkt
function windLeaves(ctx, m, player, now) {
  // Løvet lever i verdenskoordinater (piksler i kartet), så det ligger fast i verden når du går.
  const W = VIEW_W * TILE, H = VIEW_H * TILE, dt = Math.min(0.05, WIND.last ? (now - WIND.last) / 1000 : 0); WIND.last = now;
  const outdoor = m && (m.id === 'trondheim' || m.outdoor);
  if (!WIND.on || !outdoor) { WIND.leaves.length = 0; return; }
  const fx = player.x + (player.ox || 0) / TILE, fy = player.y + (player.oy || 0) / TILE;
  const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
  const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
  const ox = camX * TILE, oy = camY * TILE;
  WIND.leaves = WIND.leaves.filter(l => l.map === m.id);
  const g = windAt(player.x, player.y), th = typeof themeAt === 'function' ? themeAt(m, player.x, player.y) : null;
  const winter = th && th.snow;
  if (g > 0.55 && WIND.leaves.length < 40 && Math.random() < (g - 0.45) * 0.9) {
    const col = winter ? ['#f8fafc', '#e2e8f0'] : th && th.tint ? ['#d97706', '#b45309', '#dc2626', '#facc15'] : ['#65a30d', '#84cc16', '#a3e635', '#ca8a04'];
    WIND.leaves.push({ x: ox - 10, y: oy + Math.random() * H * 0.9, vx: 90 + Math.random() * 90, vy: (Math.random() - .3) * 30, ph: Math.random() * 7, s: 2 + Math.random() * 2, c: col[Math.floor(Math.random() * col.length)], life: 0, map: m.id });
  }
  ctx.save();
  for (const l of WIND.leaves) {
    l.life += dt; const w = windAt(l.x / TILE, l.y / TILE);
    l.x += l.vx * (0.4 + w) * dt; l.y += (l.vy + Math.sin(WIND.t * 4 + l.ph) * 26) * dt;
    ctx.globalAlpha = Math.min(1, l.life * 3) * 0.9; ctx.fillStyle = l.c;
    ctx.save(); ctx.translate(l.x - ox, l.y - oy); ctx.rotate(Math.sin(WIND.t * 5 + l.ph) * 1.3);
    ctx.fillRect(-l.s, -1, l.s * 2, 2.5); ctx.fillRect(-1, -l.s / 2, 2, l.s); ctx.restore();
  }
  ctx.restore();
  WIND.leaves = WIND.leaves.filter(l => l.x - ox < W + 20 && l.x - ox > -W && l.y - oy > -H && l.y - oy < H * 2);
}
if (typeof drawWorld === 'function') {
  const _drawWorld = drawWorld;
  drawWorld = function (ctx, m, player) {
    const now = performance.now(); windUpdate(now);
    _drawWorld(ctx, m, player);
    windLeaves(ctx, m, player, now);
  };
}
