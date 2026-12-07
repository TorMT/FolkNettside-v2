// Prøvegåtene (gym 1–8): logikk, tilstand og animasjon. Kartene står i js/data/maps.js.
// All tilstand ligger i kartets vanlige mapState (sw/slots/crates/seq), så lagring og nullstilling fungerer som før.
// Animasjonene er rene tegneeffekter (GYM_FX) og påvirker aldri kollisjon eller tilstand.
const GYM_FX = [];
function gymFx(map, x, y, kind, dur = 900) { GYM_FX.push({ map, x, y, kind, t0: performance.now(), dur }); }
const gymSleep = ms => new Promise(r => (typeof setTimeout === 'function' ? setTimeout(r, typeof prefersReducedMotion === 'function' && prefersReducedMotion() ? 0 : ms) : r()));
const gymSfx = id => { if (typeof Sound !== 'undefined') Sound.sfx(id); };
const gymSave = () => { if (typeof game !== 'undefined' && game.autosave) game.autosave(); };

// Feil i en gåte: treneren i blokka (hvis du ikke har slått den ennå) kommer bort og utfordrer deg.
async function gymMistake(G, mapId, blk) {
  if (typeof gymTrainerId !== 'function') return;
  const id = gymTrainerId(mapId, blk);
  if (!TRAINERS[id] || game.save.beaten.includes(id)) return;
  await G.say(`${TRAINERS[id].name}: «Der gikk det galt! Kom igjen, vis meg hva du kan!»`);
  await G.battle(id);
}

// ---------- Hav-prøven: sluser med ulik størrelse ----------
const LOCK_CFG = {};   // andre kart med sluser (V14-reservoaret) legger inn egne slusesystemer her
const lockCfg = (sys, mid) => ((LOCK_CFG[mid] || (typeof GYM_LOCKS !== 'undefined' ? GYM_LOCKS : null)) || [{ cap: [3, 2, 4], start: [3, 2, 1] }])[sys];
const lockLvl = (ms, sys, n, mid) => (ms.seq[`lvl${sys}_${n}`] ?? lockCfg(sys, mid).start[n - 1]);
const lockCount = (sys, mid) => lockCfg(sys, mid).cap.length;
const GYM_ANIM = { basseng: {} };
const bassengTekst = (ms, sys, mid) => lockCfg(sys, mid).cap.map((c, i) => `Sluse ${i + 1}: ${lockLvl(ms, sys, i + 1, mid)}/${c}`).join(' · ');
E.basseng_spak = async (G, o) => {
  const mid = o.mapId || 'havbasseng', ms = mapState(mid), sys = o.sys || 0, n = o.n, N = lockCount(sys, mid), have = lockLvl(ms, sys, n, mid), cap = lockCfg(sys, mid).cap;
  const gateOf = k => Object.values(getMap(mid).objects).find(g => g.type === 'gate' && g.sys === sys && g.lock === k);
  if (!have) return G.say(`Sluse ${n} er allerede tom. ${bassengTekst(ms, sys, mid)}`);
  const room = n < N ? cap[n] - lockLvl(ms, sys, n + 1, mid) : Infinity, move = Math.min(have, room);
  gymFx(mid, o.x, o.y, 'pull', 500);
  if (!move) { gymSfx('cancel'); const g = gateOf(n + 1); if (g) gymFx(mid, g.x, g.y, 'splash', 600); await G.say(`Ventilen rikker seg ikke: sluse ${n + 1} er full. ${bassengTekst(ms, sys, mid)}`); return gymMistake(G, mid, sys); }
  const from = [1, 2, 3].slice(0, N).map(k => lockLvl(ms, sys, k, mid));
  ms.seq[`lvl${sys}_${n}`] = have - move; if (n < N) ms.seq[`lvl${sys}_${n + 1}`] = lockLvl(ms, sys, n + 1, mid) + move;
  GYM_ANIM.basseng[mid + sys] = { from, to: [1, 2, 3].slice(0, N).map(k => lockLvl(ms, sys, k, mid)), t0: performance.now(), dur: 900 };
  const g = gateOf(n); if (g) gymFx(mid, g.x, g.y, 'splash', 900); gymSfx('menu');
  await gymSleep(700);
  await G.say(`Klunk! ${move} enhet${move > 1 ? 'er' : ''} vann renner fra sluse ${n} ${n < N ? 'inn i sluse ' + (n + 1) : 'ut i fjorden'}${move < have ? ' (resten får ikke plass)' : ''}.`);
  await G.say(bassengTekst(ms, sys, mid));
  if ([1, 2, 3].slice(0, N).every(k => !lockLvl(ms, sys, k, mid))) { gymSfx('confirm'); for (let k = 1; k <= N; k++) { const q = gateOf(k); if (q) gymFx(mid, q.x, q.y, 'sparkle', 1400); } await G.say('Slusene er tomme. Veien videre er åpen!'); }
  gymSave();
};
E.basseng_fyll = async (G, o) => {
  const mid = o.mapId || 'havbasseng', ms = mapState(mid), sys = o.sys || 0, N = lockCount(sys, mid);
  if ([1, 2, 3].slice(0, N).every(k => lockLvl(ms, sys, k, mid) === lockCfg(sys, mid).start[k - 1])) return G.say('Slusene står allerede slik de startet.');
  if (!await G.yes('Vil du sette slusene her tilbake og begynne på nytt?')) return;
  const from = [1, 2, 3].slice(0, N).map(k => lockLvl(ms, sys, k, mid));
  for (let k = 1; k <= N; k++) delete ms.seq[`lvl${sys}_${k}`];
  GYM_ANIM.basseng[mid + sys] = { from, to: lockCfg(sys, mid).start.slice(), t0: performance.now(), dur: 900 };
  gymSfx('cancel'); await G.say('Hjulet knirker, og slusene fylles opp igjen.'); gymSave();
};

