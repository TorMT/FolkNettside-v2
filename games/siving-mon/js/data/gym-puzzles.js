// Prøvegåtene (gym 1–8): logikk, tilstand og animasjon. Kartene står i js/data/maps.js.
// All tilstand ligger i kartets vanlige mapState (sw/slots/crates/seq), så lagring og nullstilling fungerer som før.
// Animasjonene er rene tegneeffekter (GYM_FX) og påvirker aldri kollisjon eller tilstand.
const GYM_FX = [];
function gymFx(map, x, y, kind, dur = 900) { GYM_FX.push({ map, x, y, kind, t0: performance.now(), dur }); }
const gymSleep = ms => new Promise(r => (typeof setTimeout === 'function' ? setTimeout(r, typeof prefersReducedMotion === 'function' && prefersReducedMotion() ? 0 : ms) : r()));
const gymSfx = id => { if (typeof Sound !== 'undefined') Sound.sfx(id); };
const gymSave = () => { if (typeof game !== 'undefined' && game.autosave) game.autosave(); };

// ---------- Hav-prøven: sluser med ulik størrelse ----------
const BASSENG = { cap: [3, 2, 4], start: [3, 2, 1] };
const bassengLvl = (ms, n) => (ms.seq['lvl' + n] ?? BASSENG.start[n - 1]);
const GYM_ANIM = { basseng: null };
const bassengTekst = ms => [1, 2, 3].map(n => `Sluse ${n}: ${bassengLvl(ms, n)}/${BASSENG.cap[n - 1]}`).join(' · ');
E.basseng_spak = async (G, o) => {
  const ms = mapState('havbasseng'), n = o.n, have = bassengLvl(ms, n);
  if (!have) return G.say(`Sluse ${n} er allerede tom. ${bassengTekst(ms)}`);
  const room = n < 3 ? BASSENG.cap[n] - bassengLvl(ms, n + 1) : Infinity, move = Math.min(have, room);
  gymFx('havbasseng', o.x, o.y, 'pull', 500);
  if (!move) { gymSfx('cancel'); gymFx('havbasseng', [0, 6, 8, 10][n], 2, 'splash', 600); return G.say(`Ventilen rikker seg ikke: sluse ${n + 1} er full. ${bassengTekst(ms)}`); }
  const from = [1, 2, 3].map(k => bassengLvl(ms, k));
  ms.seq['lvl' + n] = have - move; if (n < 3) ms.seq['lvl' + (n + 1)] = bassengLvl(ms, n + 1) + move;
  GYM_ANIM.basseng = { from, to: [1, 2, 3].map(k => bassengLvl(ms, k)), t0: performance.now(), dur: 900 };
  gymFx('havbasseng', [0, 6, 8, 10][n], 2, 'splash', 900); gymSfx('menu');
  await gymSleep(700);
  await G.say(`Klunk! ${move} enhet${move > 1 ? 'er' : ''} vann renner fra sluse ${n} ${n < 3 ? 'inn i sluse ' + (n + 1) : 'ut i fjorden'}${move < have ? ' (resten får ikke plass)' : ''}.`);
  await G.say(bassengTekst(ms));
  if ([1, 2, 3].every(k => !bassengLvl(ms, k))) { gymSfx('confirm'); for (const x of [6, 8, 10]) gymFx('havbasseng', x, 2, 'sparkle', 1400); await G.say('Alle slusene er tomme. Modellskipet glir fram, og veien til prøvelederen er åpen!'); }
  gymSave();
};
E.basseng_fyll = async G => {
  const ms = mapState('havbasseng');
  if ([1, 2, 3].every(k => bassengLvl(ms, k) === BASSENG.start[k - 1])) return G.say('Slusene står allerede slik de startet.');
  if (!await G.yes('Vil du sette alle slusene tilbake og begynne på nytt?')) return;
  const from = [1, 2, 3].map(k => bassengLvl(ms, k));
  for (const k of [1, 2, 3]) delete ms.seq['lvl' + k];
  GYM_ANIM.basseng = { from, to: BASSENG.start.slice(), t0: performance.now(), dur: 900 };
  gymSfx('cancel'); await G.say('Hjulet knirker, og slusene fylles opp igjen.'); gymSave();
};

