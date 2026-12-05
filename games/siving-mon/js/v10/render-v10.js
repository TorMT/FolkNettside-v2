// FolkNettside: tegner V10-punktene (ikke-blokkerende infotavler, utsikt osv.) på bakkelaget, rett etter merkene.
// Bruker V9-ikonet «notice» i halv størrelse. Påvirker ikke kollisjon. Dragvoll-punkter vises når de kan brukes.
const V10_RENDER = (() => {
  const old = drawMarks;
  drawMarks = function (ctx, m, camX, camY, t) {
    old(ctx, m, camX, camY, t);
    if (m.id !== 'trondheim') return;
    for (const pt of V10_MAP.points.values()) {
      const [x, y] = pt.pos;
      if (!V10_MAP.pointAt(m, x, y)) continue;
      const px = Math.round((x - camX) * TILE), py = Math.round((y - camY) * TILE);
      if (px < -TILE || py < -TILE || px > ctx.canvas.width || py > ctx.canvas.height) continue;
      const bob = Math.round(Math.sin((t || 0) * 3 + x) * 1.5);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 27, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
      if (!blit(ctx, 'assets/tiles/v9_notice.png', 0, 0, 32, 32, px + 8, py + 6 + bob, 16, 16)) {
        ctx.fillStyle = '#fde68a'; ctx.fillRect(px + 12, py + 10 + bob, 8, 10); ctx.fillStyle = '#92400e'; ctx.fillRect(px + 15, py + 20 + bob, 2, 6);
      }
    }
  };
  return true;
})();
