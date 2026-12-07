// Dobbeltkamp (V17): to mot to. Brukes for trenere med double: true. Har du bare ett monster som kan kjempe,
// blir det to mot én. Samme regler som enkeltkamp (RULES.executeMove, beginTurn/endTurn, AI),
// men hver tur velger du handling for begge monstrene dine og hvem angrepet skal treffe.
// Gruppekontrakt (V9-gjenstand): partneren til den som holder den, gjør 10 % mer skade (ingen stabling).
const DOUBLE_POS = {
  e: [{ x: 424, y: 186, s: 1.7 }, { x: 516, y: 196, s: 1.7 }],   // to og to på plattformene i bakgrunnen
  p: [{ x: 118, y: 262, s: 2.1 }, { x: 248, y: 276, s: 2.1 }],
};
(() => {   // Gruppekontrakt: kampdeltakeren får dblBoost satt før hvert angrep i dobbeltkamp
  const H = RULES.HOOKS, base = H.damageFactor;
  H.damageFactor = (att, def, m, mult) => base(att, def, m, mult) * (att.dblBoost || 1);
})();

async function runDoubleBattle(opts) {
  const party = opts.party || game.save.party, enemy = opts.team;
  const rng = Math.random, reduced = prefersReducedMotion();
  for (const m of [...party, ...enemy]) ensurePP(m);
  const foeName = opts.trainerName || (opts.trainer && TRAINERS[opts.trainer] && TRAINERS[opts.trainer].name) || 'Motstanderen';
  const overlay = document.getElementById('battle'), cv = document.getElementById('bcanvas'), ctx = cv.getContext('2d');
  const bgName = opts.bg || BATTLE_BG[game.curRegion && game.curRegion()] || 'forest';
  const info = { faints: 0, kokWin: false, double: true, v8: { dmgTypes: [], stabHits: 0, nonStabHits: 0, survived4x: false, kokBoth: false, vestSaved: false, maxFriendshipHit: false, participants: [], activeTypes: [] } };
  const speed = [1, 2, 3].includes(Number(Settings.cfg.battleSpeed)) ? Number(Settings.cfg.battleSpeed) : 1;
  const side = (mon, isP, slot) => {
    const c = RULES.createCombatant(SPECIES[mon.species], mon.level, mon.moves.map(moveObj), ABILITIES, mon);
    c.hp = Math.max(0, Math.min(c.base.hp, mon.hp)); c.status = mon.status || null;
    c.statusTurns = (c.status === 'frost' || c.status === 'sleep') ? V11Status.normalize({ hp: 1, status: c.status, statusTurns: mon.statusTurns }).statusTurns : 0;
    for (const id of mon.moves) c.pp[id] = mon.pp[id] ?? MOVES[id].pp;
    c.heldItem = mon.heldItem || null; c.mine = isP && game.save.party.includes(mon);
    c.friendBoost = isP ? friendTier(mon).boost : 0;
    const ab = abilityOf(mon); if (ab !== c.ability) { c.ability = ab; c.abilityKind = ABILITIES[ab]?.kind; }
    return { mon, c, isP, slot, disp: c.hp, clip: 'idle', t0: performance.now() };
  };
  const sync = S => {
    if (!S) return;
    S.mon.hp = S.c.hp; S.mon.status = S.c.status; S.mon.statusTurns = S.c.statusTurns || 0;
    for (const id of S.mon.moves) if (id in S.c.pp) S.mon.pp[id] = S.c.pp[id];
    if (S.mon.heldItem && !S.c.heldItem) S.mon.heldItem = null;
  };
  const say = t => UI.say(t);
  const nm = S => (S.isP ? '' : 'Motstanderens ') + monName(S.mon);
  const aliveP = alive(party), P = [side(aliveP[0], true, 0), aliveP[1] ? side(aliveP[1], true, 1) : null];
  const eAlive = alive(enemy), E = [side(eAlive[0], false, 0), eAlive[1] ? side(eAlive[1], false, 1) : null];
  const everIn = new Set(P.filter(Boolean).map(S => S.mon));
  const seenBy = new Map(E.filter(Boolean).map(S => [S.mon, new Set(P.filter(Boolean).map(p => p.mon))]));   // XP: hvem som var ute mot hver fiende
  const activeP = () => P.filter(S => S && S.c.hp > 0), activeE = () => E.filter(S => S && S.c.hp > 0);
  const bench = (team, act) => team.filter(m => m.hp > 0 && !act.some(S => S && S.mon === m));

  // ---------- Tegning ----------
  let raf = 0, anim = null;
  function drawBg() {
    const bg = img(`assets/backgrounds/${bgName}.png`); ctx.imageSmoothingEnabled = false;
    if (bg.complete && bg.naturalWidth) { ctx.drawImage(bg, 0, 0, 320, 180, 0, -20, 640, 360); for (let y = 340; y < cv.height; y += 30) ctx.drawImage(bg, 0, 165, 320, 15, 0, y, 640, 30); }
    else { ctx.fillStyle = '#155e75'; ctx.fillRect(0, 0, cv.width, cv.height); }
    const g = ctx.createLinearGradient(0, 250, 0, cv.height); g.addColorStop(0, 'rgba(4,10,16,0)'); g.addColorStop(1, 'rgba(4,10,16,0.6)');
    ctx.fillStyle = g; ctx.fillRect(0, 250, cv.width, cv.height - 250);
  }
  const posOf = S => DOUBLE_POS[S.isP ? 'p' : 'e'][S.slot];
  function drawMonS(S, now) {
    if (!S || S.hidden || (S.disp <= 0.5 && S.clip !== 'faint')) return;
    const base = posOf(S), t = now - S.t0, sideName = S.isP ? 'back' : 'front';
    if (S.clip === 'faint' && t > 650) return;
    const lift = BFX.lift(S.mon.species, base.s, now);   // svevende monstre over plattformen, med skygge
    if (lift && S.clip !== 'faint') BFX.hoverShadow(ctx, base, lift);
    const pos = lift ? { ...base, y: base.y - lift } : base;
    if (!ANIM || !ANIM.monster(ctx, String(S.mon.species), sideName, pos.x, pos.y, S.clip, t, pos.s)) drawMon(ctx, S.mon.species, pos.x, pos.y - 45, 44, S.isP);
  }
  function bar(x, y, S, showNum) {
    const W = 200, Hh = showNum ? 44 : 36, mh = S.c.base.hp;
    S.disp += (S.c.hp - S.disp) * 0.18; if (Math.abs(S.c.hp - S.disp) < 0.4) S.disp = S.c.hp;
    const r = Math.max(0, S.disp / mh);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, W, Hh, 8); ctx.fillStyle = 'rgba(6,16,24,0.62)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.stroke(); ctx.restore();
    ctx.textAlign = 'left'; ctx.fillStyle = S.c.hp > 0 ? '#f8fafc' : '#94a3b8'; ctx.font = '700 13px system-ui'; ctx.fillText(monName(S.mon), x + 10, y + 16, 120);
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(226,232,240,.75)'; ctx.font = '600 11px system-ui'; ctx.fillText(`Lv ${S.mon.level}${S.c.status ? ' · ' + STATUS[S.c.status].short : ''}`, x + W - 10, y + 16);
    ctx.beginPath(); ctx.roundRect(x + 10, y + 23, W - 20, 6, 3); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
    if (r > 0) { ctx.beginPath(); ctx.roundRect(x + 10, y + 23, Math.max(4, (W - 20) * r), 6, 3); ctx.fillStyle = r > 0.5 ? '#4ade80' : r > 0.2 ? '#facc15' : '#f87171'; ctx.fill(); }
    if (showNum) { ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(241,245,249,.9)'; ctx.font = '600 11px system-ui'; ctx.fillText(`${Math.max(0, Math.round(S.disp))} / ${mh}`, x + W - 10, y + 41); }
    if (S.c.heldItem === 'v9_gruppekontrakt') { ctx.textAlign = 'left'; ctx.fillStyle = '#fde68a'; ctx.font = '600 10px system-ui'; ctx.fillText('🤝', x + 10, y + 41); }
  }
  function drawHud() {
    E.forEach((S, i) => S && bar(12, 10 + i * 42, S, false));
    P.forEach((S, i) => S && bar(428, 214 + i * 50, S, true));
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(253,230,138,.85)'; ctx.font = '700 11px system-ui'; ctx.fillText('DOBBELTKAMP', 320, 18);
  }
  function drawScene(now) {
    BFX.begin(ctx, now); drawBg(); BFX.ambient(ctx, now);
    for (const S of [...E, ...P]) drawMonS(S, now);
    BFX.end(ctx);
    drawHud();
  }
  const loop = now => { if (!anim) drawScene(now); raf = requestAnimationFrame(loop); };
  const wait = ms => (reduced ? Promise.resolve() : sleep(ms / speed));
  async function clip(S, name, ms = 500) { S.clip = name; S.t0 = performance.now(); await wait(ms); if (name !== 'faint') { S.clip = 'idle'; S.t0 = performance.now(); } }
  async function playMove(att, def, id, outcome) {
    const meta = typeof SIVING_ANIMATIONS !== 'undefined' ? SIVING_ANIMATIONS.moves[id] : null;
    if (!ANIM || reduced || !meta) return;
    anim = true;
    try {
      const lifted = S => { const p = posOf(S); return { ...p, y: p.y - BFX.lift(S.mon.species, p.s, 0) }; }, a = lifted(att), d = lifted(def);
      await SivingAnimationV5.animate(meta.durationMs / speed, t => {
        const now = performance.now(); BFX.begin(ctx, now); drawBg(); BFX.ambient(ctx, now);
        for (const S of [...E, ...P]) if (S && S !== att && S !== def) drawMonS(S, performance.now());
        ANIM.battleMove(ctx, id, { id: String(att.mon.species), side: att.isP ? 'back' : 'front', x: a.x, y: a.y },
          { id: String(def.mon.species), side: def.isP ? 'back' : 'front', x: d.x, y: d.y }, t * speed, { scale: a.s, outcome });
        BFX.end(ctx);
        drawHud();
      });
    } finally { anim = null; }
  }

  // ---------- Handlinger ----------
  async function narrate(att, def, move, ev) {
    const who = nm(att), target = nm(def);
    if (ev.skipped || ev.noPP) return;
    if (ev.flinch === true && ev.damage === undefined) return say(`${who} nølte og klarte ikke å handle!`);
    if (ev.paralyzed) return say(`${who} er lammet og klarer ikke å bevege seg!`);
    if (ev.frozen || ev.asleep) { await say(ev.asleep ? `${who} sover og kan ikke handle!` : `${who} er frosset fast!`); if (ev.expiredStatus) await say(ev.expiredStatus === 'sleep' ? `${who} våknet!` : `${who} tinet!`); return; }
    if (ev.confused) { Sound.sfx('hit'); await clip(att, 'hit', 350); return say(`${who} er forvirret og skadet seg selv! (−${ev.selfDamage} HP)`); }
    await say(move.target === 'self' || !move.power && ev.stage?.target === 'selfStage' ? `${who} bruker ${move.name}!` : `${who} bruker ${move.name} mot ${target}!`);
    if (ev.miss) { await playMove(att, def, move.id, 'miss'); return say('Men det bommet!'); }
    if ('guard' in ev) return say(ev.guard ? `${who} beskytter seg!` : 'Men beskyttelsen feilet!');
    if (ev.blocked) return say(`${target} beskyttet seg!`);
    if (ev.healed !== undefined && ev.damage === undefined) return say(`${who} fikk tilbake ${ev.healed} HP.`);
    await playMove(att, def, move.id, ev.immune ? 'immune' : 'hit');
    if (ev.immune) return say(`Det hadde ingen effekt på ${target}...`);
    if (ev.damage) {
      Sound.sfx(ev.crit ? 'critical' : 'hit'); BFX.hit(posOf(def), ev, def.c.hp <= 0); BFX.number(posOf(def), ev.damage, ev); await clip(def, 'hit', 300);
      if (ev.hits && ev.hits.length > 1) await say(`Traff ${ev.hits.length} ganger!`);
      if (ev.crit) await say('Fullträff!');
      if (ev.mult >= 4) await say('Det var dobbelt supereffektivt!'); else if (ev.mult > 1) await say('Det var svært effektivt!');
      else if (ev.mult > 0 && ev.mult < 1) await say('Det var lite effektivt...');
      if (att.c.dblBoost > 1 && !info.contractSaid) { info.contractSaid = true; await say('Gruppekontrakten gir et ekstra dytt!'); }
    }
    if (ev.healed) await say(`${who} sugde til seg ${ev.healed} HP.`);
    if (ev.recoil) await say(`${who} tok ${ev.recoil} i rekyl.`);
    if (ev.stage) { const st = ev.stage, name = st.target === 'selfStage' ? who : target;
      await say(st.value === 0 ? `${name} sitt ${STAT_NAMES[st.stat]} kan ikke endres mer.` : `${name} sitt ${STAT_NAMES[st.stat]} ${st.value > 0 ? 'økte' : 'sank'}${Math.abs(st.value) > 1 ? ' kraftig' : ''}!`); }
    if (ev.status) await say(ev.status === 'sleep' ? `${target} sovnet!` : `${target} ble ${STATUS[ev.status].name}!`);
    if (ev.cleansed) await say(`${who} er kvitt alle statuseffekter.`);
    if (ev.flinch) await say(`${target} nøler!`);
  }
  const partner = S => (S.isP ? P : E).find(o => o && o !== S && o.c.hp > 0);
  async function act(att, def, move) {
    const pa = partner(att);
    att.c.dblBoost = pa && (pa.c.heldItem === 'v9_gruppekontrakt' || pa.mon.heldItem === 'v9_gruppekontrakt') ? 1.1 : 1;
    const ev = RULES.executeMove(att.c, def.c, move, TYPE_CHART, rng);
    try { await narrate(att, def, move, ev); } finally { att.c.dblBoost = 1; }
    for (const S of [def, att]) if (S.c.itemUsed) { const used = S.c.itemUsed; S.c.itemUsed = null; await say(used === 'studentflaks' ? `${monName(S.mon)} holdt ut takket være ${HELD.studentflaks.name}!` : `${HELD[used].name} tok av for treffet! Den er brukt opp.`); }
    sync(att); sync(def);
  }
  // Mål: valgt fiende; er den slått ut, treffer angrepet den andre
  const retarget = (S, want) => { const foes = S.isP ? activeE() : activeP(); return foes.includes(want) ? want : foes[0] || null; };
  function enemyChoice(S) {
    const foes = activeP(); if (!foes.length) return null;
    const scored = foes.map(f => { const mv = RULES.aiPickMove(S.c, f.c, S.mon.moves, MOVES, TYPE_CHART); const est = mv.power ? RULES.typeEffectiveness(mv.type, SPECIES[f.mon.species], TYPE_CHART) * mv.power / Math.max(1, f.c.hp / f.c.base.hp + 0.5) : 1; return { f, mv, est }; });
    scored.sort((a, b) => b.est - a.est);
    const pick = Math.random() < 0.75 ? scored[0] : scored[scored.length - 1];
    return { t: 'move', S, move: pick.mv, target: pick.f };
  }
  const moveOpt = (S, id) => {
    const m = MOVES[id];
    return { html: moveCard(id, S.c.pp, monTypes(S.mon)), disabled: (S.c.pp[id] ?? 0) <= 0 };
  };
  // Spilleren velger for hvert aktivt monster. Tilbake (Esc/B/«Tilbake») går ett steg tilbake.
  async function chooseActions() {
    const acts = [], slots = activeP();
    let i = 0;
    while (i < slots.length) {
      const S = slots[i];
      const a = await UI.choose(`Hva skal ${monName(S.mon)} gjøre?${slots.length > 1 ? ` (${i + 1} av ${slots.length})` : ''}`, battleActions(['Angrip', 'Bytt', { html: 'Sekk <small>(ikke i dobbeltkamp)</small>', disabled: true }]), { cancel: i > 0, columns: 2 });
      if (a === -1) { i--; acts.pop(); continue; }
      if (a === 0) {
        const usable = S.mon.moves.filter(id => (S.c.pp[id] ?? 0) > 0);
        let move, target = null;
        if (!usable.length) move = RULES.STRUGGLE;
        else {
          const mi = await UI.choose(`Velg angrep for ${monName(S.mon)}`, S.mon.moves.map(id => moveOpt(S, id)), { columns: 2 });
          if (mi === -1) continue;
          move = MOVES[S.mon.moves[mi]];
        }
        const foes = activeE();
        if (move.target !== 'self' && foes.length > 1) {
          const ti = await UI.choose(`Hvem skal ${monName(S.mon)} angripe med ${move.name}?`, foes.map(f => {
            const eff = move.power ? RULES.typeEffectiveness(move.type, SPECIES[f.mon.species], TYPE_CHART) : 1;
            return { html: `${esc(monName(f.mon))} <small>${Math.round(100 * f.c.hp / f.c.base.hp)} % HP${eff !== 1 && move.power ? ' · ' + (eff === 0 ? 'ingen effekt' : eff > 1 ? 'effektivt ×' + eff : 'svakt ×' + eff) : ''}</small>` };
          }), { columns: 2 });
          if (ti === -1) continue;
          target = foes[ti];
        } else target = foes[0];
        acts.push({ t: 'move', S, move, target }); i++;
      } else if (a === 1) {
        const taken = acts.filter(x => x.t === 'switch').map(x => x.to);
        const opts2 = bench(party, P).filter(m => !taken.includes(m));
        if (!opts2.length) { await say('Ingen andre på laget kan bytte inn nå.'); continue; }
        const k = await UI.choose(`Hvem skal inn for ${monName(S.mon)}?`, opts2.map(m => ({ html: `${esc(monName(m))} <small>Lv ${m.level} · ${m.hp}/${maxHp(m)} HP</small>` })), { columns: 2 });
        if (k === -1) continue;
        acts.push({ t: 'switch', S, to: opts2[k] }); i++;
      }
    }
    return acts;
  }
  async function switchIn(slot, mon, isP) {
    const arr = isP ? P : E, old = arr[slot];
    if (old) sync(old);
    const S = arr[slot] = side(mon, isP, slot);
    if (isP) { everIn.add(mon); for (const set of seenBy.values()) set.add(mon); }
    else { seenBy.set(mon, new Set(activeP().map(p => p.mon))); game.markSeen(mon.species); }
    Sound.cry(mon.species); await clip(S, 'enter', 400);
    return S;
  }
  async function enemyFainted(S) {
    await clip(S, 'faint', 600); S.hidden = true;
    await say(`Motstanderens ${monName(S.mon)} besvimte!`);
    const total = Math.floor(SPECIES[S.mon.species].xp * S.mon.level / 5 * 1.5);
    const got = alive([...(seenBy.get(S.mon) || [])]);
    for (const m of got) await gainXp(m, Math.max(1, Math.floor(total / got.length)), say);
    if (game.save.medals.length >= 1 && Settings.cfg.xpShare !== false) for (const m of alive(party).filter(m => !got.includes(m))) await gainXp(m, Math.max(1, Math.floor(total * 0.5)), say);
    game.gainPlayerXp(Math.ceil(S.mon.level / 2));
    for (const Q of activeP()) { const keep = Q.c; const n = side(Q.mon, true, Q.slot); n.c.stages = keep.stages; n.c.confusion = keep.confusion; n.disp = keep.hp; P[Q.slot] = n; }   // nye stats etter level
    const next = bench(enemy, E)[0];
    if (!next) { E[S.slot] = null; return; }
    await say(`${foeName} sender ut ${monName(next)}!`);
    await switchIn(S.slot, next, false);
  }
  async function playerFainted(S) {
    info.faints++; addFriend(S.mon, FR.gains.faint);
    await clip(S, 'faint', 600); S.hidden = true;
    await say(`${monName(S.mon)} besvimte!`);
    const opts2 = bench(party, P);
    if (!opts2.length) { P[S.slot] = null; return; }
    const k = await UI.choose('Hvem skal ut?', opts2.map(m => ({ html: `${esc(monName(m))} <small>Lv ${m.level} · ${m.hp}/${maxHp(m)} HP</small>` })), { cancel: false, columns: 2 });
    const S2 = await switchIn(S.slot, opts2[Math.max(0, k)], true);
    await say(`Kom igjen, ${monName(S2.mon)}!`);
  }
  async function cleanup() {
    for (const S of [...E]) if (S && S.c.hp <= 0 && !S.hidden) await enemyFainted(S);
    for (const S of [...P]) if (S && S.c.hp <= 0 && !S.hidden) await playerFainted(S);
  }
  const ended = () => (!activeE().length && !bench(enemy, E).length ? 'win' : !activeP().length && !bench(party, P).length ? 'lose' : null);

  // ---------- Start ----------
  BFX.reset(bgName); battleBackdrop(bgName);
  await battleIntroFx(opts.boss ? 'boss' : 'trainer');
  overlay.hidden = false; document.getElementById('transition')?.classList.remove('flash', 'bars');
  raf = requestAnimationFrame(loop);
  const areaTrack = Sound.track; Sound.battle(opts);
  let result = null;
  try {
    for (const S of [...E, ...P]) if (S) S.hidden = true;
    await say(P[1] ? `${foeName} utfordrer deg til dobbeltkamp! To mot to.` : `${foeName} utfordrer deg til dobbeltkamp! Du har bare ett monster som kan kjempe, så det blir to mot én.`);
    for (const S of E) if (S) { S.hidden = false; game.markSeen(S.mon.species); Sound.cry(S.mon.species); await clip(S, 'enter', 300); }
    await say(`${foeName} sender ut ${E.filter(Boolean).map(S => monName(S.mon)).join(' og ')}!`);
    UI.portrait(null);
    for (const S of P) if (S) { S.hidden = false; Sound.cry(S.mon.species); await clip(S, 'enter', 300); }
    await say(`Kom igjen, ${P.filter(Boolean).map(S => monName(S.mon)).join(' og ')}!`);
    if (P[1] && P.some(S => S.mon.heldItem === 'v9_gruppekontrakt')) await say('Gruppekontrakten er signert: partneren gjør 10 % mer skade.');
    while (!result) {
      RULES.beginTurn(...[...P, ...E].filter(Boolean).map(S => S.c));
      const mine = await chooseActions();
      // Bytter først, så angrep etter prioritet og fart
      for (const a of mine.filter(a => a.t === 'switch')) { await say(`${monName(a.S.mon)}, kom tilbake!`); const S2 = await switchIn(a.S.slot, a.to, true); await say(`Kom igjen, ${monName(S2.mon)}!`); }
      const moves = [...mine.filter(a => a.t === 'move'), ...activeE().map(enemyChoice).filter(Boolean)];
      moves.sort((a, b) => RULES.turnOrder(a.S.c, a.move, b.S.c, b.move)[0] === 0 ? -1 : 1);
      for (const a of moves) {
        if (a.S.c.hp <= 0 || (a.S.isP ? P : E)[a.S.slot] !== a.S) continue;
        const tgt = a.move.target === 'self' ? a.S : retarget(a.S, a.target);
        if (!tgt) break;
        await act(a.S, tgt.c.hp > 0 ? tgt : a.S, a.move);
        if (!activeE().length || !activeP().length) break;
      }
      // Slutten av turen
      const all = [...P, ...E].filter(S => S && S.c.hp > 0), res = RULES.endTurn(...all.map(S => S.c));
      for (let k = 0; k < all.length; k++) {
        const S = all[k], r = res[k] || {}; sync(S);
        if (r.residual) await say(`${nm(S)} tar ${r.residual} skade av å være ${STATUS[S.c.status].name}.`);
        if (r.regenerated) await say(`${nm(S)} henter seg inn (${ABILITIES[S.c.ability]?.name || 'evne'}).`);
        if (r.item) await say(`${nm(S)} drikker fra ${HELD.kaffetermos.name} (+${r.item} HP).`);
      }
      await cleanup();
      result = ended();
    }
    for (const S of [...P, ...E]) sync(S);
    if (result === 'win') { Sound.sfx('badge'); for (const m of party) await checkEvolution(m, say); }
    info.v8.participants = [...everIn].map(m => m.uid); info.v8.activeTypes = activeP()[0] ? monTypes(activeP()[0].mon) : [];
    achievementsAfterBattle(opts, result, info); friendshipAfterBattle(opts, result, [...everIn]);
    if (result === 'win') { const s = game.save; s.stats.doubleWins = (s.stats.doubleWins || 0) + 1; }
  } finally {
    cancelAnimationFrame(raf); overlay.hidden = true;
    if (areaTrack) Sound.music(areaTrack); else Sound.area();
  }
  return result;
}

// Trenere som kjemper to og to (lag med minst to monstre)
const DOUBLE_TRAINERS = ['moholt_kollektiv', 'agent_hc1', 'agent_berg2', 'aar_group', 'abak_lan', 'drag_debate', 'base_agent'];
for (const id of DOUBLE_TRAINERS) if (typeof TRAINERS !== 'undefined' && TRAINERS[id]) TRAINERS[id].double = true;