// ---------- Kjemi-prøven: ventiler med rekkefølgeregler ----------
E.hc_ventil = async (G, o) => {
  const sw = mapState('hc_lab').sw, g = o.group, opening = !sw[g];
  const nodstopp = async why => { for (const k of ['v0', 'v1', 'v2', 'v3']) sw[k] = false; gymSfx('hit'); gymFx('hc_lab', 7, 2, 'steam', 1600); await gymSleep(400); await G.say(`NØDSTOPP! ${why} Alle ventilene stenges automatisk.`); gymSave(); };
  gymFx('hc_lab', o.x, o.y, 'pull', 500);
  if (opening && g === 'v0' && !sw.v3) return nodstopp('Syre uten lufting ga overtrykk i reaktoren.');
  if (opening && g === 'v2' && !sw.v0) return nodstopp('Base uten syre i reaktoren felte ut et salt som tettet røret.');
  if (!opening && g === 'v3' && sw.v0) return nodstopp('Luftinga ble stengt mens syra sto på.');
  sw[g] = opening; gymSfx('menu');
  if ((g === 'v0' || g === 'v2') && opening && sw.v0 && sw.v2 && sw.v1) { sw[g] = false; return nodstopp('Kjølevannet sto på da nøytraliseringen startet, og reaksjonen stoppet opp.'); }
  if (g === 'v1' && opening && sw.v0 && sw.v2) { sw[g] = false; return nodstopp('Kjølevann midt i nøytraliseringen stoppet reaksjonen.'); }
  await G.say(`Ventil ${o.label}: ${sw[g] ? 'åpen' : 'stengt'}.`);
  if (sw.v0 && !sw.v1 && sw.v2 && sw.v3) { gymSfx('confirm'); gymFx('hc_lab', 7, 2, 'sparkle', 1600); await G.say('Reaktoren bobler jevnt, og alle lampene står på grønt. Reaktordøra glir opp!'); }
  gymSave();
};

// ---------- Stål-prøven: tannhjul med riktig utveksling ----------
const smorMs = () => mapState('smor_gym');
const smorHave = t => !!smorMs().seq['have' + t];
const smorAxle = i => smorMs().seq['axle' + i] || 0;
const smorFree = () => [12, 24, 36, 48].filter(t => smorHave(t) && ![0, 1, 2].some(i => smorAxle(i) === t));
const smorRatio = () => smorAxle(2) / smorAxle(0);
E.smor_hjul = async (G, o) => {
  const ms = smorMs(); if (ms.seq['have' + o.teeth]) return;
  ms.seq['have' + o.teeth] = 1; gymSfx('confirm'); gymFx('smor_gym', o.x, o.y, 'sparkle', 700);
  await G.say(`Du fant et tannhjul med ${o.teeth} tenner.`); gymSave();
};
E.smor_aksel = async (G, o) => {
  const ms = smorMs(), cur = smorAxle(o.axle), free = smorFree();
  const name = ['Aksel 1 (motoren)', 'Aksel 2 (mellomhjul)', 'Aksel 3 (porten)'][o.axle];
  if (cur) {
    const i = await G.choose(`${name}: tannhjul med ${cur} tenner.`, ['Ta det av', ...free.map(t => `Bytt til ${t} tenner`), 'La det stå']);
    if (i === 0) { ms.seq['axle' + o.axle] = 0; gymSfx('cancel'); }
    else if (i > 0 && i <= free.length) { ms.seq['axle' + o.axle] = free[i - 1]; gymSfx('menu'); }
    else return;
  } else {
    if (!free.length) return G.say(`${name} er tom. Finn tannhjul i hallen.`);
    const i = await G.choose(`${name}: hvilket tannhjul vil du sette på?`, [...free.map(t => `${t} tenner`), 'Avbryt']);
    if (i < 0 || i >= free.length) return;
    ms.seq['axle' + o.axle] = free[i]; gymSfx('menu'); gymFx('smor_gym', o.x, o.y, 'dust', 500);
  }
  gymSave();
  if ([0, 1, 2].every(i => smorAxle(i))) {
    const r = smorRatio();
    if (r === 4) { gymSfx('confirm'); gymFx('smor_gym', 7, 2, 'sparkle', 1600); await G.say('Motoren starter. Utvekslingen er 4:1, og porten løfter seg sakte og stødig!'); }
    else await G.say(`Motoren starter, men utvekslingen er ${r >= 1 ? r.toFixed(r % 1 ? 1 : 0).replace('.', ',') + ':1' : '1:' + (1 / r).toFixed(0)}. Porten må gå fire ganger saktere enn motoren.`);
  }
};

