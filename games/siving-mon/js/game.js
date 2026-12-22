// Siving-Mon – hovedmotor: lagring, løkke, bevegelse, objekter, hendelses-API, menyer og nettfunksjoner.
// Innhold (kart, trenere, dialog, oppdrag) ligger i js/data/.

const LOCAL_KEY = 'sivingmon-save-v2';
const OLD_KEY = 'sivingmon-save-v1';
const SESSION_KEY = 'sivingmon-session-v1';
const SAVE_VERSION = 2;   // lagringsformatet (serveren kjenner v2)
const RULES_VERSION = 4;
const WORLD_VERSION = 3;  // 2: oververdenen strukket ut med ruter, 3: byene gjort større (søm gjennom byene)
// Kampreglene (pakkens V4). Lagringer uten rules: 4 er fra før pakken og migreres ved innlasting.
const STEP_MS = 150, RUN_MS = 85;
const ENCOUNTER_RATE = 0.1;

const game = {
  save: null, rev: 0, username: null, busy: false, held: new Set(), lastStep: 0, syncTimer: null, lastTick: 0,

  newSave(name) {
    return {
      v: SAVE_VERSION, name, color: '#0f766e',
      map: 'hybel', x: 3, y: 3, dir: 'down', respawn: { map: 'hybel', x: 3, y: 3 },
      party: [], box: [], dex: { seen: [], caught: [] }, bag: {}, money: 0,
      flags: { v10_terrain: true, gym_master_v1: true, gym_unique_v1: true, gym_rooms_v1: true, morch_v1: true }, maps: {}, beaten: [], medals: [], studiepoeng: 0, xp: 0, cv: [], hallOfFame: [],
      rival: { name: 'Rivalen', starter: null }, starter: null, stats: { wins: 0, losses: 0, pvpWins: 0, catches: 0 },
      playtime: 0, leagueTime: null, sluppenGrade: null, visited: [], created: Date.now(),
      rules: RULES_VERSION, manuals: [],
      // V6: holdegjenstander (egen beholdning), skjulte prestasjoner, klær
      held: {}, achievements: {}, unlockedSkins: ['standard'], skinId: 'standard',
      // V7: vennskap (bok over daglige grenser og engangsbelønninger) og valgt følgesvenn
      friendLedger: {}, friendOnce: {}, followerUid: null,
      worldV: WORLD_VERSION,
    };
  },
  normalize(save) {
    const from = save.rules, worldV = save.worldV || 1; // før standardverdiene fylles inn
    const d = this.newSave(save.name || 'Student');
    for (const k of Object.keys(d)) if (save[k] === undefined || (Array.isArray(save[k]) && !Array.isArray(d[k]))) save[k] = d[k];
    save.dex.seen ||= []; save.dex.caught ||= [];
    // PHP kan gjøre tomme objekter om til tomme lister; lister mister tekstnøkler i JSON, så gjør dem til objekter igjen.
    const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    for (const k of ['flags', 'maps', 'bag', 'stats', 'rival', 'held', 'achievements', 'friendLedger', 'friendOnce']) save[k] = obj(save[k]);
    if (Array.isArray(save.skins)) save.unlockedSkins = [...new Set([...save.unlockedSkins, ...save.skins])]; // referansefeltet i V6
    save.unlockedSkins = save.unlockedSkins.filter(k => SKINS[k]);
    if (!SKINS[save.skinId]) save.skinId = 'standard';
    if (typeof v8Normalize === 'function') v8Normalize(save);
    for (const k of Object.keys(save.held)) if (!HELD[k] || !(save.held[k] > 0)) delete save.held[k];
    for (const id of Object.keys(save.maps)) {
      const ms = save.maps[id] = obj(save.maps[id]);
      for (const k of ['sw', 'slots', 'crates', 'seq', 'cleared']) ms[k] = obj(ms[k]);
    }
    // Pakkens regler: migrer arter/angrep fra før pakken, valider angrep og PP på alle monstre.
    if (from !== RULES_VERSION) {
      const conv = id => (typeof v2SpeciesToPack === 'function' ? v2SpeciesToPack(id) : null);
      for (const k of ['seen', 'caught']) save.dex[k] = [...new Set(save.dex[k].map(conv).filter(Boolean))];
      if (save.starter) save.starter = conv(save.starter);
      if (save.rival.starter && !ID[save.rival.starter]) save.rival.starter = V2_RENAME[save.rival.starter] || null;
      for (const h of save.hallOfFame || []) for (const t of h.team || []) if (t.species) t.species = conv(t.species) || t.species;
    }
    save.party = save.party.map(m => migrateMon(m, from)).filter(Boolean);
    save.box = save.box.map(m => migrateMon(m, from)).filter(Boolean);
    // Verden v2: oververdenen er strukket ut med ruter mellom byene. Flytt posisjoner og koordinatnøkler.
    if (worldV < 3) {
      const P = worldV < 2 ? (x, y) => stretchPoint(MAP_DEFS.trondheim, x, y)
        : (x, y) => stretchPoint(MAP_DEFS.trondheim, unstretch(STRETCH_V2.x, x), unstretch(STRETCH_V2.y, y));
      const rekey = obj => Object.fromEntries(Object.entries(obj || {}).map(([k, v]) => { const [x, y] = k.split(',').map(Number); return Number.isFinite(y) ? [P(x, y).join(','), v] : [k, v]; }));
      if (save.map === 'trondheim') [save.x, save.y] = P(save.x, save.y);
      if (save.respawn?.map === 'trondheim') [save.respawn.x, save.respawn.y] = P(save.respawn.x, save.respawn.y);
      const ms = save.maps.trondheim;
      if (ms) { ms.cleared = rekey(ms.cleared); ms.slots = rekey(ms.slots); for (const k of Object.keys(ms.crates || {})) { const [x, y] = String(ms.crates[k]).split(',').map(Number); ms.crates[k] = P(x, y).join(','); } }
      for (const k of Object.keys(save.flags)) { const mm = /^ev_trondheim_(\d+)_(\d+)$/.exec(k); if (mm) { const [x, y] = P(+mm[1], +mm[2]); save.flags[`ev_trondheim_${x}_${y}`] = save.flags[k]; delete save.flags[k]; } }
      delete save.tiskProgress;   // TISK-runden er koordinater på kartet: start den på nytt
    }
    save.worldV = WORLD_VERSION;
    // Vennskap mangler i eldre lagringer: 50, starteren (egen, ikke byttet) 70
    for (const m of [...save.party, ...save.box]) initFriend(m, m.species === save.starter && !m.traded && (!m.ot || m.ot === save.name));
    for (const k of Object.keys(save.bag)) if (!ITEMS[k] || !(save.bag[k] > 0)) { if (save.bag[k] > 0) save.money += 300 * save.bag[k]; delete save.bag[k]; }
    // Ingen softlock: alle med medaljen har feltmanualen (gjenbrukbar).
    save.manuals = Array.isArray(save.manuals) ? save.manuals : [];
    for (const f of Object.values(FIELD)) if (save.medals.includes(f.badge) && !save.manuals.includes(f.manualId)) { save.manuals.push(f.manualId); save.bag[f.manualId] = 1; }
    save.rules = RULES_VERSION;
    return save;
  },
  // base: siste serverversjon denne enheten har bekreftet (brukes til treveis sammenslåing). dirty: lokale endringer som ikke er synket.
  saveLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify({ save: this.save, rev: this.rev, user: this.username, base: this.base || null, dirty: !!this.dirty })); } catch (e) { /* privat modus */ } },
  loadLocal() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); } catch (e) { return null; } },
  autosave() {
    if (!this.save) return;
    this.dirty = true; this.changeSeq = (this.changeSeq || 0) + 1;
    this.saveLocal();
    if (!Api.token) return;
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.syncServer().catch(e => toast(e.message)), 2500);
  },
  // Serverversjonen normalisert som en lokal lagring, så sammenligninger ikke ser forskjeller som bare er format
  asBase(save) { try { return save && save.v === SAVE_VERSION ? this.normalize(clone(save)) : null; } catch (e) { return null; } },
  // Lagrer til serveren. Ved konflikt: hent serverens versjon, slå sammen treveis og prøv igjen (maks tre ganger).
  // Bare én synk kjører om gangen; endringer underveis tas i neste runde.
  async syncServer() {
    if (!Api.token || !this.save) return;
    clearTimeout(this.syncTimer);
    if (this.syncing) { this.syncAgain = true; return this.syncing; }
    this.syncing = (async () => {
      setSync('pending');
      try {
        for (let attempt = 0; attempt < 3; attempt++) {
          const sent = clone(this.save), seq = this.changeSeq || 0, changedDuring = () => (this.changeSeq || 0) !== seq;
          try {
            const r = await Api.call('save', { save: sent, rev: this.rev });
            this.rev = r.rev;
            if (r.save) { applyServerRemovals(r.removed); this.base = this.asBase(r.save); }
            else this.base = this.asBase(sent);
            this.dirty = changedDuring();
            this.saveLocal(); setSync('ok');
            return;
          } catch (e) {
            if (!e.conflict) throw e;
            await this.pullAndMerge();
          }
        }
        throw new Error('Lagringen endret seg på serveren flere ganger – prøv igjen.');
      } catch (e) {
        setSync(e.offline ? 'offline' : 'error', e.message);
        throw e;
      } finally {
        this.syncing = null;
        if (this.syncAgain) { this.syncAgain = false; if (this.dirty) setTimeout(() => this.syncServer().catch(() => {}), 50); }
      }
    })();
    return this.syncing;
  },
  // Henter serverens lagring og slår den sammen med den lokale (treveis mot base). Brukes ved konflikt og innlasting.
  async pullAndMerge() {
    const server = await Api.call('load');
    if (!server.save || server.save.v !== SAVE_VERSION) { this.rev = server.rev; return; }
    this.mergeWith(server.save, server.rev);
  },
  mergeWith(serverSave, rev) {
    const srv = this.asBase(serverSave);
    const m = mergeSaves(this.base, this.save, srv);
    if (m.conflicts.length) {
      backupPush('konflikt', { local: this.save, server: srv, base: this.base, conflicts: m.conflicts });
      toast(`Lagringen var endret to steder (${m.conflicts.length} felt). Serverens versjon ble brukt der; begge er tatt vare på under Innstillinger → Sikkerhetskopier.`);
    }
    this.save = this.normalize(m.save); this.rev = rev; this.base = srv; this.dirty = true;
    this.saveLocal(); syncWorldState();
    for (const mon of m.received) {
      toast(`Du mottok ${monName(mon)} (lv ${mon.level}) via bytte!`);
      // Mottatt fra serveren etter et gjennomført bytte: kan gi bytteutvikling (tilbys fra laget eller etter neste kamp)
      const here = [...this.save.party, ...this.save.box].find(x => x.uid === mon.uid);
      if (here && typeof markEvolution === 'function' && markEvolution(here, 'trade', evoContext({ confirmed: true, receivedUid: here.uid, tradeId: 'server' }))) toast(`${monName(here)} kan utvikle seg! Åpne laget.`);
    }
    return m;
  },
  adoptServerSave(save, rev) {
    const keep = { map: this.save.map, x: this.save.x, y: this.save.y, dir: this.save.dir, respawn: this.save.respawn };
    this.save = Object.assign(this.normalize(save), keep); this.rev = rev; this.base = this.asBase(save); this.dirty = false;
    this.saveLocal(); syncWorldState();
  },
  addMon(mon, silent) {
    initFriend(mon);
    if (this.save.party.length < 6) this.save.party.push(mon);
    else { this.save.box.push(mon); if (!silent) toast(`${monName(mon)} ble sendt til lagringsboksen.`); }
    this.markCaught(mon.species);
    this.save.stats.catches++;
  },
  markSeen(id) { if (this.save && !this.save.dex.seen.includes(id)) this.save.dex.seen.push(id); },
  markCaught(id) { this.markSeen(id); if (!this.save.dex.caught.includes(id)) this.save.dex.caught.push(id); },
  gainPlayerXp(n) {
    const before = studentLevel(this.save.xp);
    this.save.xp += Math.max(1, Math.round(n));
    const after = studentLevel(this.save.xp);
    if (after > before) toast(`Studentnivå ${after}!`);
  },
};

