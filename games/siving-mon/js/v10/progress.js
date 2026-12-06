// Siving-Mon V10 – progresjon og spillsystemer (PROGRESSION.md og gameplay.json i V10-pakken).
// Veiledning i tre nivåer, feltinfo, Dragvoll-tilgang med intro én gang, omkamper mot vanlige trenere,
// dagens utfordring, nødutgang fra valgfrie grotter, fotomodus, fordypning etter ligaen og Nytt spill+.
// XP-delingen ligger i battle.js (V10-regelen) og innstillingen i extras.js. Lastes etter quests.js og v9/systems-rt.js.
const V10P = (() => {
  const GP = V10_CONTENT.gameplay, GOALS = V10_CONTENT.main_goals;
  const st = () => { const s = game.save; s.v10 = s.v10 || {}; const v = s.v10; v.rematch = v.rematch || {}; v.daily = v.daily || {}; return v; };
  const osloDay = () => osloNow().day;
  const hash = str => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ---------- Veiledning: minimal / normal / detaljert ----------
  const REGION = r => (typeof REGION_NAMES !== 'undefined' && REGION_NAMES[r]) || null;
  function goalWhere(g) {
    const def = GOALS.find(x => x.id === g.id); if (!def) return null;
    const m = getMap(def.map || OW), a = m.anchors[def.anchor];
    if (!a) return null;   // ingen kartdata: bare tekst, aldri en falsk rute
    return m.id === OW ? REGION(regionAt(m, a.x, a.y)) : m.name;
  }
  // Delmål vi faktisk har flagg for (ingen gjetting)
  function goalProgress(g, s) {
    const f = s.flags;
    if (g.id === 'omega') return `Transformatorstasjoner: ${[1, 2, 3].filter(i => f['om_trafo' + i]).length}/3`;
    if (g.id === 'hc') return f.hc_quest_started ? `Reagenser: ${f.hc_reagens_3 ? 'alle funnet' : 'leter fortsatt'}` : null;
    return null;
  }
  // Feltkrav for målet: navn, medalje, manual og egne kompatible monstre
  function goalField(g, s) {
    const e = Object.entries(FIELD).find(([, f]) => f.mainGateTo === g.id); if (!e) return null;
    const [id, f] = e, r = fieldCheck(id);
    if (r.ok) return null;
    const mine = s.party.concat(s.box || []).filter(m => f.compatibleSpecies.includes(m.species)).map(m => monName(m));
    return `Feltangrep: ${f.name} · ${s.medals.includes(f.badge) ? 'medalje ✓' : 'krever ' + (TRAINERS[f.badge]?.medal || 'medalje')} · ${s.manuals.includes(f.manualId) ? 'manual ✓' : 'manual mangler'}`
      + ` · ${mine.length ? 'kan læres av: ' + [...new Set(mine)].slice(0, 4).join(', ') : 'ingen kompatible monstre ennå'}`;
  }
  const mode = () => ({ minimal: 'minimal', detail: 'detail' })[Settings.cfg.questHints] || 'normal';
  function goalHtml(g, s) {
    const m = mode(), lines = [esc(m === 'minimal' ? g.minimal : g.normal)];
    if (m === 'detail') { const w = goalWhere(g), p = goalProgress(g, s), fld = goalField(g, s);
      if (w) lines.push(`<small class="muted">Sted: ${esc(w)}</small>`); if (p) lines.push(`<small class="muted">${esc(p)}</small>`); if (fld) lines.push(`<small class="muted">${esc(fld)}</small>`); }
    return lines.join('<br>');
  }

  // ---------- Dragvoll: tilgang lagres først når porten faktisk er åpnet, intro én gang ----------
  const DRAG = V10_CONTENT.dragvoll || {};
  async function dragvollEnter() {
    const s = game.save; if (s.flags.v10_dragvoll_access) return;
    s.flags.v10_dragvoll_access = true; game.autosave();
    if (s.flags.dragvoll_cleared) return;   // gamle lagringer som alt er ferdige: ingen intro
    const intro = (DRAG.stages || []).find(x => x.stage === 'authorized')?.dialogue || ['Bommen åpnes. Bak den ligger Dragvoll.'];
    game.held.clear();
    await withBusy(() => sayLines(intro));
  }

  // ---------- Omkamper mot vanlige trenere ----------
  const RM = GP.rematches;
  function rematchOk(id) {
    const tr = TRAINERS[id], s = game.save;
    if (!tr || tr.medal || tr.boss || tr.tutorial || tr.optional === false || /rival|leder|boss|liga|elite|sensor|dragvoll_/.test(id)) return false;
    if (!s.beaten.includes(id) || s.medals.length < RM.unlockBadge) return false;
    return !(Date.now() - (st().rematch[id] || 0) < RM.cooldownHours * 3600e3);
  }
  async function rematch(id) {
    if (!rematchOk(id)) return false;
    const tr = TRAINERS[id], s = game.save, who = trainerDisplayName(tr);
    if (await UI.choose(`${who}: «Revansj? Jeg har trent siden sist.»`, ['Ja, ta kampen', 'Ikke nå']) !== 0) return true;
    const floor = RM.levelFloorByBadges[Math.min(s.medals.length, RM.levelFloorByBadges.length) - 1];
    const top = Math.max(1, ...s.party.map(m => m.level)) - 1;   // aldri opp til spillerens nivå
    const base = typeof tr.team === 'function' ? tr.team(s) : tr.team;
    const team = base.map(([name, lv, ...rest]) => [name, Math.max(lv, Math.min(floor, top)), ...rest]);
    st().rematch[id] = Date.now(); game.autosave();
    UI.portrait(trainerSprite(id));
    const r = await G.battleTeam(who, team, { trainer: null, rematchOf: id, noBlackout: true });
    UI.portrait(null);
    await UI.say(r === 'win' ? `${who}: «Du er fortsatt bedre. Neste gang!»` : `${who}: «Ha! Kom tilbake i morgen.»`);
    return true;
  }

  // ---------- Dagens utfordring (deterministisk per Oslo-dato og lagring, aldri krav for historien) ----------
  function openTypes(s) {
    const ow = getMap(OW), types = new Set();
    for (const z of ow.zones) {
      const reg = regionAt(ow, z.x + (z.w >> 1), z.y + (z.h >> 1)); if (!reg || !s.visited.includes(reg)) continue;
      for (const r of encounterRowsRaw(z.table)) if (SPECIES[r.species] && !spawnRule(r.species)) for (const t of SPECIES[r.species].types) types.add(t);
    }
    return [...types].sort();
  }
  function daily(s = game.save) {
    const day = osloDay(), v = st();
    if (v.daily.day !== day) v.daily = { day, n: 0, done: false };
    const h = hash(s.created + ':' + day), types = openTypes(s), kinds = types.length ? ['catch_type', 'wild_wins', 'trainer_win'] : ['wild_wins', 'trainer_win'];
    const kind = kinds[h % kinds.length];
    const c = kind === 'catch_type' ? { kind, type: types[(h >>> 8) % types.length], need: 1 } : kind === 'wild_wins' ? { kind, need: 3 } : { kind, need: 1 };
    c.text = kind === 'catch_type' ? `Fang et ${TYPES[c.type].name}-monster.` : kind === 'wild_wins' ? 'Vinn 3 kamper mot ville monstre.' : 'Vinn en trenerkamp (også omkamp).';
    return Object.assign(c, { n: v.daily.n, done: v.daily.done });
  }
  async function dailyProgress(kind, mon) {
    const s = game.save; if (!s?.flags.starter_chosen) return;
    const c = daily(s), v = st(); if (c.done || c.kind !== kind) return;
    if (kind === 'catch_type' && !(mon && SPECIES[mon.species].types.includes(c.type))) return;
    v.daily.n = Math.min(c.need, v.daily.n + 1);
    if (v.daily.n >= c.need && !v.daily.done) {
      v.daily.done = true; s.money += 400; s.bag.kaffe = (s.bag.kaffe || 0) + 2;
      toast('Dagens utfordring klart! +400 kr og 2 × ' + ITEMS.kaffe.name, 'gold');
    }
    game.autosave();
  }

  // ---------- Fordypning etter ligaen: +5 % i PvE for valgt fagtype ----------
  const SP = GP.specializations;
  const specOf = s => SP.options.find(o => o.id === st().spec);
  const questDone = q => !!(game.save.v9?.quests?.[q]?.done || game.save.flags[q + '_done']);
  async function specMenu(G) {
    const s = game.save, v = st();
    if (!s.flags[SP.unlockAfter]) return false;
    const ready = SP.options.filter(o => questDone(o.project));
    const cur = specOf(s);
    // Bytte bare etter at et nytt fagprosjekt er fullført siden forrige valg
    const doneCount = ready.length;
    if (cur && doneCount <= (v.specAt || 0)) return G.say(`Marinprofessoren: «Du fordyper deg i ${cur.name}. Fullfør et nytt fagprosjekt hvis du vil bytte.»`), true;
    if (!ready.length) { await G.say('Marinprofessoren: «Nå kan du velge en fordypning. Fullfør et fagprosjekt først, for eksempel:»'); await G.say(SP.options.slice(0, 3).map(o => `${o.name}: ${o.dialogue}`).join(' · ')); return true; }
    const i = await G.choose('Marinprofessoren: «Hvilken fordypning vil du ta?» (+5 % skade med fagtypen mot datastyrte motstandere)', [...ready.map(o => o.name + (cur?.id === o.id ? ' ✓' : '')), 'Ikke nå']);
    if (i < 0 || i >= ready.length) return true;
    v.spec = ready[i].id; v.specAt = doneCount; game.autosave();
    await G.say(`Du fordyper deg nå i ${ready[i].name}.`);
    return true;
  }
  let pve = false;
  const _run = runBattle;
  runBattle = async function (opts) { const prev = pve; pve = !opts.pvp; try { return await _run(opts); } finally { pve = prev; } };
  const H = RULES.HOOKS, baseDmg = H.damageFactor;
  H.damageFactor = function (att, def, m, mult) {
    let f = baseDmg(att, def, m, mult);
    const s = game.save, sp = pve && s && specOf(s);
    if (sp && att.mine && m.type === sp.type) f *= SP.bonus;
    return f;
  };
  const _prof = EVENTS.professor;
  EVENTS.professor = async G => { if (game.save.flags[SP.unlockAfter] && await specMenu(G)) return; return _prof(G); };

  // ---------- Nødutgang (bare valgfrie grotter/rom), fotomodus, Nytt spill+ ----------
  const optionalMap = id => (typeof V9_CONTENT !== 'undefined' && V9_CONTENT.areas.some(a => a.id === id)) || (typeof V14_NAMES !== 'undefined' && !!V14_NAMES[id]);
  function exitWarp(m) { return Object.values(m.objects).find(o => o.type === 'warp' && o.to && o.to !== m.id && getMap(o.to).anchors[o.at]); }
  async function escape() {
    const m = curMap(), w = exitWarp(m);
    if (!optionalMap(m.id) || !w) return UI.say('Nødutgangen virker bare i valgfrie grotter og rom.');
    if (await UI.choose(`Gå ut til inngangen av ${m.name}? (Gåtene i rommet beholdes.)`, ['Ja', 'Nei']) !== 0) return;
    await G.warpAnchor(w.to, w.at, 'down');
  }
  function photo() {
    const cv = document.getElementById('world'); if (!cv) return;
    const a = Object.assign(document.createElement('a'), { href: cv.toDataURL('image/png'), download: `siving-mon-foto-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png` });
    document.body.appendChild(a); a.click(); a.remove();
    const cam = typeof V9SYS !== 'undefined' && V9SYS.cameraShot(); if (cam) toast(cam, 'accent');
    const hint = typeof V9SYS !== 'undefined' && V9SYS.photoHint();
    toast(hint || 'Bildet er lagret på enheten din (ikke lastet opp).');
  }
  async function newGamePlus() {
    const s = game.save;
    if (!s.flags[GP.newGamePlus.unlocksAfter]) return UI.say('Nytt spill+ åpner seg når du har klart Sluppen.');
    if (await UI.choose('Nytt spill+: du starter på nytt fra hybelen. Du beholder klær, prestasjoner og Dex-historikk, men ikke monstre, gjenstander, penger, medaljer eller historie. Den gamle lagringen lastes ned og legges i sikkerhetskopiene først.', ['Start Nytt spill+', 'Avbryt']) !== 0) return;
    if ((prompt('Skriv NYTT for å bekrefte.') || '').trim().toUpperCase() !== 'NYTT') return UI.say('Avbrutt. Ingenting er endret.');
    const old = clone(s);
    const url = URL.createObjectURL(new Blob([JSON.stringify(old, null, 1)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `siving-mon-for-nytt-spill-pluss-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    backupPush('før Nytt spill+', { local: old, server: game.base, conflicts: [] });
    try { localStorage.setItem('sivingmon_ngplus_archive', JSON.stringify(old)); } catch (e) { /* fullt: nedlasting og sikkerhetskopi finnes */ }
    const n = game.newSave(s.name);
    Object.assign(n, { color: s.color, unlockedSkins: s.unlockedSkins, skinId: s.skinId, achievements: s.achievements, ngPlus: (s.ngPlus || 0) + 1,
      dexRecord: { seen: [...new Set([...(s.dexRecord?.seen || []), ...s.dex.seen])], caught: [...new Set([...(s.dexRecord?.caught || []), ...s.dex.caught])] } });
    game.save = game.normalize(n); game.dirty = true; game.saveLocal(); syncWorldState();
    if (Api.token) await game.syncServer().catch(e => toast(e.message));
    await warpTo(n.map, n.x, n.y, 'down');
    await UI.say(`Nytt spill+ (runde ${n.ngPlus}). Lykke til i Barslingen!`);
  }
  function menuTiles() {
    const s = game.save, out = [];
    if (optionalMap(s.map)) out.push(['v10esc', '🚪', 'Nødutgang', 'Ut til inngangen']);
    out.push(['v10photo', '📷', 'Foto', 'Lagre bilde lokalt']);
    if (s.flags[GP.newGamePlus.unlocksAfter]) out.push(['v10ngp', '🔁', 'Nytt spill+', s.ngPlus ? `Runde ${s.ngPlus}` : 'Valgfritt']);
    return out;
  }
  const menuRun = { v10esc: escape, v10photo: photo, v10ngp: newGamePlus };

  // ---------- Kroker ----------
  const _ach = achievementsAfterBattle;
  achievementsAfterBattle = function (opts, result, info) {
    const r = _ach(opts, result, info);
    if (result === 'caught' && opts.wild) dailyProgress('catch_type', opts.team?.[0]);
    if (result === 'win' && opts.wild) dailyProgress('wild_wins');
    if (result === 'win' && (opts.trainer || opts.rematchOf)) dailyProgress('trainer_win');
    return r;
  };
  const _rand = maybeRandomEvent;
  maybeRandomEvent = async function (region) { if (region === 'dragvoll' && !game.save.flags.v10_dragvoll_access) return dragvollEnter(); return _rand(region); };
  const _log = questLog;
  questLog = function () {
    const L = _log(), s = game.save;
    if (s.flags.starter_chosen) { const c = daily(s); (c.done ? L.finished : L.active).unshift(c.done ? { title: 'Dagens utfordring' } : { title: `Dagens utfordring (${c.n}/${c.need})`, text: c.text + ' Belønning: 400 kr og 2 kaffe.' }); }
    return L;
  };
  return { goalHtml, mode, goalWhere, goalField, rematchOk, rematch, daily, dailyProgress, specOf, menuTiles, menuRun, escape, photo, optionalMap, dragvollEnter };
})();