// ---------- Strøm-prøven: strømskinner ----------
const BELT_FLIP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const beltDir = (ms, o) => (ms.sw[o.group] ? BELT_FLIP[o.dir] : o.dir);
E.omega_krets = async (G, o) => {
  const sw = mapState('omega_gym').sw; sw[o.group] = !sw[o.group];
  gymSfx('menu'); gymFx('omega_gym', o.x, o.y, 'spark', 700);
  for (const b of Object.values(getMap('omega_gym').objects)) if (b.type === 'belt' && b.group === o.group) gymFx('omega_gym', b.x, b.y, 'flash', 500);
  await G.say(`Bryter ${o.group}: strømmen i krets ${o.group} går nå ${sw[o.group] ? 'motsatt vei' : 'som normalt'}. Skinnene snur.`); gymSave();
};

// ---------- Data-prøven: pakkeflyt (glatt gulv) ----------
E.abakus_ruter = G => G.say('En ruter. Datapakker som glir hit, stopper her.');

// Tvungen bevegelse etter et steg: skinner fører deg videre, glatt gulv lar deg gli til noe stopper deg.
function gymForce(m, x, y, dir) {
  const o = m.objects[x + ',' + y];
  if (!o || (o.type !== 'belt' && o.type !== 'ice')) return null;
  const d = o.type === 'belt' ? beltDir(mapState(m.id), o) : dir, [dx, dy] = DIRV[d];
  return walkable(m, x + dx, y + dy) ? d : null;
}

// ---------- Berg-prøven: tilbakestill vognene ----------
E.berg_reset = async G => {
  const ms = mapState('berg_gym');
  if (!Object.keys(ms.crates).length) return G.say('Vognene står allerede der de startet.');
  if (!await G.yes('Vil du sette malmvognene tilbake til start?')) return;
  ms.crates = {}; gymSfx('cancel'); gymFx('berg_gym', 12, 6, 'dust', 800); await G.say('Det klirrer i skinnene, og vognene ruller tilbake.'); gymSave();
};

// ---------- Tre-prøven: fagverk med diagonaler og lasttest ----------
const AAR_SLOTS = [5, 6, 7, 8, 9];
const aarDiag = (ms, x) => ms.seq['diag' + x] || 0;   // 0 = «/», 1 = «\»
E.aar_vend = async (G, o) => {
  const ms = mapState('aar_gym'); ms.seq['diag' + o.x] = aarDiag(ms, o.x) ? 0 : 1; delete ms.seq['truss:ok'];
  gymSfx('menu'); gymFx('aar_gym', o.x, o.y, 'dust', 400);
  await G.say(`Diagonalen peker nå ${aarDiag(ms, o.x) ? '«\\»' : '«/»'}.`); gymSave();
};
E.aar_lasttest = async G => {
  const ms = mapState('aar_gym'), m = getMap('aar_gym'), y = 3;
  if (!AAR_SLOTS.every(x => ms.slots[x + ',' + y])) return G.say('Lastvogna står klar, men broa er ikke ferdig. Legg bjelker over alle gapene først.');
  if (!await G.yes('Kjøre lastvogna over broa?')) return;
  const bad = AAR_SLOTS.findIndex((x, i) => i > 0 && aarDiag(ms, x) === aarDiag(ms, AAR_SLOTS[i - 1]));
  const stop = bad < 0 ? AAR_SLOTS.length : bad;
  gymFx('aar_gym', 4, y, 'cart', 400 + 450 * stop); GYM_FX[GYM_FX.length - 1].stop = stop; gymSfx('menu');
  await gymSleep(400 + 450 * stop);
  if (bad >= 0) {
    gymFx('aar_gym', AAR_SLOTS[bad], y, 'shake', 900); gymSfx('hit'); await gymSleep(500);
    return G.say(`Broa vrir seg ved bjelke ${bad + 1}: to diagonaler peker samme vei, så det blir ingen trekant der. Vogna ruller tilbake.`);
  }
  ms.seq['truss:ok'] = 1; gymSfx('confirm'); gymFx('aar_gym', 10, y, 'sparkle', 1600);
  await G.say('Vogna kommer trygt over! Trekantene fører lasten ned i fundamentet, og bommen åpner seg.'); gymSave();
};