// ---------- Migrering og validering av ett monster (pakkens regler) ----------
const OLD_STATUS = { gift: 'poison', brann: 'burn', lammet: 'paralysis', sovn: 'sleep', forvirret: null };
function migrateMon(m, fromRules) {
  if (!m || typeof m !== 'object') return null;
  if (fromRules !== RULES_VERSION) {
    const id = typeof v2SpeciesToPack === 'function' ? v2SpeciesToPack(m.species) : null;
    if (!id) return null;
    m.species = id; m.moves = []; m.pp = {}; m.fieldLearned = [];
  }
  const sp = SPECIES[m.species];
  if (!sp) return null;
  m.level = Math.max(1, Math.min(100, Math.floor(m.level) || 1));
  m.uid ||= uid();
  if (m.status in OLD_STATUS) m.status = OLD_STATUS[m.status];
  if (!STATUS[m.status] || m.status === 'confusion') m.status = null;
  V11Status.normalize(m);   // V11: frost/søvn har en teller (1–2), ellers 0
  m.fieldLearned = (Array.isArray(m.fieldLearned) ? m.fieldLearned : []).filter(id => Object.values(FIELD).some(f => f.moveId === id && f.compatibleSpecies.includes(sp.id)));
  const legal = new Set([...RULES.learnedMoves(sp, m.level, MOVES), ...m.fieldLearned]);
  m.moves = [...new Set((Array.isArray(m.moves) ? m.moves : []).filter(id => legal.has(id)))].slice(0, 4);
  for (const id of RULES.chooseMoves(sp, m.level, MOVES)) if (m.moves.length < 4 && !m.moves.includes(id)) m.moves.push(id);
  ensurePP(m);
  if (!(m.xp >= xpForLevel(m.level)) || m.xp >= xpForLevel(m.level + 1)) m.xp = xpForLevel(m.level);
  const max = maxHp(m);
  m.hp = fromRules !== RULES_VERSION ? (m.hp > 0 ? max : 0) : Math.max(0, Math.min(max, Math.floor(m.hp ?? max)));
  return m;
}

function toast(text, kind = '') {
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = text;
  document.getElementById('toasts').append(t);
  setTimeout(() => t.classList.add('out'), 3600);
  setTimeout(() => t.remove(), 4000);
}

// ---------- Dialog (all tekst ligger i js/data/dialogue.js) ----------
// En replikk er enten 'tekst' eller ['Taler', 'tekst']. En liste som inneholder noe annet enn replikker, er en liste med varianter.
function fmt(text, vars = {}) {
  const s = game.save || {};
  const starter = s.starter && SPECIES[s.starter] ? SPECIES[s.starter].name : (s.party?.[0] ? monName(s.party[0]) : 'starteren din');
  const v = Object.assign({
    player: s.name || 'Student', rival: s.rival?.name || 'Rivalen', starter,
    badges: (s.medals || []).length, credits: String(s.studiepoeng || 0).replace('.', ','),
  }, vars);
  return String(text).replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));
}
const isLine = x => typeof x === 'string' || (Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string');
function pickVariant(list) {
  if (!list) return null;
  if (!Array.isArray(list)) return [list];
  if (list.every(isLine)) return list;
  const v = list[Math.floor(Math.random() * list.length)];
  return isLine(v) ? [v] : v;
}
// speaker: navnet som brukes for linjer uten egen taler (trenerdialog). null = systemtekst.
async function sayLines(list, speaker = null, vars = {}) {
  for (const l of pickVariant(list) || []) {
    if (typeof l === 'string') await UI.say(fmt(speaker ? `${speaker}: «${l}»` : l, vars));
    else await UI.say(fmt(`${l[0]}: «${l[1]}»`, vars));
  }
}
const dlgOf = id => D[(TRAINERS[id] && TRAINERS[id].dlg) || id] || {};
const trainerDisplayName = tr => (tr.name === '@rival' ? game.save.rival.name : tr.name);
async function trainerRepeat(id) {
  const tr = TRAINERS[id], d = dlgOf(id);
  const list = (game.save.flags.league_cleared && d.postgame) || d.repeat || tr.after || d.win;
  UI.portrait(trainerSprite(id));
  try { await sayLines(list, trainerDisplayName(tr)); } finally { UI.portrait(null); }
}

// ---------- Tilfeldige småhendelser (8 %, maks én per femte områdeskifte, ingen gjentakelser før alle er brukt) ----------
function regionAt(m, x, y) {
  if (m.id !== OW) return m.region;
  const r = OW_REGIONS.find(([, rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h);
  return r ? r[0] : null;
}
// Sideområder åpner seg først når du har bestått nok prøver, så du ikke kommer lenger enn historien er kommet.
// (Selve gym-linjen er sperret av feltangrepene: Fremdrift, Etsing, Moment ...)
const REGION_LOCK = {
  moholt: [1, 'En gjeng fadderbarn sperrer stien'], solsiden: [2, 'Havnevakten på Solsiden vinker deg tilbake'], bakklandet: [2, 'En sykkelbud stopper deg ved brua'],
  stolavs: [3, 'En portvakt ved St. Olavs rister på hodet'], samfundet: [3, 'Dørvakten på Samfundet holder opp en hånd'], nidaros: [3, 'En kirketjener ved Nidarosdomen stopper deg'],
  laven: [3, 'Dykkelederen på Låven vinker deg vekk fra brygga'], glos: [6, 'En vekter på Gløshaugen stopper deg'],
};
function regionLock(m, x, y) {
  if (m.id !== OW) return null;
  const r = regionAt(m, x, y), lock = REGION_LOCK[r], s = game.save;
  if (!lock || s.medals.length >= lock[0] || regionAt(m, s.x, s.y) === r) return null;   // aldri stengt inne i et område du allerede står i
  const next = TRAINERS['gym' + (s.medals.length + 1)];
  return `${lock[1]}: «Her slipper du inn når du har bestått ${lock[0]} prøve${lock[0] > 1 ? 'r' : ''}. Du har ${s.medals.length}.» ` +
    (next ? `Neste prøve: ${next.place}. (Spør fadderen eller se i studentbeviset hvis du står fast.)` : '');
}
async function maybeRandomEvent(region) {
  const s = game.save, f = s.flags;
  if (!region || !f.starter_chosen || !alive(s.party).length) return;
  if ((f.evt_cooldown || 0) > 0) { f.evt_cooldown--; return; }
  if (Math.random() >= 0.08) return;
  const seen = Array.isArray(f.evt_seen) ? f.evt_seen : [];
  let pool = RANDOM_EVENTS.filter(e => e.regions.includes(region) && (!e.requires || f[e.requires]) && (!e.cond || e.cond(s)));
  if (!pool.length) return;
  let fresh = pool.filter(e => !seen.includes(e.id));
  if (!fresh.length) { f.evt_seen = seen.filter(id => !pool.some(e => e.id === id)); fresh = pool; }
  const e = fresh[Math.floor(Math.random() * fresh.length)];
  f.evt_seen = [...(Array.isArray(f.evt_seen) ? f.evt_seen : []), e.id];
  f.evt_cooldown = 4;
  game.held.clear();
  await withBusy(async () => {
    if (e.optional && await UI.choose('Noe skjer i nærheten. Bli og se?', ['Ja', 'Gå videre'], { columns: 2 }) !== 0) return;
    await sayLines(e.lines);
    if (e.battle && await UI.choose('Ta en frivillig debattkamp?', ['Ja', 'Nei, gå videre']) === 0) {
      const lvl = Math.max(5, Math.round(Math.max(...s.party.map(m => m.level)) * 0.85));
      const r = await G.battleTeam('Protesterende Dragvolling', [['Protestkråke', lvl], ['Skyggefilosof', lvl]], { noBlackout: true });
      await UI.say(r === 'win' ? 'Protesterende Dragvolling: «Greit, vi tar resten på torsdag.»' : 'Protesterende Dragvolling: «Vi er enige om å være uenige.» Laget ditt trenger en tur innom RAPIDO.');
    }
  });
  game.autosave();
}

// ---------- Verdenstilstand ----------
// Pakkens feltregel (RULES.checkGate): medalje + manual + et monster i laget med feltangrepet blant sine fire aktive angrep.
const fieldProgress = () => ({ badges: game.save.medals, manuals: game.save.manuals || [] });
function fieldCheck(id) { return RULES.checkGate(id, game.save.party, SPECIES, FIELD, fieldProgress()); }
function fieldUser(id) {
  const r = fieldCheck(id);
  return r.ok ? game.save.party.find(m => m.uid === r.uid) || null : null;
}
function syncWorldState() {
  if (!game.save) return;
  WORLD_STATE.flags = game.save.flags;
  WORLD_STATE.maps = game.save.maps;
  WORLD_STATE.beaten = new Set(game.save.beaten);
  WORLD_STATE.abilities = new Set(Object.keys(FIELD_MOVES).filter(id => fieldCheck(id).ok));
}
function curMap() { return getMap(game.save.map); }
game.curRegion = () => (game.save.map === 'hovedbygningen' ? 'liga' : regionAt(curMap(), game.save.x, game.save.y) || curMap().region);

// ---------- Oppstart ----------
async function boot() {
  await loadApiConfig();
  bindInput();
  requestAnimationFrame(loop);
  const sess = (() => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } })();
  if (Api.enabled() && sess?.token) { Api.token = sess.token; game.username = sess.username; }
  await startMenu();
}

async function startMenu() {
  game.busy = true;
  const local = game.loadLocal();
  const hasOld = (() => { try { return !!localStorage.getItem(OLD_KEY); } catch (e) { return false; } })();
  Sound.music('tittel');
  const choice = await UI.panel('Siving-Mon', (body, close) => {
    const online = Api.enabled();
    body.closest('#panel').classList.add('start');
    const starters = STARTERS.map(n => `<canvas width="72" height="72" data-sp="${ID[n]}"></canvas>`).join('');
    body.innerHTML = `
      <div class="hero"><canvas class="title-banner" width="640" height="320" aria-hidden="true"></canvas><div class="logo">Siving<span>-</span>Mon</div><div class="starters">${starters}</div>
        <p class="lead">Fra nybarslet Mannhullitt på Tyholt til Sivilingeniørmester på Gløshaugen – og deretter den virkelige prøven på Sluppen.</p></div>
      <div class="start-grid">
        <div class="start-actions">
          <button class="big xl" data-a="play">${local?.save ? '▶ Fortsett' : '▶ Nytt spill'}${online && !Api.token ? ' <small>(uten konto)</small>' : ''}</button>
          ${local?.save ? '<button data-a="new">Nytt spill</button>' : ''}
          ${local?.save ? `<small class="muted">${esc(local.save.name || '')} · ${(local.save.medals || []).length} medaljer · ${(local.save.party || []).length} på laget</small>` : ''}
        </div>
        <div class="start-online">${online ? (Api.token ? `<p>🌐 Innlogget som <b>${esc(game.username)}</b><br><small class="muted">Skylagring, lobby, direkte kamper, bytte og leaderboard er på.</small><br><button class="link" data-a="logout">Logg ut</button></p>` : `
          <form class="login">
            <b>Spill med vennene dine</b>
            <input name="u" placeholder="Brukernavn" autocomplete="username" required>
            <input name="p" type="password" placeholder="Passord" autocomplete="current-password" required>
            <div class="row"><button type="submit" class="big">Logg inn</button><button type="button" data-a="register">Ny bruker</button></div>
            <p class="err" hidden></p>
          </form>`) : '<p class="muted">Nettfunksjonene er ikke slått på, så spillet lagres bare i denne nettleseren.</p>'}</div>
      </div>
      ${hasOld ? '<p class="muted small">Spillet er bygget om (versjon 2). En gammel lagring fra versjon 1 er tatt vare på i nettleseren, men kan ikke spilles videre.</p>' : ''}
      <p class="muted small keys"><kbd>←↑↓→</kbd>/<kbd>WASD</kbd> gå · <kbd>E</kbd>/<kbd>Enter</kbd> snakk/bruk · <kbd>Esc</kbd> tilbake · <kbd>M</kbd> meny</p>`;
    paintMonCanvases(body);
    const err = body.querySelector('.err');
    const auth = async action => {
      const f = body.querySelector('form');
      if (!f.u.value || !f.p.value) { err.hidden = false; err.textContent = 'Fyll inn brukernavn og passord.'; return; }
      try {
        const r = await Api.call(action, { username: f.u.value, password: f.p.value });
        Api.token = r.token; game.username = r.username; game.admin = !!r.admin;   // admin avgjøres av serveren
        localStorage.setItem(SESSION_KEY, JSON.stringify({ token: r.token, username: r.username }));
        close('online');
      } catch (e) { err.hidden = false; err.textContent = e.message; }
    };
    body.querySelector('form')?.addEventListener('submit', e => { e.preventDefault(); auth('login'); });
    body.querySelector('[data-a=register]')?.addEventListener('click', () => auth('register'));
    body.querySelector('[data-a=logout]')?.addEventListener('click', () => { logout(true); close('restart'); });
    body.querySelector('[data-a=play]').onclick = () => close('play');
    body.querySelector('[data-a=new]')?.addEventListener('click', () => { if (confirm('Starte et helt nytt spill? Lokal lagring i denne nettleseren blir overskrevet.')) close('new'); });
  });
  document.getElementById('panel').classList.remove('start');
  if (choice === 'restart' || choice === null) return startMenu();
  await loadGame(choice);
}
function logout(remote) {
  if (typeof devLeave === 'function') devLeave(true);
  game.admin = false;
  if (remote && Api.token) Api.call('logout').catch(() => {});   // tilbakekaller økten på serveren
  Api.token = null; game.username = null; localStorage.removeItem(SESSION_KEY); Net.stop();
}

async function loadGame(choice) {
  const local = game.loadLocal();
  let save = null;
  if (Api.token) {
    try {
      const r = await Api.call('load');
      game.rev = r.rev; game.admin = !!r.admin;
      game.base = game.asBase(r.save);
      if (choice !== 'new') {
        const mine = local?.save && local.save.v === SAVE_VERSION && (!local.user || local.user === game.username);
        if (r.save && r.save.v === SAVE_VERSION && mine && local.dirty && local.base) {
          // Ulagrede endringer fra denne enheten (f.eks. spilt uten nett): slå sammen med serverens versjon
          game.save = game.normalize(local.save); game.base = local.base;
          game.mergeWith(r.save, r.rev);
          save = game.save;
        } else if (r.save && r.save.v === SAVE_VERSION) save = r.save;
        else if (mine) save = local.save;
      }
    } catch (e) {
      if (e.status === 401) { logout(); toast('Innloggingen har utløpt.'); return startMenu(); }
      toast('Fikk ikke kontakt med serveren – spiller lokalt. Endringene synkes når nettet er tilbake.');
      if (choice !== 'new') { save = local?.save || null; game.rev = local?.rev || 0; game.base = local?.base || null; }
      game.dirty = !!(local && local.dirty);
    }
  } else if (choice !== 'new') { save = local?.save || null; game.rev = local?.rev || 0; }
  if (save && save.v !== SAVE_VERSION) save = null; // v1-lagringer kan ikke spilles videre (artene er nye)
  game.save = save ? game.normalize(save) : null;
  game.busy = false;
  if (!game.save) {
    game.save = game.newSave(game.username || 'Student');
    syncWorldState();
    await withBusy(() => runEvent('prolog_start'));
  } else {
    if (typeof v10FixPosition === 'function') v10FixPosition();
    syncWorldState();
    // V12: står en gammel lagring på en rute der det nå står et nytt møbel, flyttes den til rommets inngang (ingenting annet endres)
    if (typeof V12 !== 'undefined') try { V12.relocateSave(game.save); } catch (e) { console.warn(e); }
    if (typeof gymMasterRelocate === 'function') try { gymMasterRelocate(game.save); } catch (e) { console.warn(e); }
    if (typeof gymRoomsRelocate === 'function') try { gymRoomsRelocate(game.save); } catch (e) { console.warn(e); }
    if (typeof morchRelocate === 'function') try { morchRelocate(game.save); } catch (e) { console.warn(e); }
    if (typeof longRouteRelocate === 'function') try { longRouteRelocate(game.save); } catch (e) { console.warn(e); }
    game.saveLocal();
    if (Api.token) game.syncServer().catch(e => toast(e.message));
  }
  Settings.adopt(game.save);
  Net.start();
  Sound.area();
  checkAchievements();
}

// Overgang mellom kart (dører, buss, teleport): skjermen tones kort til svart.
function screenFade(on) {
  const el = document.getElementById('fade'); if (!el) return Promise.resolve();
  el.classList.toggle('on', !!on);
  return sleep(on && !prefersReducedMotion() ? 180 : 0);
}

// ---------- Input ----------
function bindInput() {
  addEventListener('keydown', e => {
    const k = KEYMAP[e.key];
    if (!k || e.target.matches?.('input, textarea, select')) return;
    e.preventDefault();
    if (UI.active) { UI.active.onKey(k); return; }
    if (['up', 'down', 'left', 'right'].includes(k)) game.held.add(k);
    else if (k === 'ok') interact();
    else if (k === 'menu' || k === 'back') openMenu();
  });
  addEventListener('keyup', e => { const k = KEYMAP[e.key]; if (k) game.held.delete(k); if (e.key === 'Shift') game.run = false; });
  addEventListener('keydown', e => { if (e.key === 'Shift') game.run = true; });   // løp med Shift
  addEventListener('keydown', e => { if ((e.key === 'c' || e.key === 'C') && game.save && !UI.active && !game.busy && !e.target.matches?.('input, textarea')) toggleBike(); });
  addEventListener('blur', () => { game.held.clear(); game.run = false; });
  document.querySelectorAll('[data-pad]').forEach(b => {
    const k = b.dataset.pad;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (UI.active) { UI.active.onKey(k); return; }
      if (['up', 'down', 'left', 'right'].includes(k)) game.held.add(k);
      else if (k === 'ok') interact();
      else if (k === 'back' && game.held.size) game.run = true;   // B mens du går = løp
      else openMenu();
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => { game.held.delete(k); if (k === 'back') game.run = false; }));
  });
}

