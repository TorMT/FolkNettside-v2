// V8 E: kamp-AI for fagmestere og bosser (V8-pakkens data/boss_strategies.json). Vanlige trenere og ville monstre
// bruker fortsatt RULES.aiPickMove (enkle scorer). AI-en bruker bare kjent informasjon: den ser aldri hva spilleren har
// valgt denne turen. Ingen regler eller tall i kampmotoren endres; dette velger bare trekk.
const BOSS_STRATEGY = {"gym1":{"identity":"regn og STAB","policy":"heal ved lav HP, Hav-STAB, status","switchCooldownTurns":2},"gym2":{"identity":"status","policy":"gift, deretter skade; ikke repetér status","switchCooldownTurns":2},"gym3":{"identity":"fysisk tank","policy":"DEF, recoil, Stål-STAB","switchCooldownTurns":2},"gym4":{"identity":"fart","policy":"lammelse, prioritet, speed","switchCooldownTurns":2},"gym5":{"identity":"defensiv","policy":"Berg, hazards først etter implementert","switchCooldownTurns":2},"gym6":{"identity":"utholdenhet","policy":"heal, drain, DEF","switchCooldownTurns":2},"gym7":{"identity":"spesial","policy":"spatk, kontroll, coverage","switchCooldownTurns":2},"gym8":{"identity":"dekning","policy":"bytt ved alvorlig typeulempe","switchCooldownTurns":2},"rektor":{"identity":"balansert","policy":"switch, coverage, prioritet","switchCooldownTurns":2},"eksamen":{"identity":"ressursstyring","policy":"PP, flere faser via lag, ingen uendelig heal","switchCooldownTurns":2}};
const BOSS_IDS = new Set(Object.keys(BOSS_STRATEGY));
const BOSS_SWITCHING = false;
const isBoss = id => !!id && (BOSS_IDS.has(id) || /^(gym\d|rektor|nth|sensor|master|league|liga|elite|e4_)/i.test(id));

