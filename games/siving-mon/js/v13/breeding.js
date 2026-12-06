// V13: avl hos Mars og Lille, og personligheter. To monstre fra samme avlsgruppe i campervanen gir et egg etter en stund.
// Egget klekkes etter skritt og gir grunnformen i mors familie (første plass). Spesielle linjer (vær, TISK, bytte) avles
// ikke fram: de har egne grupper, og arter som bare finnes via spesialutvikling er utelatt. Personlighet er bare kosmetisk.
const V13_BREED = { eggSteps: 600, hatchSteps: 1800, maxEggs: 3 };
(() => {
  const famOf = sp => V13.family[sp] || sp;
  const groupOf = sp => V13.groups[famOf(sp)];
  const special = sp => typeof EVO_RULES !== 'undefined' && EVO_RULES.some(r => r.target === sp && r.event !== 'level');
  const canBreed = (a, b) => a && b && groupOf(a.species) && groupOf(a.species) === groupOf(b.species) && !special(famOf(a.species)) && SPECIES[famOf(a.species)];
  const eggs = () => (game.save.eggs ||= []);
  const baseDayStep = daycareStep;
  daycareStep = function () {
    baseDayStep();
    const s = game.save, d = s.daycare;
    if (d && d.slots.length === 2 && canBreed(d.slots[0].mon, d.slots[1].mon) && !d.egg) {
      d.eggSteps = (d.eggSteps || 0) + 1;
      if (d.eggSteps >= V13_BREED.eggSteps) { d.egg = { species: famOf(d.slots[0].mon.species), shiny: d.slots.some(sl => sl.mon.shiny), hidden: d.slots.some(sl => sl.mon.hiddenAbility) }; d.eggSteps = 0; }
    }
    for (const e of eggs()) {
      e.steps = (e.steps || 0) + 1;
      if (e.steps === Math.floor(V13_BREED.hatchSteps * 0.6)) toast('Egget beveger seg litt …');
    }
    const ready = eggs().find(e => e.steps >= V13_BREED.hatchSteps);
    if (ready && !game.busy) setTimeout(() => hatch(ready), 0);
  };
  async function hatch(e) {
    const list = eggs(); if (!list.includes(e) || game.busy) return;
    list.splice(list.indexOf(e), 1);
    const mon = createMon(e.species, 1, game.save.name);
    if (e.shiny && Math.random() < 1 / 64) mon.shiny = true;
    if (e.hidden && Math.random() < 0.5) mon.hiddenAbility = true;
    await withBusy(async () => { Sound.sfx('evolve'); await UI.say('Hæ? Egget klekker!'); game.addMon(mon); await UI.say(`Et ${SPECIES[mon.species].name} kom ut av egget!`); });
    if (typeof unlockAchievement === 'function') unlockAchievement('egg');
    game.autosave();
  }
  const baseCamper = E.camper;
  E.camper = async (G, o) => {
    const d = daycare();
    if (d.egg) {
      await G.scene([['Lille', 'Du! Vi fant et egg ved bobilen i dag. Vi aner ikke hvor det kom fra. Eller, vi har en anelse.']]);
      if (eggs().length >= V13_BREED.maxEggs) await G.scene([['Mars', 'Men du bærer allerede på tre egg. Kom tilbake når ett har klekket.']]);
      else if (await G.yes('Vil du ta med deg egget?')) { eggs().push({ species: d.egg.species, shiny: d.egg.shiny, hidden: d.egg.hidden, steps: 0 }); d.egg = null; Sound.sfx('confirm'); await G.say('Du fikk et egg. Det klekker når du har gått en god stund.'); game.autosave(); }
    } else if (d.slots.length === 2 && !canBreed(d.slots[0].mon, d.slots[1].mon) && G.flag('v8_camper_met') && Math.random() < 0.5) {
      await G.scene([['Mars', 'De to er gode venner, men de er ikke av samme slag. Det blir nok ikke noe egg av det.']]);
    }
    return baseCamper(G, o);
  };

  // ---------- personlighet (kosmetisk) ----------
  const hash = str => { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  window.monPersonality = mon => V13.presets[hash(mon.uid || mon.species) % V13.presets.length];
  const EMOTE = { curious: '?', lazy: 'z', energetic: '♪', shy: '…', social: '♥', hungry: '!', adventurous: '★', loyal: '♥' };
  const bubble = { text: null, until: 0, next: 0 }, region = { last: null };
  let idleSince = performance.now(), lastPos = '';
  function react(now) {
    const s = game.save, mon = typeof followerMon === 'function' && followerMon(); if (!mon || now < bubble.next) return;
    const p = monPersonality(mon).id, m = curMap(), pos = s.map + s.x + ',' + s.y;
    if (pos !== lastPos) { idleSince = now; lastPos = pos; }
    const near = (f, r = 2) => Object.values(m.objects).some(o => Math.abs(o.x - s.x) + Math.abs(o.y - s.y) <= r && f(o));
    const reg = m.id === OW ? regionAt(m, s.x, s.y) : m.id, newArea = reg !== region.last; region.last = reg;
    let show = false;
    if (p === 'curious') show = near(o => ['thing', 'sign', 'item'].includes(o.type), 1);
    else if (p === 'lazy' || p === 'loyal') show = now - idleSince > 5000;
    else if (p === 'energetic') show = !!game.run && Math.random() < 0.05;
    else if (p === 'shy' || p === 'social') show = near(o => o.type === 'npc');
    else if (p === 'hungry') show = near(o => o.type === 'warp' && /rapido|shop|kiosk/.test(o.event || o.key || ''), 3);
    else if (p === 'adventurous') show = newArea;
    if (show) { bubble.text = EMOTE[p]; bubble.until = now + 1600; bubble.next = now + 9000; }
  }
  const baseFollower = drawFollower;
  drawFollower = function (ctx, px, py, f, t) {
    baseFollower(ctx, px, py, f, t);
    const now = performance.now(); react(now);
    if (bubble.text && now < bubble.until) {
      const y = py - 6 - Math.sin(Math.min(1, (bubble.until - now) / 300) * Math.PI / 2) * 4;
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px + 16, y - 14, 16, 14, 4) : ctx.rect(px + 16, y - 14, 16, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(bubble.text, px + 24, y - 3); ctx.lineWidth = 1;
    }
  };
})();