// ---------- Løkke ----------
const canvas = document.getElementById('world'), wctx = canvas.getContext('2d');
// PC: spillbildet fyller vinduet. Høyden er alltid 15 felt; bredden følger vinduets form (20–30 felt), så du ser mer av
// verden i stedet for større felt. Mobil og nettbrett beholder 20 × 15.
const VIEW_PC = typeof matchMedia === 'function' ? matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)') : { matches: false };
function fitView() {
  const stage = document.querySelector('.stage'), bar = document.querySelector('.bar');
  const availW = (stage ? stage.clientWidth : innerWidth) - 12, availH = innerHeight - (bar ? bar.offsetHeight : 50) - 12;
  const w = VIEW_PC.matches ? Math.max(20, Math.min(30, Math.round(VIEW_H * availW / Math.max(1, availH)))) : 20;
  if (w !== VIEW_W || canvas.width !== w * TILE) { VIEW_W = w; canvas.width = w * TILE; }
  document.documentElement.style.setProperty('--view-ar', String(VIEW_W / VIEW_H));
}
fitView();
addEventListener('resize', () => requestAnimationFrame(fitView));
if (VIEW_PC.addEventListener) VIEW_PC.addEventListener('change', fitView);
function loop(now) {
  if (game.save) {
    syncWorldState();
    if (game.lastTick && !document.hidden) game.save.playtime += Math.min(1000, now - game.lastTick);
    game.lastTick = now;
    const running = Settings.cfg.autoRun ? !game.run : game.run;
    const stepMs = game.save.cycling ? BIKE_MS : running ? RUN_MS : STEP_MS;
    if (!game.busy && !UI.active && game.held.size && now - game.lastStep > stepMs) {
      game.lastStep = now;
      step([...game.held].pop());
    }
    // Glidende bevegelse: spilleren (og kameraet og følgeren) tegnes mellom forrige og nye rute i løpet av ett steg
    const a = game.anim, p = a ? Math.min(1, (now - a.t0) / (a.dur || STEP_MS)) : 1;
    const ox = a && p < 1 ? -a.dx * (1 - p) * TILE : 0, oy = a && p < 1 ? -a.dy * (1 - p) * TILE : 0;
    const fv = followerView();
    if (fv && a && p < 1 && follower.prev) { fv.ox = (follower.prev[0] - fv.x) * (1 - p) * TILE; fv.oy = (follower.prev[1] - fv.y) * (1 - p) * TILE; }
    idleNpcs(curMap(), now);
    if (typeof v8Tick === 'function') v8Tick();
    if (typeof safetyTick === 'function') safetyTick(now);
    drawWorld(wctx, curMap(), { x: game.save.x, y: game.save.y, ox, oy, dir: game.save.dir, color: game.save.color,  skinId: game.save.skinId, lvl: game.save.lvl || 0, follower: fv, moving: (a && p < 1) || (now - game.lastStep < STEP_MS + 40 && game.held.size > 0), cycling: !!game.save.cycling });
  } else if (typeof titleScene === 'function') titleScene(wctx, now);   // levende tittelscene (js/title.js)
  else { wctx.fillStyle = '#0c4a6e'; wctx.fillRect(0, 0, canvas.width, canvas.height); }
  requestAnimationFrame(loop);
}
async function withBusy(fn) { game.busy = true; try { return await fn(); } finally { game.busy = false; } }

async function step(dir) {
  const s = game.save, m = curMap();
  s.dir = dir;
  const [dx, dy] = DIRV[dir], nx = s.x + dx, ny = s.y + dy;
  if (typeof gymRoomBeforeStep === 'function' && gymRoomBeforeStep(m, dir)) return;   // bjelke ned i kløfta (Årsmøtet)
  // Kasse: dytt den hvis feltet bak er ledig
  const crate = crateAt(m, nx, ny);
  if (crate) {
    if (walkable(m, nx + dx, ny + dy) && !objAt(m, nx + dx, ny + dy)?.type?.match(/warp|portal/)) {
      mapState(m.id).crates[crate.id] = (nx + dx) + ',' + (ny + dy);
      s.x = nx; s.y = ny; game.autosave();
    }
    return;
  }
  // Nivåer (platåer, trapper, broer): sjekk om steget er lov på nivået du står på
  const lvlAfter = walkable(m, nx, ny) ? levelMove(m, s, nx, ny, dir) : 0;
  if (lvlAfter === null) return;
  const locked = walkable(m, nx, ny) && regionLock(m, nx, ny);
  if (locked) { game.held.clear(); await withBusy(() => UI.say(locked)); return; }
  if (!walkable(m, nx, ny)) {
    const o = objAt(m, nx, ny), ch = tileAt(m, nx, ny);
    if (o && o.type === 'gate' && o.text) { game.held.clear(); await withBusy(() => UI.say(o.text)); }
    else if (TILES[ch] && TILES[ch].field && !o && !WATER.has(ch)) { game.held.clear(); await withBusy(() => useField(TILES[ch].field, nx, ny)); }   // vann: bare når du samhandler med det
    return;
  }
  if (s.cycling && WATER.has(tileAt(m, nx, ny))) s.cycling = false;
  const from = [s.x, s.y];
  s.lvl = lvlAfter;
  game.anim = { dx, dy, t0: performance.now(), dur: s.cycling ? BIKE_MS : (Settings.cfg.autoRun ? !game.run : game.run) ? RUN_MS : STEP_MS };   // glidende steg (tegnes i loop)
  s.x = nx; s.y = ny;
  if (s.skinId === 'tisk' || s.tiskProgress) tiskStep(from, [nx, ny]);
  if (typeof daycareStep === 'function') daycareStep();   // pensjonatet i campervanen: 1 XP per ekte steg
  followerStep(from, dir);
  if (typeof gymRoomAfterMove === 'function' && gymRoomAfterMove(m, from, nx, ny)) { game.held.clear(); game.forceN = 0; return; }   // malmvogner (Berg)
  const o = objAt(m, nx, ny);
  if (o && o.type === 'warp') { game.held.clear(); await withBusy(() => doWarp(o)); return; }
  if (o && o.type === 'portal') { game.held.clear(); await withBusy(() => usePortal(m, o)); return; }
  if (o && o.type === 'event' && !(o.once && s.flags['ev_' + m.id + '_' + o.x + '_' + o.y])) {
    game.held.clear();
    if (o.once) s.flags['ev_' + m.id + '_' + o.x + '_' + o.y] = true;
    await withBusy(() => runEvent(o.id, o)); game.autosave(); return;
  }
  // Prøvegåter: strømskinner og glatt gulv flytter deg videre av seg selv (js/data/gym-puzzles.js)
  let forced = typeof gymForce === 'function' ? gymForce(m, nx, ny, dir) : null;
  if (forced && typeof BELT_FLIP !== 'undefined' && forced === BELT_FLIP[dir]) forced = null;   // to belter mot hverandre: bli stående i stedet for å pendle
  if (forced && (game.forceN = (game.forceN || 0) + 1) < 80) {
    game.busy = true; await new Promise(r => setTimeout(r, game.anim.dur)); game.busy = false;
    return step(forced);
  }
  game.forceN = 0;
  const reg = regionAt(m, nx, ny);
  if (reg && !s.visited.includes(reg)) s.visited.push(reg);
  if (reg !== game.lastRegion) { if (typeof npcAwayReset === 'function') npcAwayReset(); const first = game.lastRegion === undefined; game.lastRegion = reg; Sound.area(); showArea(reg); if (!first) { await maybeRandomEvent(reg); if (UI.active) return; } }
  const seen = spottedBy(m, nx, ny);
  if (seen) {
    game.held.clear();
    s.dir = seen.x < nx ? 'left' : seen.x > nx ? 'right' : seen.y < ny ? 'up' : 'down';
    await withBusy(async () => { await UI.say('!'); await G.battle(seen.trainer); });
    return;
  }
  const z = encounterZone(m, nx, ny);
  if (z && ENCOUNTERS[z.table] && Math.random() < ENCOUNTER_RATE) { game.held.clear(); await withBusy(() => wildEncounter(z.table)); }
}