// ---------- Fysikk-prøven: tyngdekraft ----------
E.nabla_grav = async (G, o) => {
  const sw = mapState('nabla_gym').sw; sw.grav = !sw.grav;
  gymSfx('menu'); gymFx('nabla_gym', o.x, o.y, 'swirl', 1200);
  await G.say(sw.grav ? 'Tyngdekraften snur! Det som var tak, er nå gulv, og portalen lyser opp.' : 'Tyngdekraften er normal igjen. Portalen slukner.'); gymSave();
};

// ---------- Data-prøven: logger med avhengigheter ----------
E.debug_hint = G => G.scene(['Driftsnotat: Gulvet i serverhallen er glatt. Du glir til du treffer en ruter eller en vegg. Står du fast, gå tilbake til startflisene ved døra.']);
if (typeof D !== 'undefined' && D.abak_trial) D.abak_trial.intro = [['Algoritmemesteren', 'En datapakke tar ikke snarveier. Den går til den treffer noe. Finn ruten fram til meg.'], ['Hint', 'Tenk baklengs: hvor må du stoppe for å gli rett opp til meg?']];
if (typeof D !== 'undefined' && D.omega_trial) D.omega_trial.intro = [['Kraftmesteren', 'Strømmen går dit den blir sendt. Det gjør du også, her inne.'], ['Hint', 'Bryterne snur hele kretser. Snu dem i riktig øyeblikk.']];

// ---------- Tilstandshjelpere for portene ----------
const gymBaseHelpers = stateHelpers;
stateHelpers = function (m) {
  const h = gymBaseHelpers(m), ms = mapState(m.id);
  h.lvl = n => bassengLvl(ms, n);
  h.gearsOk = () => m.id === 'smor_gym' && [0, 1, 2].every(i => ms.seq['axle' + i]) && ms.seq.axle2 / ms.seq.axle0 === 4;
  h.trussOk = () => !!ms.seq['truss:ok'];
  h.has = t => !!ms.seq['have' + t];
  return h;
};
// Tannhjul i hallen forsvinner når de er plukket; aksler blir gangbare med hjul på (som de gamle sporene)
const gymBaseSolid = objSolid;
objSolid = function (m, o) {
  if (o.gearSlot) return !mapState(m.id).seq['axle' + o.axle];
  return gymBaseSolid(m, o);
};
const gymBaseVisible = visible;
visible = function (m, o) {
  if (o.gearPickup && mapState(m.id).seq['have' + o.teeth]) return false;
  return gymBaseVisible(m, o);
};