// ---------- Kjemi-prøven: ventiler med rekkefølgeregler (strengere for hver blokk) ----------
const HC_VALVES = [['v3', 'v0'], ['v3', 'v0', 'v2'], ['v3', 'v0', 'v2', 'v1']];
function hcDone(blk, on) { const vs = HC_VALVES[blk]; return vs.every(v => (v === 'v1' ? !on(v) : on(v))); }
E.hc_ventil = async (G, o) => {
  const sw = mapState('hc_lab').sw, b = o.blk || 0, K = v => 'b' + b + v, g = o.group, opening = !sw[K(g)];
  const gate = Object.values(getMap('hc_lab').objects).find(q => q.type === 'gate' && q.reactor === b);
  const nodstopp = async why => { for (const v of HC_VALVES[b]) sw[K(v)] = false; gymSfx('hit'); if (gate) gymFx('hc_lab', gate.x, gate.y, 'steam', 1600); await gymSleep(400); await G.say(`NØDSTOPP! ${why} Ventilene her stenges automatisk.`); gymSave(); return gymMistake(G, 'hc_lab', b); };
  gymFx('hc_lab', o.x, o.y, 'pull', 500);
  if (opening && g === 'v0' && !sw[K('v3')]) return nodstopp('Syre uten lufting ga overtrykk i reaktoren.');
  if (opening && g === 'v2' && !sw[K('v0')]) return nodstopp('Base uten syre i reaktoren felte ut et salt som tettet røret.');
  if (!opening && g === 'v3' && sw[K('v0')]) return nodstopp('Luftinga ble stengt mens syra sto på.');
  sw[K(g)] = opening; gymSfx('menu');
  if ((g === 'v0' || g === 'v2') && opening && sw[K('v0')] && sw[K('v2')] && sw[K('v1')]) { sw[K(g)] = false; return nodstopp('Kjølevannet sto på da nøytraliseringen startet, og reaksjonen stoppet opp.'); }
  if (g === 'v1' && opening && sw[K('v0')] && sw[K('v2')]) { sw[K(g)] = false; return nodstopp('Kjølevann midt i nøytraliseringen stoppet reaksjonen.'); }
  await G.say(`Ventil ${o.label}: ${sw[K(g)] ? 'åpen' : 'stengt'}.`);
  if (hcDone(b, v => sw[K(v)])) { gymSfx('confirm'); if (gate) gymFx('hc_lab', gate.x, gate.y, 'sparkle', 1600); await G.say('Reaktoren går jevnt, og reaktordøra glir opp!'); }
  gymSave();
};