// Nivå etter et steg, eller null hvis steget ikke går (f.eks. ut over kanten av en bro eller rett opp på et platå).
function levelMove(m, s, nx, ny, dir) {
  const lvl = s.lvl || 0, from = tileAt(m, s.x, s.y), to = tileAt(m, nx, ny);
  const deckTo = m.decks.get(nx + ',' + ny), deckFrom = m.decks.get(s.x + ',' + s.y), vert = dir === 'up' || dir === 'down';
  if (deckTo) { const along = deckTo === 'v' ? vert : !vert; return (lvl === 1 ? along : !along) ? lvl : null; }
  if (to === 'h') return lvl === 1 || from === 'S' ? 1 : null;
  if (to === 'S') return from === 'h' || deckFrom && lvl === 1 ? 1 : lvl;
  if (from === 'S') return 0;
  return lvl === 1 && (from === 'h' || deckFrom) ? null : 0;
}
async function doWarp(o) {
  const s = game.save;
  if (o.cond && !o.cond(stateHelpers(curMap()))) { if (o.locked) await UI.say(o.locked); s.y -= DIRV[s.dir][1]; s.x -= DIRV[s.dir][0]; return; }
  if (o.need && !o.need()) { await UI.say(o.locked || 'Du kommer ikke inn her ennå.'); s.y -= DIRV[s.dir][1]; s.x -= DIRV[s.dir][0]; return; }   // synlig, men låst inngang (V14-grottene)
  if (o.event) { await runEvent(o.event, o); if (!o.to) { s.x -= DIRV[s.dir][0]; s.y -= DIRV[s.dir][1]; s.dir = 'down'; } game.autosave(); if (!o.to) return; }
  if (o.to && getMap(o.to).needsLight && !WORLD_STATE.abilities.has('lys')) {
    await useField('lys'); s.x -= DIRV[s.dir][0]; s.y -= DIRV[s.dir][1]; return;
  }
  if (o.to) {
    const a = o.at ? getMap(o.to).anchors[o.at] : { x: o.tx, y: o.ty };
    if (!a) throw new Error(`Mangler anker ${o.at} i ${o.to}`);
    await warpTo(o.to, a.x, a.y, o.dir);
  }
}
async function warpTo(map, x, y, dir) {
  const s = game.save;
  await screenFade(1);
  if (map !== OW) s.cycling = false;
  s.map = map; s.x = x; s.y = y; s.dir = dir || s.dir; s.lvl = tileAt(getMap(map), x, y) === 'h' ? 1 : 0;   // dør på et platå: du står oppe
  resetTisk();
  followerReset();
  if (typeof npcAwayReset === 'function') npcAwayReset();
  game.anim = null;
  const m = getMap(map);
  followerVisit(map);
  Sound.sfx('door');
  if (!s.visited.includes(m.region)) s.visited.push(m.region);
  syncWorldState();
  Sound.area();
  game.lastRegion = regionAt(m, x, y);
  if (game.lastRegion && !s.visited.includes(game.lastRegion)) s.visited.push(game.lastRegion);
  screenFade(0);
  showArea(m.id === OW ? game.lastRegion : null, m.id === OW ? null : m.name);
  if (m.onEnter) await runEvent(m.onEnter);
  game.autosave();
}
async function usePortal(m, o) {
  if (o.needs && !WORLD_STATE.abilities.has(o.needs)) return UI.say(`En portal flimrer, men den er ustabil. ${FIELD_MOVES[o.needs].info} krever ${FIELD_MOVES[o.needs].name}.`);
  if (o.powered && !o.powered(stateHelpers(m))) return;   // portal uten strøm: du står bare på plattformen
  const other = Object.values(m.objects).find(p => p.type === 'portal' && p.pair === o.pair && p !== o);
  if (other) { const s = game.save; s.x = other.x; s.y = other.y + 1; if (!walkable(m, s.x, s.y)) s.y = other.y - 1; }
}

async function interact() {
  if (game.busy || !game.save) return;
  const s = game.save, m = curMap(), [dx, dy] = DIRV[s.dir], x = s.x + dx, y = s.y + dy;
  const o = objAt(m, x, y), ms = mapState(m.id);
  const fv = followerView();
  if (!o && fv && fv.x === x && fv.y === y) return withBusy(talkToFollower);
  let after = null;   // handling som må kjøre etter at dialogen er lukket (f.eks. seile ut)
  await withBusy(async () => {
    if (o) switch (o.type) {
      case 'sign': return UI.say(o.text);
      case 'deco': if (typeof V9SYS !== 'undefined' && await V9SYS.deco(o, m)) return; break;
      case 'npc':
        if (o.trainer && !WORLD_STATE.beaten.has(o.trainer)) return G.battle(o.trainer, { ask: !!(o.optional || TRAINERS[o.trainer].optional) });
        if (o.trainer) { const tt = TRAINERS[o.trainer].talk; if (tt && EVENTS[tt]) return runEvent(tt, o); if (typeof V10P !== 'undefined' && await V10P.rematch(o.trainer)) return; return trainerRepeat(o.trainer); }
        return talk(o.talk, o);
      case 'thing': return talk(o.talk, o);
      case 'item':
        if (s.flags[o.flag]) return;
        s.flags[o.flag] = true; G.give(o.item, o.qty);
        await UI.say(`Du fant ${o.qty > 1 ? o.qty + ' × ' : ''}${ITEMS[o.item].name}!`); game.autosave(); return;
      case 'switch':
        ms.sw[o.group] = !ms.sw[o.group];
        await UI.say(o.text ? o.text(ms.sw[o.group]) : `Du ${ms.sw[o.group] ? 'slo på' : 'slo av'} bryteren.`); game.autosave(); return;
      case 'slot': {
        const key = x + ',' + y;
        if (ms.slots[key]) return o.truss && EVENTS.aar_vend ? runEvent('aar_vend', o) : undefined;   // Tre-prøven: vend diagonalen
        if (o.needs && !WORLD_STATE.abilities.has(o.needs)) return UI.say(o.hint || `Her trengs ${FIELD_MOVES[o.needs].name}.`);
        if (o.item && !G.has(o.item)) return UI.say(o.hint || `Her mangler det noe. Du trenger ${ITEMS[o.item].name}.`);
        if (o.item) G.take(o.item, 1);
        ms.slots[key] = true; if (typeof gymFx === 'function') gymFx(m.id, x, y, 'dust'); await UI.say(o.done || 'Det passet!'); game.autosave(); return;
      }
      case 'node': {
        if (ms.seq[o.group + ':done']) return UI.say('Noden er allerede aktiv.');
        const at = ms.seq[o.group] || 0;
        if (o.n === at) {
          ms.seq[o.group] = at + 1;
          const total = Object.values(m.objects).filter(p => p.type === 'node' && p.group === o.group).length;
          if (at + 1 >= total) { ms.seq[o.group + ':done'] = true; await UI.say('Alle nodene er aktive. Systemet kjører uten feil!'); }
          else await UI.say(`Node ${o.label} aktivert.`);
        } else { ms.seq[o.group] = 0; await UI.say('Feil rekkefølge! Systemet krasjet og alle nodene ble nullstilt.'); }
        game.autosave(); return;
      }
      case 'gate': if (o.text) return UI.say(o.text); return;
    }
    // V10: små, ikke-blokkerende interaksjonspunkter (skilt, utsikt, infotavler). Etter vanlige objekter, før terrenget.
    const pt = !o && typeof V10_MAP !== 'undefined' && V10_MAP.pointAt(m, x, y);
    if (pt) return runEvent(pt.id, pt);
    const ch = tileAt(m, x, y);
    if (WATER.has(ch)) {
      // Vannet reagerer bare når du samhandler med det. Det du kan gjøre her samles i et valg:
      // ett alternativ → bekreft det, flere → velg, ingen → hint om hva som trengs.
      const acts = [];
      if (s.bag.fiskestang) acts.push(['🎣 Fisk', () => fish(false)]);
      // Står du alt på vannet, seiler du bare videre; ellers kan du seile ut herfra
      if (walkable(m, x, y) && !WATER.has(tileAt(m, s.x, s.y))) acts.push(['⛵ Seil ut', () => { after = () => step(s.dir); }]);
      if (!acts.length) return useField('seile', x, y);
      const pick = await UI.choose(acts.length > 1 ? 'Vannet ligger stille. Hva vil du gjøre?' : 'Vannet ligger stille.', [...acts.map(a => a[0]), 'La være']);
      return acts[pick] ? acts[pick][1]() : null;
    }
    if (TILES[ch] && TILES[ch].field) return useField(TILES[ch].field, x, y);
  });
  if (after) await after();
}
async function talk(t, o) {
  if (!t) return;
  if (typeof t === 'string' && EVENTS[t]) return runEvent(t, o);
  if (typeof t === 'string' && D[t]) { const d = D[t]; return sayLines((game.save.flags.league_cleared && d.postgame) || d.repeat || d.pre); }
  if (typeof t === 'function') return t(G, o);
  for (const line of [].concat(t)) await UI.say(line);
  if (o && o.hint && Math.random() < 0.7) await UI.say(veiHint());
}