// ---------- Tegning ----------
const gymBaseDraw = drawObject;
drawObject = function (ctx, m, o, px, py, ms, t) {
  const now = performance.now(), T = (typeof TILE !== 'undefined' ? TILE : 32);
  let handled = true;
  if (o.type === 'belt') drawBelt(ctx, o, px, py, ms, now);
  else if (o.type === 'ice') drawIce(ctx, o, px, py, now);
  else if (o.router) drawRouter(ctx, px, py, now);
  else if (o.type === 'portal' && o.powered && !o.powered(stateHelpers(m))) { ctx.strokeStyle = 'rgba(148,163,184,.6)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px + 16, py + 16, 11, 13, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; }
  else if (o.gymLever) drawGymLever(ctx, m, o, px, py, ms, now);
  else if (o.lock) drawLock(ctx, o, px, py, ms, now);
  else if (o.lamp) drawLamp(ctx, o, px, py, now);
  else if (o.gearPickup) drawGear(ctx, px + 16, py + 17, o.teeth, now / 900, '#94a3b8');
  else if (o.gearSlot) drawAxle(ctx, o, px, py, ms, now);
  else handled = false;
  if (!handled) gymBaseDraw(ctx, m, o, px, py, ms, t);
  if (o.truss && ms.slots[o.x + ',' + o.y]) drawTruss(ctx, o, px, py, ms);
  if (o.reactor) drawReactor(ctx, o, px, py, ms, now);
  for (let i = GYM_FX.length - 1; i >= 0; i--) {
    const f = GYM_FX[i], k = (now - f.t0) / f.dur;
    if (k >= 1) { GYM_FX.splice(i, 1); continue; }
    if (f.map !== m.id) continue;
    if (f.kind === 'cart') {   // lastvogna ruller fra brohodet (x=4) over bjelkene til den stopper (eller kommer over)
      const cx = 4 + k * (f.stop + 1); if (o.truss && o.y === f.y && Math.floor(cx) === o.x) drawCart(ctx, px + (cx - o.x) * T, py, k);
      continue;
    }
    if (f.x === o.x && f.y === o.y) drawFx(ctx, f, px, py, k);
  }
};
function drawGymLever(ctx, m, o, px, py, ms, now) {
  const pull = GYM_FX.find(f => f.map === m.id && f.x === o.x && f.y === o.y && f.kind === 'pull');
  let on = false;
  if (o.gymLever === 'hc') on = !!ms.sw[o.group];
  else if (o.gymLever === 'omega') on = !!ms.sw[o.group];   // strømskinnene: grønn = snudd
  else if (o.gymLever === 'nabla') on = !!ms.sw.grav;
  else if (o.gymLever === 'basseng') on = !bassengLvl(ms, o.n);
  const k = pull ? Math.sin(Math.min(1, (now - pull.t0) / pull.dur) * Math.PI) : 0;
  ctx.fillStyle = '#1f2937'; ctx.fillRect(px + 6, py + 19, 20, 10);
  ctx.fillStyle = on ? '#22c55e' : '#ef4444'; ctx.fillRect(px + 8, py + 21, 4, 4);
  const ang = (on ? 0.6 : -0.6) + (on ? -1 : 1) * k * 1.0;
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 16, py + 21); ctx.lineTo(px + 16 + Math.sin(ang) * 13, py + 21 - Math.cos(ang) * 13); ctx.stroke();
  ctx.fillStyle = on ? '#4ade80' : '#f87171'; ctx.beginPath(); ctx.arc(px + 16 + Math.sin(ang) * 13, py + 21 - Math.cos(ang) * 13, 3, 0, 7); ctx.fill(); ctx.lineWidth = 1;
  if (o.glyph) { ctx.fillStyle = '#fff'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.glyph, px + 21, py + 28); }
  if (o.gymLever === 'basseng') { ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(`${bassengLvl(ms, o.n)}/${BASSENG.cap[o.n - 1]}`, px + 16, py + 9); }
}
function drawBelt(ctx, o, px, py, ms, now) {
  const d = beltDir(ms, o), col = o.group === 'A' ? ['#1e3a8a', '#60a5fa'] : ['#713f12', '#facc15'];
  ctx.fillStyle = col[0]; ctx.fillRect(px + 1, py + 1, 30, 30);
  const off = (now / 60) % 10, ang = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[d];
  ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate(ang); ctx.beginPath(); ctx.rect(-15, -15, 30, 30); ctx.clip();
  ctx.strokeStyle = col[1]; ctx.lineWidth = 3;
  for (let k = -20; k < 20; k += 10) { const x = k + off; ctx.beginPath(); ctx.moveTo(x - 4, -7); ctx.lineTo(x + 2, 0); ctx.lineTo(x - 4, 7); ctx.stroke(); }
  ctx.restore(); ctx.lineWidth = 1;
  ctx.fillStyle = col[1]; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'left'; ctx.fillText(o.group, px + 2, py + 9);
}
function drawIce(ctx, o, px, py, now) {
  ctx.fillStyle = 'rgba(165,243,252,.55)'; ctx.fillRect(px, py, 32, 32);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(px + 4, py + 26); ctx.lineTo(px + 12, py + 18); ctx.moveTo(px + 18, py + 10); ctx.lineTo(px + 24, py + 4); ctx.stroke();
  const k = ((now / 1800) + (o.x * 7 + o.y * 3) / 20) % 1;
  if (k < 0.15) { ctx.fillStyle = `rgba(255,255,255,${1 - k / 0.15})`; ctx.fillRect(px + 20, py + 20, 2, 2); }
}
function drawRouter(ctx, px, py, now) {
  ctx.fillStyle = '#0f172a'; ctx.fillRect(px + 4, py + 10, 24, 16); ctx.fillStyle = '#334155'; ctx.fillRect(px + 6, py + 12, 20, 12);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = Math.floor(now / 250 + i) % 3 ? '#22c55e' : '#14532d'; ctx.fillRect(px + 8 + i * 5, py + 20, 3, 2); }
  ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(px + 10, py + 10); ctx.lineTo(px + 8, py + 3); ctx.moveTo(px + 22, py + 10); ctx.lineTo(px + 24, py + 3); ctx.stroke();
}
function drawLock(ctx, o, px, py, ms, now) {
  const n = o.lock, cap = BASSENG.cap[n - 1], A = GYM_ANIM.basseng;
  let lvl = bassengLvl(ms, n);
  if (A) { const k = Math.min(1, (now - A.t0) / A.dur), e = 1 - Math.pow(1 - k, 3); lvl = A.from[n - 1] + (A.to[n - 1] - A.from[n - 1]) * e; if (k >= 1) GYM_ANIM.basseng = null; }
  const f = lvl / cap, top = py + 30 - 26 * f;
  ctx.fillStyle = '#334155'; ctx.fillRect(px, py, 32, 32);
  ctx.fillStyle = '#0f172a'; ctx.fillRect(px, py, 3, 32); ctx.fillRect(px + 29, py, 3, 32);
  if (f > 0.01) {
    ctx.fillStyle = '#2563eb'; ctx.fillRect(px + 3, top, 26, py + 30 - top);
    ctx.strokeStyle = 'rgba(191,219,254,.9)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let x = 0; x <= 26; x += 2) { const yy = top + Math.sin(now / 250 + x / 3 + n) * 1.3; x ? ctx.lineTo(px + 3 + x, yy) : ctx.moveTo(px + 3, yy); }
    ctx.stroke(); ctx.lineWidth = 1;
  }
  for (let k = 1; k < cap; k++) { ctx.fillStyle = 'rgba(226,232,240,.6)'; ctx.fillRect(px + 3, py + 30 - 26 * k / cap, 4, 1); }
}
function drawLamp(ctx, o, px, py, now) {
  const lit = omegaLit(mapState('omega_gym').sw)[o.lamp - 1];
  if (lit) { const g = ctx.createRadialGradient(px + 16, py + 14, 2, px + 16, py + 14, 18 + Math.sin(now / 200) * 2); g.addColorStop(0, 'rgba(253,224,71,.9)'); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.fillRect(px - 6, py - 8, 44, 44); }
  ctx.fillStyle = lit ? '#fde047' : '#374151'; ctx.beginPath(); ctx.arc(px + 16, py + 13, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b7280'; ctx.fillRect(px + 12, py + 20, 8, 6); ctx.fillStyle = '#9ca3af'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(o.lamp), px + 16, py + 31);
}
function drawGear(ctx, cx, cy, teeth, rot, color) {
  const r = 4 + teeth / 6, n = Math.max(6, Math.round(teeth / 3));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r : r + 2.5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill(); ctx.restore();
}
function drawAxle(ctx, o, px, py, ms, now) {
  const t = ms.seq['axle' + o.axle] || 0, all = [0, 1, 2].every(i => ms.seq['axle' + i]), ok = all && ms.seq.axle2 / ms.seq.axle0 === 4;
  ctx.fillStyle = '#1f2937'; ctx.fillRect(px + 13, py + 4, 6, 26); ctx.fillStyle = '#facc15'; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(o.axle + 1), px + 16, py + 31);
  if (!t) return;
  const speed = all ? (12 / t) * (o.axle % 2 ? -1 : 1) * (ok ? 1 : 2.4) : 0, wob = all && !ok ? Math.sin(now / 40) * 0.08 : 0;
  drawGear(ctx, px + 16, py + 16, t, now / 400 * speed + wob, ok ? '#cbd5e1' : '#94a3b8');
}
function drawTruss(ctx, o, px, py, ms) {
  const d = aarDiag(ms, o.x);
  ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py + 5); ctx.lineTo(px + 32, py + 5); ctx.moveTo(px, py + 27); ctx.lineTo(px + 32, py + 27);
  if (d) { ctx.moveTo(px, py + 5); ctx.lineTo(px + 32, py + 27); } else { ctx.moveTo(px, py + 27); ctx.lineTo(px + 32, py + 5); }
  ctx.stroke(); ctx.lineWidth = 1;
}
function drawReactor(ctx, o, px, py, ms, now) {
  const ok = ms.sw.v0 && !ms.sw.v1 && ms.sw.v2 && ms.sw.v3;
  if (!ok) return;
  for (let i = 0; i < 4; i++) { const k = ((now / 900) + i / 4) % 1; ctx.fillStyle = `rgba(167,243,208,${1 - k})`; ctx.beginPath(); ctx.arc(px + 8 + i * 5, py + 28 - k * 22, 2 + k * 2, 0, 7); ctx.fill(); }
}
function drawCart(ctx, px, py, k) {
  ctx.fillStyle = '#a16207'; ctx.fillRect(px + 6, py + 8, 20, 12); ctx.fillStyle = '#57534e'; ctx.fillRect(px + 8, py + 4, 16, 5);
  ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(px + 10, py + 22, 3, 0, 7); ctx.arc(px + 22, py + 22, 3, 0, 7); ctx.fill();
}
function drawFx(ctx, f, px, py, k) {
  const a = 1 - k;
  switch (f.kind) {
    case 'steam': for (let i = 0; i < 7; i++) { const r = 4 + k * 16 + i, x = px + 16 + Math.cos(i * 0.9) * k * 22, y = py + 14 - k * 26 - i * 2; ctx.fillStyle = `rgba(226,232,240,${0.55 * a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } break;
    case 'spark': ctx.strokeStyle = `rgba(253,224,71,${a})`; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const an = i * 0.8 + k * 3, r1 = 4 + k * 8, r2 = r1 + 8 * a; ctx.beginPath(); ctx.moveTo(px + 16 + Math.cos(an) * r1, py + 16 + Math.sin(an) * r1); ctx.lineTo(px + 16 + Math.cos(an) * r2, py + 16 + Math.sin(an) * r2); ctx.stroke(); } ctx.lineWidth = 1; break;
    case 'splash': for (let i = 0; i < 6; i++) { const x = px + 6 + i * 4, y = py + 22 - Math.sin(k * Math.PI) * (8 + i % 3 * 4); ctx.fillStyle = `rgba(147,197,253,${a})`; ctx.fillRect(x, y, 3, 3); } break;
    case 'sparkle': for (let i = 0; i < 6; i++) { const an = i * 1.05 + k * 2, r = 6 + k * 18; ctx.fillStyle = `rgba(253,224,71,${a})`; ctx.font = `${8 + 6 * a}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('★', px + 16 + Math.cos(an) * r, py + 18 + Math.sin(an) * r); } break;
    case 'dust': for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(214,211,209,${0.7 * a})`; ctx.beginPath(); ctx.arc(px + 6 + i * 5, py + 26 - k * 8, 2 + k * 3, 0, 7); ctx.fill(); } break;
    case 'shake': ctx.strokeStyle = `rgba(239,68,68,${a})`; ctx.lineWidth = 3; ctx.strokeRect(px + Math.sin(k * 40) * 3, py, 32, 32); ctx.lineWidth = 1; break;
    case 'flash': ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.fillRect(px, py, 32, 32); break;
    case 'swirl': ctx.strokeStyle = `rgba(236,72,153,${a})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 40; i++) { const an = i / 6 + k * 8, r = i / 2.5; ctx.lineTo(px + 16 + Math.cos(an) * r, py + 16 + Math.sin(an) * r); } ctx.stroke(); ctx.lineWidth = 1; break;
  }
}