// ---------- Stål-prøven: tannhjul med riktig utveksling ----------
const smorMs = () => mapState('smor_gym');
const smorKey = (b, k) => `${k}${b}_`;
const smorHave = (b, t) => !!smorMs().seq[`have${b}_${t}`];
const smorAxle = (b, i) => smorMs().seq[`axle${b}_${i}`] || 0;
const smorFree = b => [12, 24, 36, 48].filter(t => smorHave(b, t) && ![0, 1, 2].some(i => smorAxle(b, i) === t));
E.smor_hjul = async (G, o) => {
  const ms = smorMs(), b = o.blk || 0; if (ms.seq[`have${b}_${o.teeth}`]) return;
  ms.seq[`have${b}_${o.teeth}`] = 1; gymSfx('confirm'); gymFx('smor_gym', o.x, o.y, 'sparkle', 700);
  await G.say(`Du fant et tannhjul med ${o.teeth} tenner.`); gymSave();
};
E.smor_aksel = async (G, o) => {
  const ms = smorMs(), b = o.blk || 0, cur = smorAxle(b, o.axle), free = smorFree(b), want = typeof GYM_GEARS !== 'undefined' ? GYM_GEARS[b].ratio : 4;
  const name = ['Aksel 1 (motoren)', 'Aksel 2 (mellomhjul)', 'Aksel 3 (porten)'][o.axle];
  if (cur) {
    const i = await G.choose(`${name}: tannhjul med ${cur} tenner.`, ['Ta det av', ...free.map(t => `Bytt til ${t} tenner`), 'La det stå']);
    if (i === 0) { ms.seq[`axle${b}_${o.axle}`] = 0; gymSfx('cancel'); }
    else if (i > 0 && i <= free.length) { ms.seq[`axle${b}_${o.axle}`] = free[i - 1]; gymSfx('menu'); }
    else return;
  } else {
    if (!free.length) return G.say(`${name} er tom. Finn tannhjul i denne delen av hallen.`);
    const i = await G.choose(`${name}: hvilket tannhjul vil du sette på?`, [...free.map(t => `${t} tenner`), 'Avbryt']);
    if (i < 0 || i >= free.length) return;
    ms.seq[`axle${b}_${o.axle}`] = free[i]; gymSfx('menu'); gymFx('smor_gym', o.x, o.y, 'dust', 500);
  }
  gymSave();
  if ([0, 1, 2].every(i => smorAxle(b, i))) {
    const r = smorAxle(b, 2) / smorAxle(b, 0);
    if (r === want) { gymSfx('confirm'); gymFx('smor_gym', o.x + 2 - o.axle, o.y, 'sparkle', 1600); await G.say(`Motoren starter. Utvekslingen er ${want}:1, og porten løfter seg!`); }
    else { await G.say(`Motoren starter, men utvekslingen er ${r >= 1 ? String(Math.round(r * 10) / 10).replace('.', ',') + ':1' : '1:' + Math.round(1 / r)}. Porten skal gå ${want} ganger saktere enn motoren.`); return gymMistake(G, 'smor_gym', b); }
  }
};

// ---------- Strøm-prøven: strømskinner ----------
const BELT_FLIP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const beltDir = (ms, o) => (ms.sw[o.group] ? BELT_FLIP[o.dir] : o.dir);
E.omega_krets = async (G, o) => {
  const mid = o.mapId || 'omega_gym', sw = mapState(mid).sw; sw[o.group] = !sw[o.group];
  gymSfx('menu'); gymFx(mid, o.x, o.y, 'spark', 700);
  for (const b of Object.values(getMap(mid).objects)) if (b.type === 'belt' && b.group === o.group) gymFx(mid, b.x, b.y, 'flash', 500);
  await G.say(`Bryter ${o.group}: strømmen i krets ${o.group} går nå ${sw[o.group] ? 'motsatt vei' : 'som normalt'}. Skinnene snur.`); gymSave();
};