// Feltangrep på et hinder (pakkens V3-regler). x/y mangler for Lys (mørke grotter).
async function useField(id, x, y) {
  const f = FIELD_MOVES[id], r = fieldCheck(id);
  const hint = {
    seile: 'Vannet er for dypt å vade i.', etsing: 'En seig, kjemisk avleiring sperrer veien.', moment: 'En tung kasse sperrer veien.',
    motorsag: 'Et lite, tett tre sperrer stien.', lys: 'Det er bekmørkt der inne.', induksjon: 'En strømløs maskin sperrer veien.',
    sprenge: 'En sprukket fjellvegg.', konstruksjon: 'Broen her er ødelagt.', gravitasjon: 'Et tomrom. En svak, svevende plattform glimter.',
    overstyring: 'En digital lås blinker rødt.',
  }[id];
  if (!r.ok) {
    await UI.say(hint);
    const typeName = f.types.map(t => TYPES[t].name).join('/');
    if (r.reason === 'badge') return UI.say(`${SYS.noMedal} ${f.name} krever ${TRAINERS[f.medal].medal}.`);
    if (r.reason === 'manual') return UI.say(`Du mangler feltmanualen for ${f.name}. Snakk med fagmesteren som ga deg medaljen.`);
    if (r.reason === 'species') return UI.say(fmt(SYS.noMon, { fieldMove: f.name }) + ` Det må være en art som kan lære manualen (${typeName}).`);
    return UI.say(`Et monster i laget kan lære ${f.name}, men angrepet er ikke blant de fire aktive. Åpne Lag → Angrep og lær det fra feltmanualen.`);
  }
  if (id === 'seile' || id === 'gravitasjon' || id === 'lys' || x === undefined) return; // gåbart av seg selv når feltangrepet er aktivt
  const user = fieldUser(id);
  if (await UI.choose(`${hint} Vil ${monName(user)} bruke ${f.name}?`, ['Ja', 'Nei']) !== 0) return;
  await UI.say(fmt(SYS.field[id], { mon: monName(user) }));
  mapState(curMap().id).cleared[x + ',' + y] = true;
  game.autosave();
}

// ---------- Kamper ----------
// V8 B3: én pipeline for gress, vann, fiske og nye tabeller (js/weather.js). Filtrer først (art, vær, tid), normaliser
// så vektene. Tom liste: intet møte, aldri en reserveart som ikke er lov.
function rollEncounter(table) {
  const list = encounterRows(table);
  if (!list.length) return null;
  const total = list.reduce((a, e) => a + e.weight, 0);
  let roll = Math.random() * total, pick = list[list.length - 1];
  for (const e of list) { roll -= e.weight; if (roll < 0) { pick = e; break; } }
  return { species: pick.species, level: pick.min + Math.floor(Math.random() * (pick.max - pick.min + 1)) };
}
async function wildEncounter(table) {
  if (!alive(game.save.party).length) return false;
  const enc = rollEncounter(table);
  if (!enc) return false;
  const { species, level } = enc;
  const r = await runBattle({ team: [rollIndividual(createMon(species, level))], wild: true });
  if (r === 'win') game.gainPlayerXp(Math.ceil(level / 3));
  if (r === 'lose') await blackout();
  game.autosave();
}
async function blackout() {
  const s = game.save;
  s.stats.losses++;
  const lost = Math.floor(s.money / 4);
  s.money -= lost;
  await UI.say(`Hele laget ditt besvimte... ${lost ? `Du mistet ${lost} kr i forvirringen.` : ''}`);
  healAll(s.party);
  await UI.say(RAPIDO_LINES.respawn);
  await warpTo(s.respawn.map, s.respawn.x, s.respawn.y, 'down');
}
// Bygger et trenerlag. '@rival' brukes for rivalens starterlinje.
// Lagoppføring: [art, level, kallenavn?, angrep?]. Uten angrep velger pakkens chooseMoves fire lovlige for nivået.
function buildTeam(team, ownerName) {
  return team.map(([name, lvl, nick, moves]) => {
    let id = ID[name];
    if (name === '@rival') {
      id = ID[RIVAL_COUNTER[game.save.rival.starter] || 'Glimmanet'];
      for (let sp = SPECIES[id]; sp.evo && lvl >= sp.evo[0]; sp = SPECIES[id]) id = sp.evo[1];
    }
    const mon = createMon(id, lvl, ownerName, moves);
    if (nick) mon.nick = nick;
    return mon;
  });
}

// ---------- Hendelses-API for historien (js/data/story.js) ----------
const G = {
  say: (t) => UI.say(t),
  async lines(arr) { for (const l of [].concat(arr)) await UI.say(l); },
  choose: (t, opts) => UI.choose(t, opts, { cancel: false }),
  flag: f => !!game.save.flags[f],
  set(f, v = true) { game.save.flags[f] = v; },
  give(item, n = 1) { game.save.bag[item] = (game.save.bag[item] || 0) + n; },
  take(item, n = 1) { game.save.bag[item] = Math.max(0, (game.save.bag[item] || 0) - n); },
  has: (item, n = 1) => (game.save.bag[item] || 0) >= n,
  money(n) { game.save.money += n; },
  xp(n) { game.gainPlayerXp(n); },
  heal() { healAll(game.save.party); },
  warp: (map, x, y, dir) => warpTo(map, x, y, dir),
  mapState: id => mapState(id),
  cv(entry) { if (!game.save.cv.includes(entry)) { game.save.cv.push(entry); toast('Ny linje på CV-en: ' + entry); } },
  medals: () => game.save.medals.length,
  async medal(gym) {
    const s = game.save, tr = TRAINERS[gym];
    if (s.medals.includes(gym)) return;
    s.medals.push(gym); s.studiepoeng = s.medals.length * 7.5; s.flags['badge_' + gym] = true;
    await UI.say(`Du fikk ${tr.medal}! (+7,5 studiepoeng, totalt ${String(s.studiepoeng).replace('.', ',')})`);
    for (const [id, f] of Object.entries(FIELD_MOVES)) if (f.medal === gym) {
      s.flags['fieldmove_' + id] = true;
      if (!s.manuals.includes(f.manualId)) s.manuals.push(f.manualId);
      s.bag[f.manualId] = 1;
      await UI.say(`Du fikk ${ITEMS[f.manualId].name}! ${f.info}`);
      await UI.say(`Lær den til en ${f.types.map(t => TYPES[t].name).join('/')}-art som kan bruke den (Lag → Angrep). Angrepet må være blant de fire aktive for å virke ute i verden.`);
    }
    if (gym === 'gym1' && !s.flags.got_kok) {
      s.flags.got_kok = true; giveHeld('kok');
      await UI.say('En medstudent sender deg en fil etter øvingen: «Her er KOK-en. Du har den klar før alle andre.»');
      await UI.say(`Du fikk ${HELD.kok.name}! ${HELD.kok.description} (Gi den til et monster under Lag → Gjenstand.)`);
    }
    Sound.sfx('badge');
    toast(`Rang: ${rankTitle(s)}`, 'gold');
    game.autosave();
  },
  // Trenerkamp. Returnerer 'win' eller 'lose'. Belønning gis bare første gang.
  async battle(id, extra = {}) {
    const tr = TRAINERS[id], s = game.save;
    if (!alive(s.party).length) { await UI.say('Du har ingen Siving-Mon som kan kjempe. Gå til en RAPIDO først.'); return 'lose'; }
    const d = dlgOf(id), who = trainerDisplayName(tr), sprite = trainerSprite(id);
    UI.portrait(sprite);
    if (!extra.quiet) await sayLines(d.pre_battle || tr.before, who);
    if (extra.ask && await UI.choose(`Vil du ta kampen mot ${who}?`, ['Ja', 'Nei, en annen gang']) !== 0) { await UI.say(`${who}: «Greit. Du vet hvor du finner meg.»`); UI.portrait(null); return 'declined'; }
    const team = buildTeam(typeof tr.team === 'function' ? tr.team(s) : tr.team, tr.name);
    const r = await runBattle(Object.assign({ team, trainer: id, trainerName: who, tutorial: tr.tutorial, double: !!tr.double }, extra));
    UI.portrait(sprite);
    if (r === 'win') {
      const first = !s.beaten.includes(id);
      if (first) s.beaten.push(id);
      s.flags['beaten_' + id] = true;
      s.stats.wins++;
      if (!extra.quiet) await sayLines(d.win || tr.after, who);
      if (first) {
        const top = Math.max(...team.map(m => m.level));
        const budget = s.party.some(m => m.heldItem === 'studentbudsjett');
        const money = Math.floor((tr.money ?? top * (tr.medal ? 80 : tr.boss ? 60 : 30)) * (budget ? HELD.studentbudsjett.value : 1));
        s.money += money; game.gainPlayerXp(top * (tr.medal || tr.boss ? 4 : 2));
        const gifts = Object.entries(tr.reward || {});
        for (const [k, n] of gifts) G.give(k, n);
        await UI.say(`Du fikk ${money} kr${gifts.length ? ' og ' + gifts.map(([k, n]) => `${n} × ${ITEMS[k].name}`).join(' og ') : ''}.`);
        if (tr.medal) await G.medal(id);
      }
    } else {
      if (!extra.quiet) await sayLines(d.loss || [SYS.genericLoss], d.loss ? who : null);
      UI.portrait(null);
      if (!extra.tutorial && !tr.tutorial && !extra.noBlackout) await blackout();
    }
    UI.portrait(null);
    syncWorldState(); game.autosave();
    return r;
  },
  // Kamp mot et fritt definert lag (rematch, PvP, superboss)
  async battleTeam(name, team, extra = {}) {
    const r = await runBattle(Object.assign({ team: buildTeam(team, name), trainerName: name }, extra));
    if (r === 'lose' && !extra.noBlackout) await blackout();
    game.autosave();
    return r;
  },
  // Vill/statisk møte (legendariske). Returnerer resultatet.
  async encounter(name, level, extra = {}) {
    const r = await runBattle(Object.assign({ team: [createMon(ID[name], level)], wild: true }, extra));
    if (r === 'lose') await blackout();
    game.autosave();
    return r;
  },
  partyTypes: () => new Set(game.save.party.flatMap(monTypes)),
  async askName(text, def) { const n = prompt(text, def); return (n || def).trim().slice(0, 16) || def; },
  rivalName: () => game.save.rival.name,
  scene: (list, vars) => sayLines(list, null, vars),
  tsay: (id, key = 'repeat') => (key === 'repeat' ? trainerRepeat(id) : sayLines(dlgOf(id)[key], trainerDisplayName(TRAINERS[id]))),
  blackout: () => blackout(),
  nextGoal: () => nextGoal(),
  fmt,
  beaten: id => game.save.beaten.includes(id),
  async warpAnchor(map, anchor, dir) { const a = getMap(map).anchors[anchor]; await warpTo(map, a.x, a.y, dir || 'down'); },
  async yes(text) { return (await UI.choose(fmt(text), ['Ja', 'Nei'])) === 0; },
  async reward(item, n = 1, flag) {
    if (flag && game.save.flags[flag]) { await UI.say(SYS.alreadyRewarded); return false; }
    if (flag) game.save.flags[flag] = true;
    if (item === 'money') { game.save.money += n; await UI.say(`Du fikk ${n} kr.`); }
    else { G.give(item, n); await UI.say(`Du fikk ${n > 1 ? n + ' × ' : ''}${ITEMS[item].name}!`); }
    game.autosave(); return true;
  },
};

async function runEvent(id, obj) {
  const fn = EVENTS[id];
  if (!fn) { console.warn('Ukjent hendelse', id); return; }
  await fn(G, obj);
  syncWorldState();
}

