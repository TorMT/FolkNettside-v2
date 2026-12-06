// Siving-Mon V9 – systemene fra js/v9/systems.mjs koblet inn i spillet (klassisk skript, samme regler).
// Feltevner (følgeren eller monsteret selv), værstyrte arter i V9-rommene, fiskenivåer og malm, V9-gjenstander
// (holdegjenstander i V6-systemet, nøkler i sekken), daglige verdenshendelser og skjulte V9-prestasjoner.
// Alt er valgfritt sideinnhold: ingen hovedhistorie avhenger av det. Lastes etter variety.js.
const V9SYS = (() => {
  const C = V9_CONTENT, areaById = Object.fromEntries(C.areas.map(a => [a.id, a]));
  const ABIL = C.field_abilities, ITEMDEF = Object.fromEntries(C.items.map(i => [i.id, i]));
  const st = () => V9.state();

  // ---------- Feltevner ----------
  const abilityOf9 = species => ABIL.find(d => d.species.includes(+species)) || null;
  const followerAbility = () => { const m = typeof followerMon === 'function' && followerMon(); return m ? abilityOf9(m.species) : null; };
  const has = id => followerAbility()?.id === id;

  // Kamuflasje: 30 % færre tilfeldige villmøter (gress); fisking og hendelser er ikke tilfeldige møter.
  let fishing = false;
  const _wild = wildEncounter;
  wildEncounter = async function (table) {
    if (!fishing && has('v9_camouflage') && Math.random() < 1 - followerAbility().params.encounterFactor) return false;
    return _wild(table);
  };

  // Magnetisk/Høyspenning: relativ vekt for en type ×2. Værtillegg for V9-rommene (bare når været/tiden stemmer).
  const _rows = encounterRows;
  encounterRows = function (table, w = currentWeather()) {
    let rows = _rows(table, w).map(r => ({ ...r }));
    for (const r of C.weather_additions) if (r.area === table && (r.weather.includes('any') || r.weather.includes(w.kind)) && r.time.includes(w.period)
      && !WEATHER_POLICY.restricted.includes(r.species) && SPECIES[r.species]) {
      const old = rows.find(x => x.species === r.species), a = areaById[r.area];
      if (old) old.weight += r.weight; else rows.push({ species: r.species, min: a.level[0], max: a.level[1], weight: r.weight });
    }
    // Vær-/tidsartene som V9-tabellene hadde (maps-v9.js tok dem ut for å være sikker) kommer tilbake når vilkåret er oppfylt.
    for (const r of C.encounters[table] || []) if (spawnRule(r.species) && spawnAllowed(r.species, w) && !rows.some(x => x.species === r.species))
      rows.push({ species: r.species, min: r.minLevel, max: r.maxLevel, weight: r.weight });
    const ab = followerAbility();
    if (ab?.params.weightType) rows = rows.map(r => SPECIES[r.species]?.types.includes(ab.params.weightType) ? { ...r, weight: r.weight * ab.params.factor } : r);
    return rows;
  };

  // ---------- Fisking: Lokkemat og fiskenivåer ----------
  const METHODS = C.encounter_methods;
  for (const m of METHODS) ENCOUNTERS['v9m_' + m.id] = m.species.filter(id => SPECIES[id]).map(id => [SPECIES[id].name, m.level[0], m.level[1], 10]);
  const methodOk = m => { const s = game.save, u = m.unlock;
    return (s.medals.length >= (u.minMedals || 0)) && (!u.item || !!s.bag[u.item]) && (!u.distinctFishSpecies || new Set(st().fishSpecies || []).size >= u.distinctFishSpecies); };
  function fishMiss(base) { return has('v9_bait') ? followerAbility().params.fishMiss : base; }
  // Dypere fiske når det er låst opp: 35 % av nappene kommer fra det høyeste opplåste nivået.
  function fishTable(table) {
    const tiers = METHODS.filter(m => m.method === 'fish' && m.id !== 'fish_basic' && methodOk(m));
    return tiers.length && Math.random() < 0.35 ? 'v9m_' + tiers[tiers.length - 1].id : table;
  }
  const _fish = fish;
  fish = async function (fromBag) { fishing = true; try { return await _fish(fromBag); } finally { fishing = false; } };
  // Registrer arter du har fått på kroken (krav for dypere fiske).
  const _ach = achievementsAfterBattle;
  achievementsAfterBattle = function (opts, result, info) {
    const v = st();
    if (fishing && opts.wild && opts.team?.[0]) { v.fishSpecies = v.fishSpecies || []; if (!v.fishSpecies.includes(opts.team[0].species)) v.fishSpecies.push(opts.team[0].species); }
    // Frivillige V9-feltkamper vunnet uten KOK på laget
    if (result === 'win' && opts.trainer && C.trainers.some(t => t.id === opts.trainer) && !game.save.party.some(m => m.heldItem === 'kok')) v.fieldWins[opts.trainer] = 1;
    const r = _ach(opts, result, info); check(); return r;
  };

  // Malm: med Geologhammer gir et allerede registrert mineral et villmøte, én gang per dag per sted.
  const ore = METHODS.find(m => m.id === 'ore');
  for (const c of C.collectibles.filter(c => c.kind === 'mineral')) {
    const prev = EVENTS[c.id];
    EVENTS[c.id] = async G => {
      const v = st(), day = osloNow().day;
      if (!v.collections[c.id] || !ore || !methodOk(ore)) return prev(G);
      v.oreDay = v.oreDay || {};
      if (v.oreDay[c.id] === day) return G.say('Du har allerede banket løs en prøve her i dag.');
      v.oreDay[c.id] = day; game.autosave();
      await G.say('Du banker med Geologhammeren … Noe rører seg i steinen!');
      await withBusy(() => _wild('v9m_ore'));
    };
  }

  // Trær (riste), terminaler og tønner (undersøke): et villmøte én gang per dag per objekt når metoden er låst opp.
  const DECO_METHOD = { oak: 'tree', birch: 'tree', small_tree: 'tree', bush: 'tree', computer: 'terminal', server_rack: 'terminal', barrel: 'bin' };
  const DECO_TEXT = { tree: ['Du rister i treet …', 'Treet står stille. Det er bare et tre.'], terminal: ['Du logger inn på terminalen …', 'Terminalen ber om et passord du ikke har.'], bin: ['Du kikker ned i tønna …', 'Bare gamle kvitteringer.'] };
  async function deco(o, m) {
    const kind = DECO_METHOD[o.img], meth = kind && METHODS.find(x => x.id === kind);
    if (!meth || !game.save.flags.starter_chosen) return false;
    const [hit, miss] = DECO_TEXT[kind];
    if (!methodOk(meth)) return kind === 'tree' ? false : (await UI.say(miss), true);
    const v = st(), day = osloNow().day, key = m.id + ':' + o.x + ',' + o.y;
    v.decoDay = v.decoDay || {};
    if (v.decoDay[key] === day) { await UI.say(miss); return true; }
    v.decoDay[key] = day; game.autosave();
    await UI.say(hit);
    if (Math.random() < 0.6) await _wild('v9m_' + kind); else await UI.say('Ingenting denne gangen.');
    return true;
  }

  // ---------- Gjenstander fra V9-oppdragene ----------
  for (const it of C.items) {
    if (it.type === 'held') HELD[it.id] = { id: it.id, name: it.name, description: it.desc, kind: 'v9', effect: it.effect, consumable: !!it.effect.consumed, icon: 'assets/v9/items/' + it.id + '.png', price: 0 };
    else if (it.type === 'key') ITEMS[it.id] = { name: it.name, kind: 'key', info: it.desc };
    else ITEMS[it.id] = { name: it.name, kind: 'heal', hp: 9999, v9full: true, info: it.desc + ' Gjenoppretter all HP og PP og fjerner status.' };
  }
  // Oppdragene la gjenstandene i save.v9.items. Flytt dem én gang inn i de vanlige beholdningene.
  function install() {
    const s = game.save; if (!s) return;
    const v = st(); v.installed = v.installed || {};
    for (const [id, n] of Object.entries(v.items || {})) {
      const def = ITEMDEF[id]; if (!def || !n) continue;
      const done = v.installed[id] || 0; if (n <= done) continue;
      if (def.type === 'held') s.held[id] = (s.held[id] || 0) + (n - done); else s.bag[id] = (s.bag[id] || 0) + (n - done);
      v.installed[id] = n;
    }
  }
  const _use = useItemOutside;
  useItemOutside = async function (key) {
    const it = ITEMS[key];
    if (!it?.v9full) return _use(key);
    const m = await pickTarget('Hvem?', x => x.hp < maxHp(x) || x.status || x.moves.some(id => (x.pp?.[id] ?? 0) < MOVES[id].pp));
    if (!m) return toast('Alle er i full form.');
    m.hp = maxHp(m); m.status = null; m.statusTurns = 0; restorePP(m);
    game.save.bag[key]--; toast(`${monName(m)} er i full form igjen.`); game.autosave();
  };
  const e = id => HELD[id]?.kind === 'v9' ? HELD[id].effect : null;
  const H = RULES.HOOKS, base = { ...H };
  Object.assign(H, {
    damageFactor(att, def, m, mult) {
      let f = base.damageFactor(att, def, m, mult);
      const a = e(heldOf(att)), d = e(heldOf(def));
      if (a) f *= m.category === 'special' ? (a.specialDamageFactor || 1) : m.category === 'physical' ? (a.physicalDamageFactor || 1) : 1;
      if (d && d.incomingType === m.type) f *= d.factor;
      return f;
    },
    critFactor: def => (base.critFactor(def)) * (e(heldOf(def))?.incomingCriticalFactor || 1),
    accuracy: (att, m) => Math.min(100, base.accuracy(att, m) * (e(heldOf(att))?.accuracyFactor || 1)),
    speedFactor: c => base.speedFactor(c) * (e(heldOf(c))?.speedFactor || 1),
    blockDrop(c) {
      if (base.blockDrop(c)) return true;
      const x = e(heldOf(c)); if (!x?.preventStatDrop) return false;
      c.itemUsed = c.heldItem; c.heldItem = null; return true;
    },
  });

  // Pedagogisk: +10 % XP til monsteret selv. Sosial: +25 % vennskapsvekst med desimalrest.
  const _xp = gainXp;
  gainXp = function (mon, amount, say) { const ab = abilityOf9(mon.species); return _xp(mon, Math.floor(amount * (ab?.params.xpFactor || 1)), say); };
  const _friend = addFriend;
  addFriend = function (mon, delta, onceId) {
    const ab = mon && abilityOf9(mon.species);
    if (!ab?.params.friendFactor || delta <= 0) return _friend(mon, delta, onceId);
    const total = delta * ab.params.friendFactor + (mon.v9FriendRemainder || 0), gain = Math.floor(total);
    const got = _friend(mon, gain, onceId);
    if (got || !onceId) mon.v9FriendRemainder = total - gain;
    return got;
  };

  // ---------- Retningshint (Sonar, Mineralsans, Skattejeger, Metalldetektor) ----------
  const DIRN = (dx, dy) => [dy < 0 ? 'nord' : dy > 0 ? 'sør' : '', dx < 0 ? 'vest' : dx > 0 ? 'øst' : ''].filter(Boolean).join('-') || 'her';
  function nearest() {
    const s = game.save, area = s.map; if (!areaById[area]) return null;
    const v = st(), ab = followerAbility();
    const srcs = [];
    if (ab?.params.radius) srcs.push({ name: ab.name, radius: ab.params.radius, kind: ab.id === 'v9_mineral' ? 'mineral' : null, water: ab.id === 'v9_sonar' });
    if (s.bag.v9_metalldetektor) srcs.push({ name: 'Metalldetektor', radius: ITEMDEF.v9_metalldetektor.effect.radius, kind: null });
    if (s.bag.v9_geologhammer) srcs.push({ name: 'Geologhammer', radius: 4, kind: 'mineral' });
    let best = null;
    for (const src of srcs) {
      if (src.water && !['v9_vrakfelt', 'v9_havdyp', 'v9_underjordisk_sjo', 'v9_foss'].includes(area)) continue;
      for (const c of C.collectibles) {
        if (c.area !== area || v.collections[c.id] || (src.kind && c.kind !== src.kind)) continue;
        const dx = c.pos[0] - s.x, dy = c.pos[1] - s.y, d = Math.abs(dx) + Math.abs(dy);
        if (d <= src.radius && (!best || d < best.d)) best = { id: c.id, d, dx, dy, src: src.name };
      }
    }
    return best;
  }
  let lastHint = null;
  const _step = followerStep;
  followerStep = function (from, dir) {
    _step(from, dir);
    const n = nearest();
    if (n && n.id !== lastHint) { lastHint = n.id; toast(`${n.src}: noe ligger ${n.d} ${n.d === 1 ? 'rute' : 'ruter'} mot ${DIRN(n.dx, n.dy)}.`); }
    if (!n) lastHint = null;
  };
  // Snakk med følgeren: vis feltevnen (og værvarselet for Værfølsom).
  const _talk = talkToFollower;
  talkToFollower = async function () {
    await _talk();
    const ab = followerAbility(); if (!ab) return;
    toast(`Feltevne: ${ab.name}. ${ab.description}${ab.id === 'v9_weather' ? ' Nå: ' + weatherLabel() : ''}`);
  };

  // ---------- Daglige verdenshendelser ----------
  function osloWeekday() { const d = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', weekday: 'short' }).format(new Date()); return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(d) + 1; }
  function eventOk(ev, s) {
    const c = ev.conditions, w = currentWeather(), v = st();
    if (v.worldEvents[ev.id] === osloNow().day) return false;
    if (c.weather && c.weather !== w.kind) return false;
    if (c.time && c.time !== w.period) return false;
    if (c.weekday && !c.weekday.includes(osloWeekday())) return false;
    if (c.flag && !s.flags[c.flag] && !s.achievements[c.flag]) return false;
    if (c.chance && Math.random() >= c.chance) return false;
    return true;
  }
  const _rand = maybeRandomEvent;
  maybeRandomEvent = async function (region) {
    const s = game.save;
    if (region && s?.flags.starter_chosen) {
      const ev = C.world_events.find(x => x.region === region && eventOk(x, s));
      if (ev) {
        st().worldEvents[ev.id] = osloNow().day; game.autosave();
        game.held.clear();
        await withBusy(async () => {
          if (ev.optional && await UI.choose('Noe skjer i nærheten. Bli og se?', ['Ja', 'Gå videre'], { columns: 2 }) !== 0) return;
          await sayLines(ev.lines);
          if (ev.reward && ITEMS[ev.reward.item]) { s.bag[ev.reward.item] = (s.bag[ev.reward.item] || 0) + ev.reward.qty; await UI.say(`Du fikk ${ev.reward.qty} × ${ITEMS[ev.reward.item].name}.`); game.autosave(); }
        });
        return;
      }
    }
    return _rand(region);
  };

  // ---------- Skjulte V9-prestasjoner ----------
  for (const a of C.achievements) if (!ACHIEVEMENTS[a.id]) ACHIEVEMENTS[a.id] = { name: a.name, description: a.description, rewardSkin: null };
  function achieved(a, s) {
    const v = st(), [kind, which, n] = a.trigger.split(':');
    if (kind === 'collection') return V9.count(which) >= +n;
    if (kind === 'visited') return Object.keys(v.visited).length >= +which;
    if (kind === 'quests') return Object.values(v.quests).filter(q => q.done).length >= +which;
    if (kind === 'quest') return !!v.quests[which]?.done;
    if (kind === 'wins_no_kok') return Object.keys(v.fieldWins).length >= +which;
    if (kind === 'friendship') return s.party.some(m => (m.friendship || 0) >= +n && abilityOf9(m.species)?.id === 'v9_' + which);
    return false;
  }
  function check() { const s = game.save; if (!s) return; install(); for (const a of C.achievements) if (!s.achievements[a.id] && achieved(a, s)) unlockAchievement(a.id); }
  const _check = checkAchievements;
  checkAchievements = function () { _check(); check(); };
  // Kjør etter hvert V9-oppdrag og -funn (de lagrer med autosave), og ved oppstart.
  const _auto = game.autosave.bind(game);
  let busy = false;
  game.autosave = function (...a) { if (!busy) { busy = true; try { check(); } finally { busy = false; } } return _auto(...a); };

  // Nattesyn: lysradius i mørke grotter +2 ruter (åpner ikke Lys-porter). Fotogen: et lite fotohint ved foto.
  const lightBonus = () => (followerAbility()?.params.lightRadiusBonus || 0) * 32;
  const photoHint = () => has('v9_photogenic') ? `${monName(followerMon())} poserer! Det blir et fint bilde i ${weatherLabel().toLowerCase()}.` : null;
  // Hint i minispill: Pensumforståelse (følgeren) og Multimeter (elektriske oppgaver)
  const ELECTRIC = ['circuit', 'v8_circuit_check'];
  function hintSources(g) {
    const out = [];
    if (has('v9_study')) out.push('Pensumforståelse');
    if (game.save?.bag.v9_multimeter && ELECTRIC.includes(g.id)) out.push('Multimeter');
    return out;
  }
  // Undervannskamera: i fotomodus registreres motiver (V9-funn) du alt har oppdaget i rommet du står i
  function cameraShot() {
    const s = game.save; if (!s?.bag.v9_kamera) return null;
    const v = st(); v.photos = v.photos || {};
    const here = C.collectibles.filter(c => c.area === s.map && v.collections[c.id] && !v.photos[c.id]);
    for (const c of here) v.photos[c.id] = osloNow().day;
    if (here.length) game.autosave();
    return here.length ? `Undervannskamera: ${here.length} motiv${here.length > 1 ? 'er' : ''} registrert (${Object.keys(v.photos).length} totalt).` : null;
  }
  return { abilityOf: abilityOf9, followerAbility, fishMiss, fishTable, install, check, nearest, eventOk, methodOk, deco, lightBonus, photoHint, hintSources, cameraShot };
})();