// Forventet skade (midtverdi av tilfeldigheten) × treffsikkerhet
function aiExpected(a, d, m) {
  if (!m.power) return 0;
  if (RULES.typeEffectiveness(m.type, d, TYPE_CHART) === 0) return 0;
  return RULES.damage(a, d, m, TYPE_CHART, () => 0.5).amount * Math.min(100, m.acc || 100) / 100;
}
function bossScore(E, P, id, strat) {
  const m = { id, ...MOVES[id] }, e = m.effect || {}, a = E.c, d = P.c, hpA = a.hp / a.base.hp;
  if ((a.pp[id] ?? 0) <= 0) return -1;
  let v = aiExpected(a, d, m);
  // KO nå er det viktigste; prioritet hvis den er tregere og kan avslutte
  if (v && v >= d.hp) v += d.base.hp * (0.6 + (m.priority > 0 ? 0.4 : 0));
  if (m.heal) v = hpA < 0.4 ? Math.min(a.base.hp - a.hp, a.base.hp * m.heal) * (strat.policy.includes('heal') ? 1.3 : 1) : 0;
  if (e.kind === 'status' && !m.power) {
    // Statusangrep bare mot et mål som kan få statusen (ikke allerede har en, ikke immun rett etter oppvåkning)
    v = !d.status && d.statusImmune !== e.value ? d.base.hp * 0.18 * (e.chance || 1) * (m.acc || 100) / 100 : 0;
    if (strat.identity === 'status') v *= 1.6;
  } else if (e.kind === 'status' && d.status) v *= 0.95;
  if (e.kind === 'selfStage' && !m.power) v = a.stages[e.stat] < 2 && hpA > 0.5 ? d.base.hp * 0.12 : 0;
  if (e.kind === 'targetStage' && !m.power) v = d.stages[e.stat] > -2 ? d.base.hp * 0.08 : 0;
  if (e.kind === 'recoil') v *= hpA < 0.3 ? 0.6 : 0.9;
  if (e.kind === 'guard') v = a.guardChain === 0 && hpA < 0.5 ? d.base.hp * 0.05 : 0;
  // STAB-identitet og spesialist: litt ekstra for egen type / kategori
  if (m.power && strat.policy.includes('STAB') && a.types.includes(m.type)) v *= 1.1;
  if (m.power && strat.identity === 'spesial' && m.category === 'special') v *= 1.08;
  // PP: spar det siste PP-et på det beste angrepet hvis noe annet er nesten like bra (avgjøres i sorteringen)
  return v;
}
// Velger trekk for en boss/fagmester: utgangspunktet er motorens egen AI (RULES.aiPickMove, målt sterkest i
// tools/balance-sim.mjs), med to rettelser: et sikkert KO tas alltid (prioritet først), og statusangrep brukes aldri
// mot et mål som ikke kan få statusen. Den fulle scoringen over (bossScore) brukes bare som tie-break.
function bossPickMove(E, P, trainerId, rng = Math.random) {
  const strat = BOSS_STRATEGY[trainerId] || { identity: 'taktisk', policy: 'STAB', switchCooldownTurns: 2 };
  const opts = E.mon.moves.filter(id => (E.c.pp[id] ?? 0) > 0 && MOVES[id]);
  if (!opts.length) return RULES.STRUGGLE;
  const ko = opts.map(id => ({ id, ...MOVES[id] })).filter(m => m.power && (m.acc || 100) >= 90 && RULES.damage(E.c, P.c, m, TYPE_CHART, () => 0).amount >= P.c.hp)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0) || bossScore(E, P, b.id, strat) - bossScore(E, P, a.id, strat));
  if (ko.length) return ko[0];
  const base = RULES.aiPickMove(E.c, P.c, E.mon.moves, MOVES, TYPE_CHART, rng);
  const e = base && base.effect;
  if (base && !base.power && e && e.kind === 'status' && (P.c.status || P.c.statusImmune === e.value)) {
    const alt = opts.filter(id => MOVES[id].power).sort((a, b) => bossScore(E, P, b, strat) - bossScore(E, P, a, strat))[0];
    if (alt) return { id: alt, ...MOVES[alt] };
  }
  return base;
}
// Bytte: bare bosser med «bytt ved alvorlig typeulempe» (eller taktiske), maks hvert 2. tur. Kriterium: motstanderen
// forventes å slå ut det aktive monsteret på to treff, og et monster på benken tåler det vesentlig bedre.
function bossWantsSwitch(E, P, team, trainerId, state) {
  const strat = BOSS_STRATEGY[trainerId];
  // Avslått: tools/balance-sim.mjs viste at bytte svekker bossen (gym8 mot Stål-starter: 22 % → 45 % spillerseier),
  // fordi byttet gir spilleren et fritt angrep. Beholdes for senere justering.
  if (!BOSS_SWITCHING || !strat || !/bytt/.test(strat.policy)) return -1;
  if (state.turn - (state.lastSwitch ?? -99) <= (strat.switchCooldownTurns || 2)) return -1;
  // Bytte koster en tur (motstanderen får et fritt angrep), så bare når det aktive monsteret ellers blir slått ut nå,
  // ikke selv kan slå ut motstanderen, og benken både tåler angrepet (under 35 % skade) og truer tilbake.
  const threat = (att, attMoves, c) => Math.max(0, ...attMoves.filter(id => MOVES[id]?.power).map(id => aiExpected(att, c, { id, ...MOVES[id] })));
  if (threat(P.c, P.mon.moves, E.c) < E.c.hp) return -1;
  if (threat(E.c, E.mon.moves, P.c) >= P.c.hp) return -1;
  let best = -1, bestScore = 0;
  team.forEach((m, i) => {
    if (m === E.mon || m.hp <= 0) return;
    const c = RULES.createCombatant(SPECIES[m.species], m.level, m.moves.map(moveObj), ABILITIES, m);
    c.hp = m.hp;
    const taken = threat(P.c, P.mon.moves, c) / Math.max(1, c.hp), dealt = threat(c, m.moves, P.c) / Math.max(1, P.c.hp);
    if (taken < 0.35 && dealt >= 0.4 && dealt - taken > bestScore) { best = i; bestScore = dealt - taken; }
  });
  return best;
}