// ---------- Data-prøven: pakkeflyt (glatt gulv) ----------
E.abakus_ruter = G => G.say('En ruter. Datapakker som glir hit, stopper her.');

// Tvungen bevegelse etter et steg: skinner fører deg videre, glatt gulv lar deg gli til noe stopper deg.
function gymForce(m, x, y, dir) {
  if (typeof gymUniqueForce === 'function') { const r = gymUniqueForce(m, x, y, dir); if (r !== undefined) return r; }
  const o = m.objects[x + ',' + y];
  if (!o || (o.type !== 'belt' && o.type !== 'ice')) return null;
  const d = o.type === 'belt' ? beltDir(mapState(m.id), o) : dir, [dx, dy] = DIRV[d];
  return walkable(m, x + dx, y + dy) ? d : null;
}

// ---------- Berg-prøven: tilbakestill vognene i én blokk ----------
E.berg_reset = async (G, o) => {
  const ms = mapState('berg_gym'), m = getMap('berg_gym'), blk = o.blk || 0, ids = m.crates.filter(c => (c.blk || 0) === blk).map(c => c.id);
  if (!ids.some(id => ms.crates[id])) return G.say('Vognene her står allerede der de startet.');
  if (!await G.yes('Vil du sette malmvognene her tilbake til start?')) return;
  for (const id of ids) delete ms.crates[id];
  gymSfx('cancel'); gymFx('berg_gym', o.x, o.y, 'dust', 800); await G.say('Det klirrer i skinnene, og vognene ruller tilbake.'); gymSave();
  return gymMistake(G, 'berg_gym', blk);
};

// ---------- Tre-prøven: fagverk med diagonaler og lasttest ----------
const aarDiag = (ms, x) => ms.seq['diag' + x] || 0;   // 0 = «/», 1 = «\»
E.aar_vend = async (G, o) => {
  const ms = mapState('aar_gym'); ms.seq['diag' + o.x] = aarDiag(ms, o.x) ? 0 : 1; delete ms.seq['truss:ok' + (o.blk || 0)];
  gymSfx('menu'); gymFx('aar_gym', o.x, o.y, 'dust', 400);
  await G.say(`Diagonalen peker nå ${aarDiag(ms, o.x) ? '«\\»' : '«/»'}.`); gymSave();
};
E.aar_lasttest = async (G, o) => {
  const ms = mapState('aar_gym'), xs = o.xs || [5, 6, 7, 8, 9], blk = o.blk || 0, y = Object.values(getMap('aar_gym').objects).find(q => q.truss && q.x === xs[0]).y;
  if (!xs.every(x => ms.slots[x + ',' + y])) return G.say('Lastvogna står klar, men broa er ikke ferdig. Legg bjelker over alle gapene først.');
  if (!await G.yes('Kjøre lastvogna over broa?')) return;
  const bad = xs.findIndex((x, i) => i > 0 && aarDiag(ms, x) === aarDiag(ms, xs[i - 1]));
  const stop = bad < 0 ? xs.length : bad;
  gymFx('aar_gym', xs[0] - 1, y, 'cart', 400 + 450 * stop); Object.assign(GYM_FX[GYM_FX.length - 1], { stop, x0: xs[0] - 1 }); gymSfx('menu');
  await gymSleep(400 + 450 * stop);
  if (bad >= 0) {
    gymFx('aar_gym', xs[bad], y, 'shake', 900); gymSfx('hit'); await gymSleep(500);
    await G.say(`Broa vrir seg ved bjelke ${bad + 1}: to diagonaler peker samme vei, så det blir ingen trekant der. Vogna ruller tilbake.`);
    return gymMistake(G, 'aar_gym', blk);
  }
  ms.seq['truss:ok' + blk] = 1; gymSfx('confirm'); gymFx('aar_gym', xs[xs.length - 1] + 1, y, 'sparkle', 1600);
  await G.say('Vogna kommer trygt over! Trekantene fører lasten ned i fundamentet, og bommen åpner seg.'); gymSave();
};