// ---------- RAPIDO og Sit-kiosk (brukes fra dører i kartene) ----------
async function rapido(o) {
  const s = game.save, m = curMap();
  // Respawn utenfor døra (ankeret), ellers rett foran
  const a = o && o.key && m.anchors[o.key];
  s.respawn = a ? { map: m.id, x: a.x, y: a.y } : { map: m.id, x: s.x, y: s.y + 1 };
  const region = (o && o.key && o.key.startsWith('rapido_') && o.key.slice(7)) || m.region;
  UI.portrait(RAPIDO_SPRITE);
  if (o && o.key === 'rapido_stripa' && !s.flags.stripa_end_seen) { s.flags.stripa_end_seen = true; await sayLines(SCENES.stripa_end); }
  while (true) {
    const i = await UI.choose(`RAPIDO-medarbeider: «${RAPIDO_LINES.hei}»`, ['Helbred laget', 'Lagringsboks', 'Angrep og feltmanualer', 'Ha det']);
    if (i === 0) {
      const full = s.party.every(mn => mn.hp >= maxHp(mn) && !mn.status && mn.moves.every(id => (mn.pp?.[id] ?? 0) >= MOVES[id].pp));
      healAll(s.party);
      await UI.say(`RAPIDO-medarbeider: «${full ? RAPIDO_LINES.fullt : RAPIDO_LINES.ferdig}»`);
      if (!full && RAPIDO_LINES.variant[region]) await UI.say(`RAPIDO-medarbeider: «${RAPIDO_LINES.variant[region]}»`);
    } else if (i === 1) { await UI.say(RAPIDO_LINES.boks); await boxPanel(); }
    else if (i === 2) await partyPanel();
    else break;
  }
  UI.portrait(null);
  game.autosave();
}
function shopPanel(shopId) {
  return UI.panel('Sit-kiosk', body => {
    const render = () => {
      const s = game.save, stock = SHOPS[shopId] || BASE_STOCK;
      const heldStock = Object.values(HELD).filter(h => h.price > 0);
      const row = (name, icon, info, price, have, attrs, locked) => `<div class="item shop"><div class="shop-name">${icon}<div><b>${esc(name)}</b> <span class="price">${price} kr</span><br><small class="muted">${info} · du har ${have}</small></div></div>
          <div class="row"><button ${attrs} data-n="1" ${locked || s.money < price ? 'disabled' : ''}>Kjøp 1</button>${attrs.includes('held') ? '' : `<button ${attrs} data-n="5" ${locked || s.money < price * 5 ? 'disabled' : ''}>Kjøp 5</button>`}</div></div>`;
      body.innerHTML = `<p class="muted">Sit-medarbeider: «${esc(SIT_LINES.hei)}»</p><p class="wallet">💰 <b>${s.money} kr</b> ${s.money < 100 ? `<small class="muted">${esc(SIT_LINES.forLite)}</small>` : ''}</p>
        <h3>Varer</h3>` + stock.map(k => {
        const it = ITEMS[k], locked = s.medals.length < (it.unlock || 0);
        return row(it.name, '', locked ? `Selges fra ${it.unlock} medaljer` : esc(it.info), it.price, s.bag[k] || 0, `data-buy="${k}"`, locked);
      }).join('') + '<h3>Holdegjenstander <small class="muted">ett per monster</small></h3>' +
        (s.medals.length ? heldStock.map(h => row(h.name, heldIcon(h.id, 32), esc(h.description), h.price, s.held[h.id] || 0, `data-held="${h.id}"`, false)).join('')
          : '<p class="muted">Selges etter første medalje.</p>');
      body.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
        const k = b.dataset.buy, n = +b.dataset.n, cost = ITEMS[k].price * n;
        if (s.money < cost) return;
        s.money -= cost; G.give(k, n); Sound.sfx('confirm'); game.autosave(); render();
      });
      body.querySelectorAll('[data-held]').forEach(b => b.onclick = () => {
        const h = HELD[b.dataset.held];
        if (s.money < h.price) return;
        s.money -= h.price; giveHeld(h.id); Sound.sfx('confirm'); game.autosave(); render();
      });
    };
    render();
  });
}

// ---------- Meny ----------
async function openMenu() {
  if (game.busy || !game.save) return;
  game.busy = true;
  Sound.sfx('menu');
  try {
    // SivPhone (js/phone.js): hjemskjermen vises igjen når du går ut av en app, til du lukker telefonen
    const leave = new Set(['home', 'map', 'bus', 'safe', 'v10esc', 'v10ngp', 'net', 'dev']);
    for (let round = 0; round < 50 && game.save; round++) {
      const s = game.save, online = !!Api.token;
      const nAch = Object.keys(s.achievements).filter(k => ACHIEVEMENTS[k]).length;
    const tiles = [
      ['party', '🐟', 'Lag', `${s.party.length}/6`],
      ['dex', '📖', 'Siving-dex', `${s.dex.caught.length}/${Object.keys(SPECIES).length}`],
      ['msgs', '💬', 'Meldinger', typeof phoneUnread === 'function' && phoneUnread() ? phoneUnread() + ' nye' : 'Ingen nye'],
      ['quests', '📜', 'Oppdrag', (typeof currentMainGoal === 'function' && currentMainGoal() ? esc(currentMainGoal().title) : 'Hovedhistorien er ferdig')],
      ['bag', '🎒', 'Sekk', `${s.money} kr`],
      ['card', '🪪', 'Studentbevis', `${s.medals.length}/8 medaljer`],
      ['net', '🌐', 'Flerspiller', online ? `<span data-online-count>${Net.state ? Net.state.online.length : ''}</span> pålogget` : 'Krever innlogging', !online],
      ['wardrobe', '👕', 'Garderobe', SKINS[s.skinId]?.name || ''],
      ['ach', '🏆', 'Prestasjoner', `${nAch}/${Object.keys(ACHIEVEMENTS).length}`],
      ...(typeof isStranded === 'function' && isStranded() ? [['safe', '🧭', 'Tilbake til trygt sted', esc(safePlaceName())]] : []),
      ['map', '🗺️', 'Kart', s.flags.bus ? 'Hele byen + buss' : 'Hele byen'],
      ...(typeof V10P !== 'undefined' ? V10P.menuTiles() : []),
      ['sound', '⚙️', 'Innstillinger', Settings.cfg.muted ? 'Lyd av' : 'Lyd, tekst, løping'],
      ['save', '💾', 'Lagre', online ? 'Server + lokalt' : 'I nettleseren'],
      ...(game.admin ? [['dev', '🛠️', 'Utvikler', typeof DEV !== 'undefined' && DEV.on ? 'Testlagring (F2)' : 'Admin (F2)']] : []),
      ['home', '🏠', 'Hovedmeny', ''],
    ];
      const pick = typeof phoneHome === 'function' ? await phoneHome(tiles) : await legacyMenu(tiles, s);
      if (!pick) break;
      const run = { party: partyPanel, dex: dexPanel, quests: () => questPanel(), dev: () => devPanel(), bag: bagPanel, card: profilePanel, net: () => multiplayerHub(), wardrobe: wardrobePanel, ach: achievementsPanel, bus: busPanel, map: () => mapPanel(false), safe: () => returnToSafety(), sound: settingsPanel, save: () => saveNow() };
      run.msgs = messagesPanel;
      if (pick === 'home') { await saveNow(true); Net.stop(); game.save = null; Sound.music('tittel'); return startMenu(); }
      if (typeof V10P !== 'undefined' && V10P.menuRun[pick]) await V10P.menuRun[pick]();
      else if (run[pick]) await run[pick]();
      document.getElementById('panel')?.classList.remove('zoom');
      if (leave.has(pick) || UI.active) break;
    }
  } finally { if (game.save) game.busy = false; }
}
// Den gamle menyen (uten telefon), brukes bare hvis phone.js mangler
function legacyMenu(tiles, s) {
  return UI.panel('Meny', (body, close) => {
    body.innerHTML = `<div class="tiles menu">` + tiles.map(([k, ico, t, sub, off]) => `<button class="tile" data-k="${k}" ${off ? 'disabled' : ''}><span>${ico}</span><b>${t}</b><small>${sub || ''}</small></button>`).join('') + '</div>';
    body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => close(b.dataset.k));
  }, { size: 'menu' });
}
async function saveNow(quiet) {
  game.saveLocal();
  if (Api.token) {
    try { await game.syncServer(); if (!quiet) await UI.say('Spillet er lagret på serveren.'); }
    catch (e) { await UI.say('Lagret lokalt, men ikke på serveren: ' + e.message); }
  } else if (!quiet) await UI.say('Spillet er lagret i denne nettleseren.');
}

function typeBadges(types) { return types.map(t => `<span class="type" style="background:${TYPES[t].color}">${TYPES[t].name}</span>`).join(' '); }
const STAT_SHORT = { hp: 'HP', atk: 'Ang', def: 'Fors', spatk: 'SpA', spdef: 'SpF', spd: 'Fart' };
function monCard(m, extra = '') {
  const st = monStats(m), tr = RULES.individualTraits(m), abId = abilityOf(m), ab = ABILITIES[abId];
  const mark = k => (tr.boost === k ? '<b class="up">+</b>' : tr.penalty === k ? '<b class="down">−</b>' : '');
  const pct = Math.max(0, m.hp / st.hp * 100);
  return `<div class="mon"><canvas width="64" height="64" data-sp="${m.species}" ${m.shiny ? 'data-shiny="1"' : ''}></canvas><div class="mon-info">
    <b>${esc(monName(m))}</b>${m.shiny ? ' <span title="Shiny">✨</span>' : ''} ${typeBadges(monTypes(m))} <span class="lv">Lv ${m.level}</span>${m.status ? ` <span class="type" style="background:${STATUS[m.status].color}">${STATUS[m.status].short}</span>` : ''}
    ${friendBadge(m)}
    ${m.heldItem ? `<span class="held" title="${esc(HELD[m.heldItem]?.description || '')}">${heldIcon(m.heldItem, 16)} ${esc(heldName(m.heldItem))}</span>` : ''}
    <div class="hp ${pct <= 20 ? 'low' : pct <= 50 ? 'mid' : ''}"><i style="width:${pct}%"></i></div>
    <small>${m.hp}/${st.hp} HP${mark('hp')} · ${['atk', 'def', 'spatk', 'spdef', 'spd'].map(k => `${STAT_SHORT[k]} ${st[k]}${mark(k)}`).join(' · ')}${m.ot && m.ot !== game.save.name ? ' · fra ' + esc(m.ot) : ''}</small>
    ${ab ? `<small title="${esc(ab.description)}">Evne: ${esc(ab.name)}${m.hiddenAbility ? ' (skjult)' : ''} – ${esc(ab.description)}</small>` : ''}
    <small>${m.moves.map(id => `${esc(MOVES[id].name)} <span class="muted">${m.pp?.[id] ?? MOVES[id].pp}/${MOVES[id].pp}</span>`).join(' · ')}</small></div>${extra}</div>`;
}
// Tegner monstre i små lerreter (data-sp = art, data-shiny = shiny-sprite). Tegner på nytt når bildet er lastet.
function paintMonCanvases(root) {
  root.querySelectorAll('canvas[data-sp]').forEach(c => {
    const id = Number(c.dataset.sp), ctx = c.getContext('2d'), w = c.width;
    const src = c.dataset.shiny ? shinySrc(id, false) : SPECIES[id]?.sprite;
    const draw = () => { ctx.clearRect(0, 0, w, c.height); ctx.imageSmoothingEnabled = false; if (c.dataset.shiny && img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, w, c.height); else drawMon(ctx, id, w / 2, c.height / 2 - 2, w * 0.34); };
    const img = src ? (drawMon.cache[src] ||= Object.assign(new Image(), { src })) : null;
    draw();
    if (img && !(img.complete && img.naturalWidth)) img.addEventListener('load', draw, { once: true });
  });
}

