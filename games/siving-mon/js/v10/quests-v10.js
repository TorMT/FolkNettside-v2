// Siving-Mon V10 – oppgraderte V9-oppdrag (20) og oppdragskjeder (6) fra V10-pakken.
// Et oppgradert oppdrag har egne delmål: undersøke det merkede objektet, lese oppslaget, svare på en quiz,
// fange arter etter start, vise vennskap, registrere funn eller ha fullført et annet oppdrag.
// Belønning og V9-gjenstander gis nøyaktig én gang (samme felt som V9 bruker). Gamle lagringer som alt har
// funnet eller fullført oppdraget regnes som ferdige. Lastes etter v9/maps-v9.js og v10/map-qol.js.
const V10Q = (() => {
  const C9 = V9_CONTENT, C = V10_CONTENT, UP = C.quest_upgrades, QZ = C.quizzes;
  const q9 = id => C9.quests.find(q => q.id === id);
  const v9s = () => V9.state();
  const state = id => (v9s().quests[id] ||= { started: false, found: false, done: false });
  const STEP_TEXT = { inspect_goal: 'Undersøk det merkede objektet', inspect_info: 'Les oppslaget i rommet', quiz: 'Svar riktig ved det merkede objektet',
    catch_hav_2: 'Fang to ulike Hav-arter', catch_local_1: 'Fang et monster her inne', friendship_100: 'Ha et monster med minst 100 i vennskap på laget',
    minerals_3: 'Registrer tre mineraler', pins_1: 'Registrer en pin', revolve_done: 'Fullfør oppdraget i Revolve-verkstedet' };
  function stepDone(u, p, step) {
    const s = game.save, sd = p.steps || {};
    if (p.found || p.done) return true;
    switch (step) {
      case 'inspect_goal': case 'inspect_info': case 'quiz': return !!sd[step];
      case 'catch_hav_2': return new Set((p.catches || []).filter(c => SPECIES[c.species]?.types.includes('HAV')).map(c => c.species)).size >= 2;
      case 'catch_local_1': return (p.catches || []).some(c => c.map === u.area);
      case 'friendship_100': return s.party.some(m => (m.friendship || 0) >= 100);
      case 'minerals_3': return V9.count('mineral') >= 3;
      case 'pins_1': return V9.count('pin') >= 1;
      case 'revolve_done': return !!v9s().quests.v9_revolve_quest?.done;
    }
    return false;
  }
  const missing = (u, p) => u.steps.filter(st => !stepDone(u, p, st));
  // Gamle lagringer: flagg fra før oppgraderingen teller
  function legacy(u, p) {
    const f = game.save.flags;
    if (f[u.legacyDoneFlag] && !p.done) { p.started = p.found = p.done = true; }
    if (f[u.legacyEvidenceFlag] && !p.found) { p.started = p.found = true; }
  }
  async function askQuiz(G, u, p) {
    const z = QZ[u.area]; if (!z) { (p.steps ||= {}).quiz = true; return true; }
    const i = await G.choose(z.q, z.options);
    if (i === z.answer) { (p.steps ||= {}).quiz = true; game.autosave(); await G.say('Riktig! ' + z.explanation); return true; }
    await G.say('Ikke helt. Les oppslagene i rommet og prøv igjen.');
    return false;
  }
  async function npc(G, u, q) {
    const p = state(u.id), name = q.npc, d = u.dialogue;
    legacy(u, p);
    if (p.done) return G.scene(d.repeat.map(l => [name, l]));
    if (!p.started) { p.started = true; p.steps = {}; p.catches = []; game.autosave(); return G.scene(d.start.map(l => [name, l])); }
    const left = missing(u, p);
    if (left.length) { await G.scene(d.active.map(l => [name, l])); return G.say('Gjenstår: ' + left.map(x => STEP_TEXT[x] || x).join(' · ') + '.'); }
    // Ferdig: lås før UI, så dobbeltklikk og reload ikke gir dobbel belønning
    p.found = true; p.done = true; game.save.flags[q.evidenceFlag] = true; game.save.flags[q.doneFlag] = true;
    G.give(u.reward.item, u.reward.qty);
    for (const it of C9.items.filter(it => it.sourceQuest === u.id)) v9s().items[it.id] = (v9s().items[it.id] || 0) + 1;
    game.autosave();
    await G.scene(d.done.map(l => [name, l]));
    await G.say(`Du fikk ${u.reward.qty} × ${ITEMS[u.reward.item].name}.`);
  }
  async function goal(G, u, q) {
    const p = state(u.id); legacy(u, p);
    if (!p.started) return G.say('Et merket objekt. Spør personen ved inngangen.');
    if (p.done || p.found) return G.say('Du har allerede registrert dette.');
    p.steps ||= {};
    let said = false;
    if (u.steps.includes('inspect_goal') && !p.steps.inspect_goal) { p.steps.inspect_goal = true; game.autosave(); await G.scene(q.found); said = true; }
    if (u.steps.includes('quiz') && !p.steps.quiz) { await askQuiz(G, u, p); said = true; }
    if (!said) await G.say(missing(u, p).length ? 'Her er alt registrert. Se hva som gjenstår i oppdragsloggen.' : 'Alt er klart. Gå tilbake til ' + q.npc + '.');
    else if (!missing(u, p).length) await G.say('Alt er klart. Gå tilbake til ' + q.npc + '.');
  }
  // Installer: overstyr bare oppgraderte oppdrag
  for (const u of UP) {
    const q = q9(u.id); if (!q) continue;
    EVENTS[u.id] = G => npc(G, u, q);
    EVENTS[u.id + '_goal'] = G => goal(G, u, q);
    const info = EVENTS[u.area + '_info'];
    if (u.steps.includes('inspect_info')) EVENTS[u.area + '_info'] = async G => {
      await info(G);
      const p = state(u.id);
      if (p.started && !p.done && !(p.steps ||= {}).inspect_info) { p.steps.inspect_info = true; game.autosave(); toast('Oppslaget er registrert.'); }
    };
  }
  // Fangster etter at et fangstoppdrag er startet
  const _ach = achievementsAfterBattle;
  achievementsAfterBattle = function (opts, result, info) {
    const r = _ach(opts, result, info);
    if (result === 'caught' && opts.wild && opts.team?.[0]) for (const u of UP) {
      if (!u.steps.some(st => st.startsWith('catch_'))) continue;
      const p = v9s().quests[u.id]; if (!p?.started || p.done) continue;
      (p.catches ||= []).push({ species: opts.team[0].species, map: game.save.map });
    }
    return r;
  };

  // ---------- Kjeder: gis av V10-steder, krever at to V9-oppdrag er fullført ----------
  const chains = () => (game.save.v10 ||= {}).chains ||= {};
  const qDone = id => !!(v9s().quests[id]?.done || game.save.flags[q9(id)?.doneFlag]);
  const prevSite = typeof V10_ON_SITE === 'function' ? V10_ON_SITE : null;
  V10_ON_SITE = async (G, site) => {
    if (prevSite) await prevSite(G, site);
    const ch = C.quest_chains.find(c => c.giver === site.id); if (!ch) return;
    const c = (chains()[ch.id] ||= { started: false, done: false }), name = site.name, d = ch.dialogue;
    if (c.done) return;
    if (!c.started) { c.started = true; game.autosave(); return G.scene(d.start.map(l => [name, l])); }
    const left = ch.requiredQuests.filter(id => !qDone(id));
    if (left.length) { await G.scene(d.active.map(l => [name, l])); return G.say('Gjenstår: ' + left.map(id => { const a = C9.areas.find(x => x.quest === id); return a ? a.name : id; }).join(' og ') + '.'); }
    c.done = true; G.give(ch.reward.item, ch.reward.qty); game.autosave();
    await G.scene(d.done.map(l => [name, l]));
    await G.say(`Du fikk ${ch.reward.qty} × ${ITEMS[ch.reward.item].name}.`);
  };
  // Oppdragsloggen viser startede kjeder og hva som gjenstår i oppgraderte oppdrag
  const _log = questLog;
  questLog = function () {
    const L = _log(), s = game.save;
    for (const ch of C.quest_chains) {
      const c = s.v10?.chains?.[ch.id]; if (!c?.started) continue;
      if (c.done) L.finished.push({ title: ch.title });
      else L.active.push({ title: ch.title, text: `Fullfør: ${ch.requiredQuests.map(id => { const a = C9.areas.find(x => x.quest === id); return (qDone(id) ? '✓ ' : '') + (a ? a.name : id); }).join(', ')}.` });
    }
    for (const a of L.active) {
      const u = UP.find(u => { const q = q9(u.id), ar = C9.areas.find(x => x.id === u.area); return q && ar && a.title === `${ar.name}: ${q.npc}`; });
      if (u) { const p = state(u.id), left = missing(u, p); a.text = `${u.title}: ${left.length ? left.map(x => STEP_TEXT[x] || x).join(' · ') : 'Gå tilbake til ' + q9(u.id).npc + '.'}`; }
    }
    return L;
  };
  return { UP, stepDone, missing, state };
})();