// ---------- Fysikk-prøven: tyngdekraft ----------
E.nabla_grav = async (G, o) => {
  const sw = mapState('nabla_gym').sw, k = o.toggle || 'grav'; sw[k] = !sw[k]; const on = sw[k];
  gymSfx('menu'); gymFx('nabla_gym', o.x, o.y, 'swirl', 1200);
  await G.say(on ? 'Tyngdekraften snur! Det som var tak, er nå gulv, og portalen lyser opp.' : 'Tyngdekraften er normal igjen. Portalen slukner.'); gymSave();
};

// ---------- Data-prøven: logger med avhengigheter ----------
E.debug_hint = G => G.scene(['Driftsnotat: Gulvet i serverhallen er glatt. Du glir til du treffer en ruter eller en vegg. Står du fast, gå tilbake til startflisene ved døra.']);
if (typeof D !== 'undefined' && D.abak_trial) D.abak_trial.intro = [['Algoritmemesteren', 'En datapakke tar ikke snarveier. Den går til den treffer noe. Finn ruten fram til meg.'], ['Hint', 'Tenk baklengs: hvor må du stoppe for å gli rett opp til meg?']];
if (typeof D !== 'undefined' && D.omega_trial) D.omega_trial.intro = [['Kraftmesteren', 'Strømmen går dit den blir sendt. Det gjør du også, her inne.'], ['Hint', 'Bryterne snur hele kretser. Snu dem i riktig øyeblikk.']];

// ---------- Tilstandshjelpere for portene ----------
const gymBaseHelpers = stateHelpers;
stateHelpers = function (m) {
  const h = gymBaseHelpers(m), ms = mapState(m.id);
  h.lvl2 = (sys, n) => lockLvl(ms, sys, n, m.id);
  h.gearsOk2 = b => [0, 1, 2].every(i => ms.seq[`axle${b}_${i}`]) && ms.seq[`axle${b}_2`] / ms.seq[`axle${b}_0`] === (typeof GYM_GEARS !== 'undefined' ? GYM_GEARS[b].ratio : 4);
  h.trussOk2 = b => !!ms.seq['truss:ok' + b];
  return h;
};
// Tannhjul i hallen forsvinner når de er plukket; aksler blir gangbare med hjul på (som de gamle sporene)
const gymBaseSolid = objSolid;
objSolid = function (m, o) {
  if (o.gearSlot) return !mapState(m.id).seq[`axle${o.blk || 0}_${o.axle}`];
  return gymBaseSolid(m, o);
};
const gymBaseVisible = visible;
visible = function (m, o) {
  if (o.gearPickup && mapState(m.id).seq[`have${o.blk || 0}_${o.teeth}`]) return false;
  return gymBaseVisible(m, o);
};