function partyPanel() {
  for (const m of game.save.party) markEvolution(m, 'check', evoContext());   // V8 B1: vanlige level-regler som allerede er oppfylt
  return UI.panel('Laget ditt', (body, close) => {
    const render = () => {
      const p = game.save.party;
      body.innerHTML = p.map((m, i) => monCard(m, `<div class="mon-actions">
        ${i > 0 ? `<button data-up="${i}" title="Sett først">↑ Først</button>` : '<small class="muted">Leder</small>'}
        <button data-moves="${i}">Angrep</button>
        <button data-held="${i}">Gjenstand</button>
        <button data-follow="${i}" ${followerMon() === m ? 'disabled' : ''}>${followerMon() === m ? 'Følger deg' : 'Følg meg'}</button>
        <button data-nick="${i}">Kallenavn</button>
        ${m.pendingEvolution ? `<button class="big" data-evo="${i}">✨ Utvikle</button>` : ''}</div>
        ${evoHint(m) ? `<small class="muted evo-hint">${esc(evoHint(m))}</small>` : ''}`)).join('');
      paintMonCanvases(body);
      body.querySelectorAll('[data-moves]').forEach(b => b.onclick = async () => { await movesPanel(p[+b.dataset.moves]); render(); });
      body.querySelectorAll('[data-evo]').forEach(b => b.onclick = async () => { close(); await offerEvolution(p[+b.dataset.evo], t => UI.say(t)); });
      body.querySelectorAll('[data-held]').forEach(b => b.onclick = async () => { await equipHeldPanel(p[+b.dataset.held]); render(); });
      body.querySelectorAll('[data-follow]').forEach(b => b.onclick = () => { game.save.followerUid = p[+b.dataset.follow].uid; followerReset(); game.autosave(); render(); });
      body.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const [m] = p.splice(+b.dataset.up, 1); p.unshift(m); game.autosave(); render(); });
      body.querySelectorAll('[data-nick]').forEach(b => b.onclick = () => {
        const m = p[+b.dataset.nick], n = prompt('Kallenavn (tomt = artsnavn)', m.nick || '');
        if (n === null) return;
        if (n.trim()) m.nick = n.trim().slice(0, 14); else delete m.nick;
        game.autosave(); render();
      });
    };
    render();
  });
}
// Angrepsoppsett utenfor kamp: bytt mellom lærte angrep (RULES.equipKnown) og lær feltmanualer (RULES.teachField).
function movesPanel(mon) {
  return UI.panel(`Angrep – ${monName(mon)}`, body => {
    const sp = () => SPECIES[mon.species];
    const render = (msg = '') => {
      const known = RULES.knownMoves(mon, sp(), MOVES, FIELD, fieldProgress()).filter(id => !mon.moves.includes(id));
      const manuals = Object.entries(FIELD).filter(([, f]) => game.save.manuals.includes(f.manualId) && game.save.medals.includes(f.badge) && f.compatibleSpecies.includes(mon.species) && !mon.moves.includes(f.moveId));
      body.innerHTML = (msg ? `<p class="card">${esc(msg)}</p>` : '') + '<h3>Aktive angrep</h3>' +
        mon.moves.map((id, i) => `<div class="item"><div>${moveLabel(id, mon)}</div><div>${i + 1}</div></div>`).join('') +
        '<h3>Feltmanualer</h3>' + (manuals.length ? manuals.map(([k, f]) => `<div class="item"><div><b>${esc(f.name)}</b> ${typeBadges([f.type])}<br><small class="muted">${esc(f.description)}</small></div><button data-teach="${k}">Lær</button></div>`).join('')
          : '<p class="muted">Ingen manualer som passer denne arten.</p>') +
        '<h3>Andre lærte angrep</h3>' + (known.length ? known.map(id => `<div class="item"><div>${moveLabel(id)}</div><button data-equip="${id}">${mon.moves.length < 4 ? 'Legg til' : 'Bytt inn'}</button></div>`).join('')
          : '<p class="muted">Ingen andre angrep er lært ennå.</p>');
      const slot = text => UI.choose(text, mon.moves.map(id => ({ html: moveLabel(id, mon) })), { columns: 1 });
      body.querySelectorAll('[data-teach]').forEach(b => b.onclick = async () => {
        const i = mon.moves.length < 4 ? mon.moves.length : await slot(`Hvilket angrep skal ${FIELD[b.dataset.teach].name} erstatte?`); if (i < 0) return;
        try { const r = RULES.teachField(mon, sp(), b.dataset.teach, FIELD, fieldProgress(), i); ensurePP(mon); syncWorldState(); game.autosave(); render(`${monName(mon)} lærte ${MOVES[r.newId].name}.`); }
        catch (e) { render(e.message); }
      });
      body.querySelectorAll('[data-equip]').forEach(b => b.onclick = async () => {
        if (mon.moves.length < 4) {
          try { const r = RULES.equipKnown(mon, sp(), MOVES, FIELD, fieldProgress(), mon.moves.length, b.dataset.equip); ensurePP(mon); syncWorldState(); game.autosave(); return render(`${monName(mon)} bruker nå ${MOVES[r.newId].name}.`); }
          catch (e) { return render(e.message); }
        }
        const i = await slot(`Hvilket angrep skal ${MOVES[b.dataset.equip].name} erstatte?`); if (i < 0) return;
        try { RULES.equipKnown(mon, sp(), MOVES, FIELD, fieldProgress(), i, b.dataset.equip); ensurePP(mon); syncWorldState(); game.autosave(); render(`${monName(mon)} bruker nå ${MOVES[b.dataset.equip].name}.`); }
        catch (e) { render(e.message); }
      });
    };
    render();
  });
}
function boxPanel() {
  return UI.panel('Lagringsboks', body => {
    const render = () => {
      const s = game.save;
      body.innerHTML = '<h3>Laget</h3>' + s.party.map((m, i) => monCard(m, `<div class="mon-actions">${s.party.length > 1 ? `<button data-put="${i}">Til boksen</button>` : ''}</div>`)).join('') +
        '<h3>Boksen</h3>' + (s.box.length ? s.box.map((m, i) => monCard(m, `<div class="mon-actions"><button data-take="${i}" ${s.party.length >= 6 ? 'disabled' : ''}>Til laget</button></div>`)).join('') : '<p class="muted">Boksen er tom.</p>');
      paintMonCanvases(body);
      body.querySelectorAll('[data-put]').forEach(b => b.onclick = () => { const [m] = s.party.splice(+b.dataset.put, 1); s.box.push(m); game.autosave(); render(); });
      body.querySelectorAll('[data-take]').forEach(b => b.onclick = () => { const [m] = s.box.splice(+b.dataset.take, 1); s.party.push(m); game.autosave(); render(); });
    };
    render();
  });
}
function bagPanel() {
  return UI.panel('Sekk', (body, close) => {
    const render = () => {
      const s = game.save;
      const groups = [['Fangst', ['ball']], ['Helbredelse', ['heal', 'cure', 'revive', 'pp']], ['Mat', ['food']], ['Spesielt', ['levelup', 'fossil', 'evolution']], ['Feltmanualer', ['manual']], ['Nøkkelgjenstander', ['key', 'quest']]];
      body.innerHTML = `<p><b>${s.money} kr</b></p>` + groups.map(([title, kinds]) => {
        const list = Object.entries(ITEMS).filter(([k, it]) => s.bag[k] > 0 && kinds.includes(it.kind));
        if (!list.length) return '';
        return `<h3>${title}</h3>` + list.map(([k, it]) => `<div class="item"><div><b>${esc(it.name)}</b> × ${s.bag[k]}<br><small class="muted">${esc(it.info)}</small></div>
          ${['heal', 'cure', 'revive', 'levelup', 'pp', 'manual', 'evolution', 'food'].includes(it.kind) || it.use ? `<button data-use="${k}">Bruk</button>` : ''}</div>`).join('');
      }).join('') + (Object.keys(s.held).length ? '<h3>Holdegjenstander</h3>' + Object.entries(s.held).map(([k, n]) => `<div class="item"><div class="shop-name">${heldIcon(k, 28)}<div><b>${esc(heldName(k))}</b> × ${n}<br><small class="muted">${esc(HELD[k].description)}</small></div></div></div>`).join('')
        + '<p class="muted small">Gi en holdegjenstand til et monster under Lag → Gjenstand.</p>' : '') || '<p class="muted">Sekken er tom.</p>';
      body.querySelectorAll('[data-use]').forEach(b => b.onclick = async () => {
        const k = b.dataset.use;
        if (ITEMS[k].use || ITEMS[k].kind === 'evolution') { close(); setTimeout(() => withBusy(() => useItemOutside(k)), 250); return; }   // fiske/sykle og utvikling skjer ute i verden
        await useItemOutside(k); render();
      });
    };
    render();
  });
}
async function pickTarget(text, filter) {
  const list = game.save.party.filter(filter);
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  const uid = await UI.panel(text, (body, close) => {
    body.innerHTML = list.map(m => monCard(m, `<div class="mon-actions"><button class="big" data-pick="${m.uid}">Velg</button></div>`)).join('');
    paintMonCanvases(body);
    body.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => close(b.dataset.pick));
  });
  return list.find(m => m.uid === uid) || null;
}
async function useItemOutside(key) {
  const it = ITEMS[key], s = game.save;
  if (it.use === 'fish') { if (game.busy) return; return withBusy(() => fish(true)); }
  if (it.use === 'bike') return toggleBike();
  if (it.kind === 'food') return feedMon(key);
  const say = t => { toast(t); return Promise.resolve(); };
  let m;
  if (it.kind === 'heal') { m = await pickTarget('Hvem?', x => x.hp > 0 && x.hp < maxHp(x)); if (!m) return toast('Ingen trenger det.'); m.hp = Math.min(maxHp(m), m.hp + it.hp); }
  else if (it.kind === 'cure') { m = await pickTarget('Hvem?', x => x.status); if (!m) return toast('Ingen har statuseffekter.'); m.statusTurns = 0; m.status = null; }
  else if (it.kind === 'pp') { m = await pickTarget('Hvem?', x => x.moves.some(id => (x.pp?.[id] ?? 0) < MOVES[id].pp)); if (!m) return toast('Alle har full PP.'); restorePP(m); }
  else if (it.kind === 'manual') {
    const f = FIELD[it.field];
    m = await pickTarget(`Hvem skal lære ${f.name}?`, x => f.compatibleSpecies.includes(x.species) && !x.moves.includes(f.moveId));
    if (!m) return toast(`Ingen på laget kan lære ${f.name} (eller de kan det allerede).`);
    await movesPanel(m); return;
  }
  else if (it.kind === 'revive') { m = await pickTarget('Hvem?', x => x.hp <= 0); if (!m) return toast('Ingen har besvimt.'); m.hp = Math.max(1, Math.floor(maxHp(m) * it.ratio)); if (it.pp) restorePP(m); }
  else if (it.kind === 'evolution') {
    m = await pickTarget(`Hvem skal få ${it.name}?`, x => evaluateEvolution(x, 'item', evoContext({ itemId: key })));
    if (!m) return toast('Ingen på laget kan bruke den nå.');
    markEvolution(m, 'item', evoContext({ itemId: key }));
    return offerEvolution(m, say);
  }
  else if (it.kind === 'levelup') { m = await pickTarget('Hvem skal ta kontinuasjonseksamen?', x => x.level < 100); if (!m) return; await gainXp(m, xpForLevel(m.level + 1) - m.xp, say); await checkEvolution(m, say); }
  else return;
  s.bag[key]--; toast(`${monName(m)}: ${m.hp}/${maxHp(m)} HP`); game.autosave();
}
function dexPanel() {
  const s = game.save;
  return UI.panel(`Siving-dex – sett ${s.dex.seen.length}, fanget ${s.dex.caught.length}/${Object.keys(SPECIES).length}`, body => {
    body.innerHTML = TYPE_ORDER.map(type => {
      const list = Object.entries(SPECIES).filter(([, sp]) => sp.types.includes(type));
      const caught = list.filter(([id]) => s.dex.caught.includes(+id)).length;
      return `<h3>${typeBadges([type])} ${caught}/${list.length} </h3><div class="dex">` +
        list.map(([id, sp]) => {
          const seen = s.dex.seen.includes(+id), got = s.dex.caught.includes(+id);
          return `<button class="dex-entry ${got ? 'caught' : seen ? 'seen' : ''}" ${seen ? `data-dex="${id}"` : 'disabled'}>${seen ? `<canvas width="64" height="64" data-sp="${id}"></canvas>` : '<div class="unknown">?</div>'}<small>#${id} ${seen ? esc(sp.name) : '???'}${sp.legendary && seen ? ' ★' : ''}</small></button>`;
        }).join('') + '</div>';
    }).join('');
    paintMonCanvases(body);
    body.querySelectorAll('[data-dex]').forEach(b => b.onclick = () => dexEntryPanel(+b.dataset.dex));
  });
}
function fmtTime(ms) { const h = Math.floor(ms / 3600000), mi = Math.floor(ms / 60000) % 60; return `${h} t ${mi} min`; }
function profilePanel() {
  const s = game.save;
  return UI.panel('Studentbevis', body => {
    const legends = LEGENDARIES.filter(id => s.dex.caught.includes(id)).length;
    body.innerHTML = `<div class="card"><b>${esc(s.name)}</b> – ${esc(rankTitle(s))}<br>
      ${String(s.studiepoeng).replace('.', ',')} studiepoeng · studentnivå ${studentLevel(s.xp)} (${s.xp} XP) · ${s.money} kr<br>
      ${s.dex.seen.length} sett · ${s.dex.caught.length} fanget · ${legends} legendariske · spilletid ${fmtTime(s.playtime)}
      ${s.sluppenGrade ? `<br>Sluppen: karakter <b>${s.sluppenGrade}</b>` : ''}</div>
      <h3>Linjemedaljer (${s.medals.length}/8)</h3>` +
      (s.medals.length ? '<ul>' + s.medals.map(g => `<li>${esc(TRAINERS[g].medal)} <small class="muted">${esc(TRAINERS[g].place)}</small></li>`).join('') + '</ul>' : '<p class="muted">Ingen ennå. Første prøve er Hav-prøven i Mannhullet.</p>') +
      '<h3>Feltangrep</h3>' + Object.entries(FIELD_MOVES).map(([id, f]) => {
        const has = s.medals.includes(f.medal), user = fieldUser(id), r = fieldCheck(id);
        const why = user ? 'Klar – ' + esc(monName(user)) : !has ? 'Krever ' + esc(TRAINERS[f.medal].medal)
          : r.reason === 'species' ? `Ingen i laget kan lære den (${f.types.map(t => TYPES[t].name).join('/')})` : 'Lær den til et monster (Lag → Angrep)';
        return `<div class="item"><div><b>${esc(f.name)}</b> ${typeBadges(f.types)}<br><small class="muted">${esc(f.info)} ${why}</small></div></div>`;
      }).join('') +
      '<h3>CV</h3>' + (s.cv.length ? '<ul>' + s.cv.map(c => `<li>${esc(c)}</li>`).join('') + '</ul>' : '<p class="muted">Tom. Internships, verv og prøver havner her.</p>') +
      (s.hallOfFame.length ? '<h3>Hall of Fame</h3>' + s.hallOfFame.map(h => `<p><small>${new Date(h.date).toLocaleDateString('no')} – ${esc(h.title)}</small><br>${h.team.map(t => esc(t)).join(', ')}</p>`).join('') : '');
  });
}
// ---------- Fiskestang og sykkel ----------
const WATER = new Set(['~', '*', 'w']);
// Fisk i vannet du står vendt mot. Du møter de samme monstrene som i vannet der (sonen), ellers de fra havna.
async function fish(fromBag) {
  const s = game.save, m = curMap(), [dx, dy] = DIRV[s.dir], x = s.x + dx, y = s.y + dy;
  if (!WATER.has(tileAt(m, x, y))) { if (fromBag) await UI.say('Du må stå vendt mot vann for å fiske.'); return false; }
  const z = m.id === OW ? m.zones.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h && ENCOUNTERS[q.table]) : null;
  const table0 = z ? z.table : 'havna', V9F = typeof V9SYS !== 'undefined' ? V9SYS : null;
  const table = V9F ? V9F.fishTable(table0) : table0;
  await UI.say('Du kaster ut snøret …');
  if (Math.random() < (V9F ? V9F.fishMiss(0.3) : 0.3)) { await UI.say('Ingenting napper. Prøv igjen!'); return true; }
  if (!encounterRows(table).length) { await UI.say('Ingenting napper her akkurat nå.'); return true; }
  await UI.say('Noe napper! Du sveiver inn …');
  s.stats.fished = (s.stats.fished || 0) + 1;
  await wildEncounter(table);
  return true;
}
function toggleBike() {
  const s = game.save;
  if (!s.bag.sykkel) return;
  if (!s.cycling && curMap().id !== OW) return toast('Du kan ikke sykle innendørs.');
  if (!s.cycling && WATER.has(tileAt(curMap(), s.x, s.y))) return toast('Ikke på vannet!');
  s.cycling = !s.cycling; toast(s.cycling ? 'Du setter deg på sykkelen. 🚲' : 'Du går av sykkelen.'); Sound.sfx('menu');
}
const BIKE_MS = 70;