// ---------- Tegning ----------
const gymBaseDraw = drawObject;
drawObject = function (ctx, m, o, px, py, ms, t) {
  const now = performance.now(), T = (typeof TILE !== 'undefined' ? TILE : 32);
  let handled = true;
  if (o.uniq && typeof drawUnique === 'function' && drawUnique(ctx, m, o, px, py, ms, now)) { /* unik mesterhall */ }
  else if (o.type === 'belt') drawBelt(ctx, o, px, py, ms, now);
  else if (o.type === 'ice') drawIce(ctx, o, px, py, now);
  else if (o.router) drawRouter(ctx, px, py, now);
  else if (o.type === 'portal' && o.powered && !o.powered(stateHelpers(m))) { ctx.strokeStyle = 'rgba(148,163,184,.6)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px + 16, py + 16, 11, 13, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1; }
  else if (o.gymLever) drawGymLever(ctx, m, o, px, py, ms, now);
  else if (o.lock) drawLock(ctx, m, o, px, py, ms, now);
  else if (o.gearPickup) drawGear(ctx, px + 16, py + 17, o.teeth, now / 900, '#94a3b8');
  else if (o.gearSlot) drawAxle(ctx, o, px, py, ms, now);
  else handled = false;
  if (!handled) gymBaseDraw(ctx, m, o, px, py, ms, t);
  if (o.truss && ms.slots[o.x + ',' + o.y]) drawTruss(ctx, o, px, py, ms);
  if (o.reactor !== undefined) drawReactor(ctx, o, px, py, ms, now);
  if (o.mgate) {   // mesterhallene: bokstav og lampe på portene (grønn = åpen nå)
    const open = o.open && o.open(stateHelpers(m));
    ctx.fillStyle = 'rgba(15,23,42,.8)'; ctx.fillRect(px + 9, py + 1, 14, 12);
    ctx.fillStyle = open ? '#4ade80' : '#f87171'; ctx.fillRect(px + 11, py + 3, 3, 8);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'left'; ctx.fillText(o.mgate, px + 15, py + 11);
  }
  for (let i = GYM_FX.length - 1; i >= 0; i--) {
    const f = GYM_FX[i], k = (now - f.t0) / f.dur;
    if (k >= 1) { GYM_FX.splice(i, 1); continue; }
    if (f.map !== m.id) continue;
    if (f.kind === 'cart') {   // lastvogna ruller fra brohodet (x=4) over bjelkene til den stopper (eller kommer over)
      const cx = (f.x0 ?? 4) + k * (f.stop + 1); if (o.truss && o.y === f.y && Math.floor(cx) === o.x) drawCart(ctx, px + (cx - o.x) * T, py, k);
      continue;
    }
    if (f.x === o.x && f.y === o.y) drawFx(ctx, f, px, py, k);
  }
};
function drawGymLever(ctx, m, o, px, py, ms, now) {
  const pull = GYM_FX.find(f => f.map === m.id && f.x === o.x && f.y === o.y && f.kind === 'pull');
  let on = false;
  if (o.gymLever === 'omega') on = !!ms.sw[o.group];   // strømskinnene: grønn = snudd
  else if (o.gymLever === 'nabla') on = !!ms.sw[o.toggle || 'grav'];
  else if (o.gymLever === 'basseng') on = !lockLvl(ms, o.sys || 0, o.n, m.id);
  else if (o.gymLever === 'hc') on = !!ms.sw['b' + (o.blk || 0) + o.group];
  const k = pull ? Math.sin(Math.min(1, (now - pull.t0) / pull.dur) * Math.PI) : 0;
  ctx.fillStyle = '#1f2937'; ctx.fillRect(px + 6, py + 19, 20, 10);
  ctx.fillStyle = on ? '#22c55e' : '#ef4444'; ctx.fillRect(px + 8, py + 21, 4, 4);
  const ang = (on ? 0.6 : -0.6) + (on ? -1 : 1) * k * 1.0;
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 16, py + 21); ctx.lineTo(px + 16 + Math.sin(ang) * 13, py + 21 - Math.cos(ang) * 13); ctx.stroke();
  ctx.fillStyle = on ? '#4ade80' : '#f87171'; ctx.beginPath(); ctx.arc(px + 16 + Math.sin(ang) * 13, py + 21 - Math.cos(ang) * 13, 3, 0, 7); ctx.fill(); ctx.lineWidth = 1;
  if (o.glyph) { ctx.fillStyle = '#fff'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(o.glyph, px + 21, py + 28); }
  if (o.gymLever === 'basseng') { ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(`${lockLvl(ms, o.sys || 0, o.n, m.id)}/${lockCfg(o.sys || 0, m.id).cap[o.n - 1]}`, px + 16, py + 9); }
}
function drawBelt(ctx, o, px, py, ms, now) {
  const th = o.theme && typeof GYM_MASTER_THEME !== 'undefined' ? GYM_MASTER_THEME[o.theme] : null, isA = /A$/.test(o.group);
  const d = beltDir(ms, o), col = th ? (isA ? th.A : th.B) : o.group === 'A' ? ['#1e3a8a', '#60a5fa'] : ['#713f12', '#facc15'];
  ctx.fillStyle = col[0]; ctx.fillRect(px + 1, py + 1, 30, 30);
  const off = (now / 60) % 10, ang = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[d];
  ctx.save(); ctx.translate(px + 16, py + 16); ctx.rotate(ang); ctx.beginPath(); ctx.rect(-15, -15, 30, 30); ctx.clip();
  ctx.strokeStyle = col[1]; ctx.lineWidth = 3;
  for (let k = -20; k < 20; k += 10) { const x = k + off; ctx.beginPath(); ctx.moveTo(x - 4, -7); ctx.lineTo(x + 2, 0); ctx.lineTo(x - 4, 7); ctx.stroke(); }
  ctx.restore(); ctx.lineWidth = 1;
  ctx.fillStyle = col[1]; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'left'; ctx.fillText(th ? (isA ? 'A' : 'B') : o.group, px + 2, py + 9);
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
function drawLock(ctx, m, o, px, py, ms, now) {
  const n = o.lock, sys = o.sys || 0, cap = lockCfg(sys, m.id).cap[n - 1], A = GYM_ANIM.basseng[m.id + sys];
  let lvl = lockLvl(ms, sys, n, m.id);
  if (A) { const k = Math.min(1, (now - A.t0) / A.dur), e = 1 - Math.pow(1 - k, 3); lvl = A.from[n - 1] + (A.to[n - 1] - A.from[n - 1]) * e; if (k >= 1) delete GYM_ANIM.basseng[m.id + sys]; }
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
function drawGear(ctx, cx, cy, teeth, rot, color) {
  const r = 4 + teeth / 6, n = Math.max(6, Math.round(teeth / 3));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r : r + 2.5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill(); ctx.restore();
}
function drawAxle(ctx, o, px, py, ms, now) {
  const b = o.blk || 0, ax = i => ms.seq[`axle${b}_${i}`] || 0, t = ax(o.axle), all = [0, 1, 2].every(i => ax(i)), ok = all && ax(2) / ax(0) === (typeof GYM_GEARS !== 'undefined' ? GYM_GEARS[b].ratio : 4);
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
  if (!hcDone(o.reactor, v => ms.sw['b' + o.reactor + v])) return;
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

// ---------- Mesterhallene: brytere og tilbakestilling (kart og data i js/data/gym-master.js) ----------
E.gym_master_bryter = async (G, o) => {
  const mid = o.mapId, sw = mapState(mid).sw, th = GYM_MASTER_THEME[mid]; sw[o.group] = !sw[o.group];
  gymSfx('menu'); gymFx(mid, o.x, o.y, 'spark', 700);
  for (const b of Object.values(getMap(mid).objects)) {
    if (b.type === 'belt' && b.group === o.group) gymFx(mid, b.x, b.y, 'flash', 500);
    if (b.type === 'gate' && b.text && b.text.includes(`${th.sw.toLowerCase()} ${o.label}`)) gymFx(mid, b.x, b.y, 'sparkle', 700);
  }
  await G.say(`${th.sw} ${o.label}: ${sw[o.group] ? 'slått om' : 'tilbake i grunnstilling'}. ${th.belt.toLowerCase()} ${o.label} snur, og portene merket ${o.label} skifter.`); gymSave();
};
E.gym_master_reset = async (G, o) => {
  const mid = o.mapId, ms = mapState(mid), m = getMap(mid), s = o.stage, ids = m.crates.filter(c => c.blk === 10 + s).map(c => c.id);
  const sws = ['m' + s + 'A', 'm' + s + 'B'], pre = 'u' + s + '_';
  const uq = [...Object.keys(ms.seq), ...Object.keys(ms.sw)].some(k => k.startsWith(pre) && !k.endsWith('_t'));
  if (!ids.some(id => ms.crates[id]) && !sws.some(k => ms.sw[k]) && !uq) return G.say('Trinnet står allerede slik det startet.');
  if (!await G.yes('Sette dette trinnet tilbake til start (kasser, spaker og brytere)?')) return;
  for (const id of ids) delete ms.crates[id];
  for (const k of sws) delete ms.sw[k];
  if (typeof gymUniqueReset === 'function') gymUniqueReset(mid, s);
  gymSfx('cancel'); gymFx(mid, o.x, o.y, 'dust', 800); await G.say('Alt i trinnet går tilbake til start.'); gymSave();
};