// Fremmede gir hint om hvor du bør gå videre (stemmer med historien: sørover over sundet, så sør og vest)
function veiHint() {
  const s = game.save, f = s.flags, n = s.medals.length;
  if (!f.starter_chosen) return 'Har du hentet deg et Siving-Mon i Professor Mørchs hus ennå?';
  if (n === 0) return f.mh_quest_done ? 'Havbassenget har åpnet igjen. Hav-prøven er der inne – den første prøven for nye studenter.' : 'Assistenten ved Havbassenget leter etter et modellskip. Folk på havna vet visst noe.';
  return ['', 'Folk sier at kjemistudentene i HC er de neste du bør utfordre. HC ligger rett sør, over sundet – det krever Fremdrift.',
    'Har du vært sør for HC? Bak avleiringene ligger Smørekoppen, der maskinstudentene holder til.',
    'Enda lenger sør ligger Omega. Steinblokkene på veien flyttes med Moment.',
    'Vest for Omega går stien opp mot Berg, gruvebyen i fjellsiden.',
    'Lenger vest, forbi Berg, ligger Aarhønen. Broen dit er visst ødelagt.',
    'Nord for Aarhønen ligger Nabla. Der er det noe merkelig som foregår, sier de.',
    'Vest for Nabla ligger Abakus, bak sveveplattformene.',
    'Har du hørt om Dragvoll? Veien fra Moholt går sørover dit, men den er stengt med en digital bom.'][Math.min(n, 8)];
}

// ---------- Kart over hele Trondheim (også bussen) ----------
// Hele oververdenen tegnes i små ruter. Områder du ikke har vært i ennå er grået ut, og områder som er låst til du har
// bestått flere prøver har en lås. Bussholdeplasser (RAPIDO) du har besøkt kan trykkes på for å reise dit med bussen.
const MAP_COLORS = { T: '#2e5b36', ':': '#cdbf94', '.': '#d6c79a', q: '#b9bfc8', g: '#79b25c', ';': '#4a7c2e', ',': '#5b8f3a', '~': '#3a7dc0', w: '#1e3a8a', '*': '#6aa9e4',
  B: '#a14b3a', '=': '#8a5a2b', s: '#ecdcaa', '#': '#5b5b5b', h: '#93c26a', '|': '#6b5b4b', S: '#d4a017', v: '#141414', p: '#a78bfa', x: '#8f8f8f', m: '#a3a3a3', X: '#0e7490', _: '#e9d18b' };
function worldMapImage() {
  if (game.mapImage) return game.mapImage;
  const m = getMap(OW), c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
  const g = c.getContext('2d');
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const t = m.tiles[y][x]; g.fillStyle = MAP_COLORS[t] || (TILES[t] && TILES[t].walk ? '#b8a878' : '#6b6b5b'); g.fillRect(x, y, 1, 1); }
  return (game.mapImage = c);
}
function mapPanel(busMode) {
  const s = game.save, m = getMap(OW), S = 4, canBus = !!s.flags.bus;
  const nameOf = r => (typeof REGION_NAMES !== 'undefined' && REGION_NAMES[r]) || BUS_STOPS[r]?.name || r;
  // Bussen omgår aldri regionlåsene (gamle lagringer kan ha besøkt et område før låsene fantes)
  const stopOk = r => canBus && s.visited.includes(r) && !(typeof REGION_LOCK !== 'undefined' && REGION_LOCK[r] && s.medals.length < REGION_LOCK[r][0]) && (!BUS_STOPS[r].cond || BUS_STOPS[r].cond(s));
  // Hvor står spilleren? Inne i et bygg: ved RAPIDO-en/inngangen til området bygget hører til.
  const here = s.map === OW ? [s.x, s.y] : (() => { const r = getMap(s.map).region, a = m.anchors['rapido_' + r] || m.anchors[r]; return a ? [a.x, a.y] : null; })();
  return UI.panel(busMode ? 'Buss' : 'Kart', (body, close) => {
    body.innerHTML = `<p class="muted small">${canBus ? 'Trykk på en bussholdeplass 🚌 du har besøkt for å reise dit.' : 'Bussen låses opp i starten av spillet.'} Grå områder har du ikke vært i ennå. 🔒 = åpner seg etter flere prøver.</p>
      <div class="worldmap"><canvas width="${m.w * S}" height="${m.h * S}"></canvas></div><div class="row wrap stops"></div>`;
    const cv = body.querySelector('canvas'), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(worldMapImage(), 0, 0, m.w * S, m.h * S);
    const towns = OW_REGIONS.filter(r => !r[0].startsWith('rute_'));
    // Tåke over områder du ikke har sett
    for (const [r, x, y, w, h] of OW_REGIONS) {
      if (s.visited.includes(r)) continue;
      g.fillStyle = r.startsWith('rute_') ? 'rgba(28,30,36,0.6)' : 'rgba(28,30,36,0.84)'; g.fillRect(x * S, y * S, w * S, h * S);
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [r, x, y, w, h] of towns) {
      const seen = s.visited.includes(r), lock = typeof REGION_LOCK !== 'undefined' && REGION_LOCK[r] && s.medals.length < REGION_LOCK[r][0];
      const cx = (x + w / 2) * S, cy = (y + h / 2) * S;
      g.font = 'bold 13px system-ui'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.75)';
      const label = seen ? nameOf(r) : '???';
      g.strokeText(label, cx, cy - 10); g.fillStyle = seen ? '#fff' : '#9ca3af'; g.fillText(label, cx, cy - 10);
      if (lock) { g.font = '18px system-ui'; g.fillText('🔒', cx, cy + 10); g.font = 'bold 10px system-ui'; g.strokeText(`${REGION_LOCK[r][0]} prøver`, cx, cy + 26); g.fillStyle = '#fde68a'; g.fillText(`${REGION_LOCK[r][0]} prøver`, cx, cy + 26); }
    }
    // Bussholdeplasser
    const stops = Object.entries(BUS_STOPS).filter(([, b]) => b.map === OW && m.anchors[b.at]);
    for (const [r, b] of stops) {
      const a = m.anchors[b.at], ok = stopOk(r);
      g.fillStyle = ok ? '#f5c518' : 'rgba(120,120,120,0.8)'; g.beginPath(); g.arc(a.x * S, a.y * S, 7, 0, 7); g.fill();
      g.strokeStyle = '#111'; g.lineWidth = 2; g.stroke(); g.font = '9px system-ui'; g.fillStyle = '#111'; g.fillText('🚌', a.x * S, a.y * S + 1);
    }
    // Her er du
    if (here) { g.fillStyle = '#ef4444'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(here[0] * S, here[1] * S, 6, 0, 7); g.fill(); g.stroke(); }
    // Rull kartet slik at du ser deg selv
    const wrap = body.querySelector('.worldmap');
    if (here) requestAnimationFrame(() => { const k = cv.clientWidth / cv.width; wrap.scrollLeft = here[0] * S * k - wrap.clientWidth / 2; wrap.scrollTop = here[1] * S * k - wrap.clientHeight / 2; });
    const travel = async r => {
      const st = BUS_STOPS[r], a = getMap(st.map).anchors[st.at];
      close(); await warpTo(st.map, a.x, a.y, 'down');
    };
    cv.onclick = e => {
      const k = cv.width / cv.getBoundingClientRect().width, tx = (e.offsetX * k) / S, ty = (e.offsetY * k) / S;
      let best = null, bd = 6;
      for (const [r, b] of stops) { const a = m.anchors[b.at], d = Math.hypot(a.x - tx, a.y - ty); if (d < bd) { bd = d; best = r; } }
      if (!best) { const t = towns.find(([, x, y, w, h]) => tx >= x && tx < x + w && ty >= y && ty < y + h); if (t && BUS_STOPS[t[0]]) best = t[0]; }
      if (!best) return;
      if (stopOk(best)) travel(best); else toast(!canBus ? 'Bussen er ikke låst opp ennå.' : s.visited.includes(best) ? 'Bussen går ikke dit ennå.' : `Du har ikke vært i ${s.visited.includes(best) ? nameOf(best) : 'dette området'} ennå.`);
    };
    // Knapper for holdeplassene (også for Sluppen, som ikke ligger på kartet)
    const list = body.querySelector('.stops');
    list.innerHTML = Object.entries(BUS_STOPS).filter(([r]) => stopOk(r)).map(([r, b]) => `<button data-stop="${r}">🚌 ${esc(b.name)}</button>`).join('') || '<span class="muted small">Ingen holdeplasser ennå.</span>';
    list.querySelectorAll('[data-stop]').forEach(b => b.onclick = () => travel(b.dataset.stop));
  }, { size: 'wide' });
}
const busPanel = () => mapPanel(true);

boot();
