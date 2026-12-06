// Siving-Mon – flerspiller: lobby (hvem er pålogget), direkte kamper, bytte, leaderboard, profiler, turneringer og kamp mot lagrede lag.
// Serveren (sivingmon.php) holder kontoer, lagringer, hvem som er pålogget og videreformidler valg i direkte kamper.
// Selve kampen simuleres likt hos begge spillerne (lockstep med felles frø), se runBattle i battle.js.

const PING_MS = 10000, POLL_MS = 1200, CLAIM_AFTER = 90;

// Deterministisk tilfeldighet for direkte kamper (mulberry32). Samme frø gir samme tallrekke hos begge.
function seededRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Et lag fra serveren gjøres om til monstre. Stats regnes alltid ut lokalt fra art, level og uid.
// Rettferdig modus: alle på level 50, så det er lagbyggingen som avgjør.
// V8 A3: kampreglenes fingeravtrykk. Begge spillerne må ha samme typer, angrep, arter, evner, holdegjenstander og
// kamp-hooks (funksjonskilden tas med), ellers avviser serveren duellen før noen har valgt noe.
const DUEL_PROTO = 3;   // 3: V11-statusregler (søvn, frost/søvn i to handlinger)
let duelHashCache = null;
function duelVersion() {
  if (!duelHashCache) {
    const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
    const st = v => (typeof v === 'function' ? 'fn:' + v.toString() : Array.isArray(v) ? '[' + v.map(st).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => k + ':' + st(v[k])).join(',') + '}' : JSON.stringify(v));
    const spec = Object.values(SPECIES).map(sp => [sp.id, sp.types, sp.base || sp.stats, sp.baseSpecial, sp.ability, sp.learn]);
    // Hele RULES (alle funksjonene, også statusreglene), STATUS og angrepene med læringslister
    const parts = [RULES_VERSION, TYPES, typeof TYPE_CHART !== 'undefined' ? TYPE_CHART : null, MOVES, spec, typeof ABILITIES !== 'undefined' ? ABILITIES : null,
      typeof HELD !== 'undefined' ? HELD : null, RULES, STATUS];
    const text = parts.map(st).join('|');
    duelHashCache = fnv(text) + fnv(text.split('').reverse().join(''));
  }
  return { rules: duelHashCache, proto: DUEL_PROTO };
}
function teamFromServer(team, fair) {
  return (team || []).map(m => {
    const mon = migrateMon({ ...m, hp: 1, pp: {}, status: null, xp: 0 }, m.rules ?? RULES_VERSION);
    if (!mon) return null;
    if (fair) mon.level = 50;
    mon.heldItem = HELD[m.heldItem] ? m.heldItem : null;
    mon.shiny = !!m.shiny; mon.hiddenAbility = !!m.hiddenAbility;
    mon.friendship = Number.isFinite(m.friendship) ? m.friendship : FRIENDSHIP.start;
    healMon(mon);
    return mon;
  }).filter(Boolean);
}

const Net = {
  timer: null, state: null, inDuel: false, prompted: new Set(),

  start() {
    this.stop();
    if (!Api.token) return;
    this.ping();
    this.timer = setInterval(() => this.ping(), PING_MS);
  },
  stop() { clearInterval(this.timer); this.timer = null; this.state = null; this.badge(); },

  async ping() {
    if (!Api.token || !game.save) return;
    const battle = !document.getElementById('battle').hidden;
    try {
      this.state = await Api.call('ping', Object.assign({ status: this.inDuel ? 'duel' : battle ? 'battle' : 'idle', skin: game.save.skinId || 'standard', place: placeName() }, typeof v15HubPos === 'function' ? v15HubPos() : {}));
    } catch (e) { if (e.status === 401) this.stop(); return; }
    this.badge();
    // Ny utfordring: spør med en gang hvis spilleren står fritt, ellers et varsel (kan godtas fra lobbyen).
    for (const c of this.state.challenges) {
      if (this.prompted.has(c.id)) continue;
      this.prompted.add(c.id);
      Sound.sfx('alert');
      if (!game.busy && !UI.active) answerChallenge(c);
      else toast(`⚔️ ${c.from_name} utfordrer deg! Åpne Flerspiller for å svare.`, 'accent');
    }
  },
  chatRead() { return +(localStorage.getItem('sivingmon-chat-read') || 0); },
  markChatRead(id) { if (id > this.chatRead()) localStorage.setItem('sivingmon-chat-read', String(id)); this.badge(); },
  badge() {
    const c = this.state?.challenges.length || 0, t = this.state?.tradesForMe || 0;
    const m = this.state && this.state.chatLast > this.chatRead() ? 1 : 0;
    const n = { '': c + t + m, c, t, m: m ? '•' : 0 };
    document.querySelectorAll('[data-net-badge]').forEach(b => { const v = n[b.dataset.netBadge] ?? 0; b.textContent = v || ''; b.hidden = !v; });
    const on = document.querySelector('[data-online-count]');
    if (on) on.textContent = this.state ? String(this.state.online.length) : '';
  },
};
function placeName() {
  try { const r = game.curRegion(); return (BUS_STOPS[r]?.name || curMap().name || '').slice(0, 30); } catch (e) { return ''; }
}

// ---------- Direkte kamp ----------
async function answerChallenge(c) {
  await withBusy(async () => {
    const i = await UI.choose(`⚔️ ${c.from_name} utfordrer deg til kamp! (${c.fair ? 'rettferdig: alle på level 50' : 'ekte level'})`, ['Godta', 'Avslå'], { columns: 2 });
    try {
      if (i !== 0) { await Api.call('duel_respond', { id: c.id, accept: '' }); return; }
      await saveNow(true);
      await Api.call('duel_respond', { id: c.id, accept: 1, ...duelVersion() });
      await playDuel(c.id);
    } catch (e) { await UI.say(e.message); }
  });
}
async function challengePlayer(user) {
  const mode = await UI.choose(`Utfordre ${user}. Hvilke regler?`, [
    { html: 'Rettferdig <small>alle på level 50</small>' }, { html: 'Ekte level <small>lagene slik de er</small>' }], { columns: 1 });
  if (mode < 0) return;
  await saveNow(true);
  let id;
  try { ({ id } = await Api.call('duel_challenge', { user, fair: mode === 0 ? 1 : '', ...duelVersion() })); } catch (e) { return UI.say(e.message); }
  // Vent på svar (maks 90 s)
  const box = UI.status(`Venter på at ${user} svarer...`, [['Avbryt', 'cancel']]);
  const t0 = Date.now();
  let cancelled = false;
  box.on('cancel', () => { cancelled = true; });
  try {
    while (!cancelled && Date.now() - t0 < 92000) {
      await sleep(POLL_MS);
      let st;
      try { st = await Api.call('duel_state', { id }); } catch (e) { continue; }
      if (st.status === 'active') { box.close(); return playDuel(id); }
      if (st.status === 'declined') { box.close(); return UI.say(`${user} takket nei denne gangen.`); }
      if (st.status !== 'pending') break;
    }
  } finally { box.close(); }
  await Api.call('duel_cancel', { id }).catch(() => {});
  if (!cancelled) await UI.say(`${user} svarte ikke.`);
}
async function playDuel(id) {
  const st = await Api.call('duel_state', { id });
  const me = st.me, foe = me === 1 ? st.p2 : st.p1;
  const party = teamFromServer(me === 1 ? st.team1 : st.team2, st.fair);
  const enemy = teamFromServer(me === 1 ? st.team2 : st.team1, st.fair);
  if (!party.length || !enemy.length) return UI.say('Et av lagene kunne ikke lastes.');
  let step = 0;
  // Sender mitt valg for dette steget og venter til begge har valgt.
  const exchange = async act => {
    for (let tries = 0; ; tries++) {
      try { await Api.call('duel_move', { id, step, act: JSON.stringify(act) }); break; }
      catch (e) {
        if (e.status === 409 && /allerede/.test(e.message)) break;           // sendt før et nettbrudd
        if (e.offline && tries < 20) { await sleep(1500); continue; }
        const s = await Api.call('duel_state', { id }).catch(() => null);   // f.eks. motstanderen ga opp
        if (s && s.status !== 'active') throw Object.assign(new Error('Kampen ble avsluttet.'), { ended: s });
        throw e;
      }
    }
    if (act.t === 'forfeit') { const w = { t: 'wait', i: 0 }; return me === 1 ? { a1: act, a2: w } : { a1: w, a2: act }; }
    const box = UI.status(`Venter på ${foe}...`, [['Gi opp', 'forfeit']]);
    let forfeit = false;
    box.on('forfeit', async () => { forfeit = true; });
    try {
      while (true) {
        let s;
        try { s = await Api.call('duel_state', { id, from: step }); } catch (e) { if (e.offline) { await sleep(2000); continue; } throw e; }
        const hit = s.steps.find(x => x.step === step);
        if (hit) { step++; return hit; }
        if (s.status !== 'active') throw Object.assign(new Error('Kampen ble avsluttet.'), { ended: s });
        if (forfeit) { await Api.call('duel_forfeit', { id }).catch(() => {}); throw Object.assign(new Error('Du ga opp.'), { forfeit: true }); }
        if (s.oppIdle >= CLAIM_AFTER && !box.has('claim')) {
          box.set(`${foe} har ikke svart på ${s.oppIdle} sekunder.`);
          box.add('Krev seier', 'claim');
          box.on('claim', async () => { try { await Api.call('duel_claim', { id }); } catch (e) { toast(e.message); } });
        }
        await sleep(POLL_MS);
      }
    } finally { box.close(); }
  };
  Net.inDuel = true;
  let result;
  try {
    // Rettferdig modus er rangert: alle på level 50 og ingen vennskapsbonus. Ekte level bruker vennskapet slik det er.
    result = await runBattle({ team: enemy, party, pvp: foe, trainerName: foe, introText: true, bg: 'league', ranked: !!st.fair, live: { me, rng: seededRng(st.seed), exchange } });
  } catch (e) {
    const s = e.ended;
    result = e.forfeit ? 'lose' : s && s.winner ? (s.winner === me ? 'win' : 'lose') : null;
    await UI.say(e.forfeit ? 'Du ga opp kampen.' : s?.status === 'done' ? (result === 'win' ? `${foe} er borte. Seieren er din!` : 'Kampen er avgjort.') : e.message);
  } finally { Net.inDuel = false; }
  if (result) {
    try {
      const r = await Api.call('duel_result', { id, result });
      if (r.status === 'disputed') await UI.say('Klientene var uenige om resultatet, så kampen teller ikke. (Ulike versjoner av spillet?)');
    } catch (e) { /* allerede avgjort */ }
  }
  await Net.ping();
  const rt = Net.state?.rating;
  await UI.say(result === 'win' ? `Du vant over ${foe}! 🏆` : result === 'draw' ? 'Uavgjort!' : `${foe} vant denne gangen.`);
  if (rt) toast(`Elo ${rt.elo} · ${rt.wins} seire, ${rt.losses} tap`, 'accent');
  game.autosave();
}

// ---------- Kamp mot lagrede lag (motstanderen trenger ikke være pålogget) ----------
async function fightSavedTeam(user, onResult) {
  let team;
  try { ({ team } = await Api.call('team', { user })); } catch (e) { return UI.say(e.message); }
  const enemy = teamFromServer(team, false);
  if (!enemy.length) return UI.say('Laget kunne ikke lastes.');
  const backup = game.save.party.map(m => ({ hp: m.hp, status: m.status, pp: { ...m.pp }, held: m.heldItem }));
  const r = await runBattle({ team: enemy, pvp: user, trainerName: user });
  game.save.party.forEach((m, i) => { if (backup[i]) { m.hp = backup[i].hp; m.status = backup[i].status; m.pp = backup[i].pp; m.heldItem = backup[i].held; } }); // trening – ingen tap
  if (r === 'win') { game.save.stats.pvpWins++; await UI.say(`Du slo laget til ${user}! (+1 seier mot lagrede lag)`); } else await UI.say(`Laget til ${user} vant denne gangen.`);
  if (onResult) await onResult(r === 'win');
  game.autosave();
}

// ---------- Visning ----------
const skinCanvas = (id, w = 24) => `<canvas class="skin-ico" width="${w}" height="${Math.round(w * 4 / 3)}" data-skin="${esc(SKINS[id] ? id : 'standard')}"></canvas>`;
const monIco = (o, size = 40) => (o && SPECIES[o.species] ? `<canvas width="${size}" height="${size}" data-sp="${o.species}" ${o.shiny ? 'data-shiny="1"' : ''}></canvas>` : '');
const statusText = { idle: 'ledig', battle: 'i kamp', duel: 'i duell' };
function paintAll(root) { paintMonCanvases(root); paintSkins(root); }

// Flerspiller-senteret: faner for lobby, bytte, leaderboard, siste kamper og mer. Løkke: et valg lukker panelet, utføres, og senteret åpnes igjen.
async function multiplayerHub(tab = 'lobby') {
  if (!Api.token) return UI.say('Logg inn fra hovedmenyen for å spille med andre.');
  await saveNow(true);
  while (true) {
    const act = await UI.panel('Flerspiller', async (body, close) => {
      const tabs = [['lobby', 'Lobby'], ['chat', 'Chat'], ['players', 'Spillere'], ['trade', 'Bytte'], ['lb', 'Leaderboard'], ['duels', 'Siste kamper'], ['more', 'Mer']];
      body.innerHTML = '<div class="tabs big-tabs">' + tabs.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? 'sel' : ''}">${t}${k === 'chat' ? ' <span class="badge" data-net-badge="m" hidden></span>' : k === 'lobby' ? ' <span class="badge" data-net-badge="c" hidden></span>' : k === 'trade' ? ' <span class="badge" data-net-badge="t" hidden></span>' : ''}</button>`).join('') + '</div><div class="tab-body"><p class="muted">Laster...</p></div>';
      body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => close({ a: 'tab', tab: b.dataset.tab }));
      Net.badge();
      const tb = body.querySelector('.tab-body');
      try { await HUB_TABS[tab](tb, close); } catch (e) { tb.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
      paintAll(tb);
    }, { size: 'wide' });
    if (!act) return;
    if (act.a === 'tab') { tab = act.tab; continue; }
    try { await act.run(); } catch (e) { toast(e.message); }
  }
}

function fmtAgo(ts) {
  if (!ts) return 'aldri sett';
  const d = Math.max(0, Date.now() / 1000 - ts);
  return d < 90 ? 'akkurat nå' : d < 3600 ? `${Math.round(d / 60)} min siden` : d < 86400 ? `${Math.round(d / 3600)} t siden` : d < 86400 * 30 ? `${Math.round(d / 86400)} dager siden` : new Date(ts * 1000).toLocaleDateString('no');
}
const HUB_TABS = {
  async lobby(tb, close) {
    await Net.ping();
    const st = Net.state;
    if (!st) throw new Error('Fikk ikke kontakt med serveren.');
    const rt = st.rating;
    tb.innerHTML = `<div class="me-card">${skinCanvas(game.save.skinId, 36)}<div><b>${esc(game.username)}</b><br><small class="muted">Elo <b>${rt.elo}</b> · ${rt.wins} seire · ${rt.losses} tap${rt.draws ? ` · ${rt.draws} uavgjort` : ''}</small></div>
        <button data-act="wardrobe">Garderobe</button></div>` +
      (st.challenges.length ? '<h3>Utfordringer til deg</h3>' + st.challenges.map(c => `<div class="item glow"><div>⚔️ <b>${esc(c.from_name)}</b> vil kjempe <small class="muted">(${c.fair ? 'level 50' : 'ekte level'})</small></div>
        <div class="row"><button class="big" data-accept="${c.id}">Godta</button><button data-decline="${c.id}">Avslå</button></div></div>`).join('') : '') +
      (st.active ? `<div class="item glow"><div>Du har en direkte kamp som pågår.</div><button class="big" data-resume="${st.active}">Fortsett</button></div>` : '') +
      `<h3>Pålogget nå <span class="pill">${st.online.length}</span></h3>` +
      (st.online.length ? '<div class="players">' + st.online.map(p => `<div class="player">
          ${skinCanvas(p.skin, 30)}
          <div class="pl-info"><b>${esc(p.username)}</b> <span class="dot ${p.status}"></span><small class="muted">${esc(statusText[p.status] || '')}</small><br>
            <small class="muted">${esc(p.rank)} · høyeste lv ${p.topLevel} · Elo ${p.elo}${p.place ? ' · ' + esc(p.place) : ''}</small></div>
          ${monIco(p.lead, 36)}
          <div class="pl-actions"><button class="big" data-duel="${esc(p.username)}" ${p.hasTeam && p.status === 'idle' ? '' : 'disabled'}>Utfordre</button>
            <button data-offer="${esc(p.username)}">Bytt</button><button data-profile="${esc(p.username)}">Profil</button><button data-visit="${esc(p.username)}">Hybel</button></div></div>`).join('') + '</div>'
        : '<p class="muted">Ingen andre er pålogget akkurat nå. Del lenken med vennene dine, eller kjemp mot lagrede lag under «Mer».</p>') +
      '<p class="muted small">Direkte kamper: begge velger samtidig hver tur. Rettferdig modus setter alle til level 50. Seire og tap gir Elo-poeng.</p>';
    tb.querySelector('[data-act=wardrobe]').onclick = () => close({ run: wardrobePanel });
    tb.querySelectorAll('[data-accept]').forEach(b => b.onclick = () => close({ run: async () => { await Api.call('duel_respond', { id: +b.dataset.accept, accept: 1, ...duelVersion() }); await playDuel(+b.dataset.accept); } }));
    tb.querySelectorAll('[data-decline]').forEach(b => b.onclick = () => close({ run: () => Api.call('duel_respond', { id: +b.dataset.decline, accept: '' }) }));
    tb.querySelectorAll('[data-resume]').forEach(b => b.onclick = () => close({ run: () => UI.say('Kampen kan ikke gjenopptas etter at spillet er lukket. Den avsluttes automatisk, eller motstanderen kan kreve seier.') }));
    tb.querySelectorAll('[data-duel]').forEach(b => b.onclick = () => close({ run: () => challengePlayer(b.dataset.duel) }));
    tb.querySelectorAll('[data-offer]').forEach(b => b.onclick = () => close({ run: () => newTradeOffer(b.dataset.offer) }));
    tb.querySelectorAll('[data-profile]').forEach(b => b.onclick = () => close({ run: () => profileView(b.dataset.profile) }));
    tb.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => close({ run: () => v15Visit(b.dataset.visit) }));
  },

  // Felles chat for alle spillere. Oppdateres hvert tredje sekund mens fanen er åpen.
  async chat(tb) {
    tb.innerHTML = `<div class="chat"><div class="chat-log" aria-live="polite"><p class="muted">Laster ...</p></div>
      <form class="chat-form"><input maxlength="300" placeholder="Skriv til alle spillerne ..." aria-label="Melding"><button class="big">Send</button></form>
      <p class="muted small">Alle innloggede spillere ser chatten. Vær grei.</p></div>`;
    const log = tb.querySelector('.chat-log'), input = tb.querySelector('input'), form = tb.querySelector('form');
    let last = 0, first = true;
    const add = msgs => {
      if (first) { log.innerHTML = ''; first = false; }
      for (const mm of msgs) {
        last = Math.max(last, mm.id);
        const el = document.createElement('div'); el.className = 'chat-msg' + (mm.username === game.username ? ' me' : '');
        el.innerHTML = `${skinCanvas(mm.skin, 18)}<div><b>${esc(mm.username)}</b> <small class="muted">${new Date(mm.at * 1000).toLocaleTimeString('no', { hour: '2-digit', minute: '2-digit' })}</small><br><span></span></div>`;
        el.querySelector('span').textContent = mm.text;
        log.append(el);
      }
      if (!log.children.length) log.innerHTML = '<p class="muted">Ingen meldinger ennå. Si hei!</p>';
      paintSkins(log); log.scrollTop = log.scrollHeight; Net.markChatRead(last);
    };
    const poll = async () => { try { const { messages } = await Api.call('chat', { since: last }); if (messages.length || first) add(messages); } catch (e) { /* prøver igjen */ } };
    await poll();
    const timer = setInterval(() => { if (!tb.isConnected) return clearInterval(timer); poll(); }, 3000);
    form.onsubmit = async e => {
      e.preventDefault();
      const text = input.value.trim(); if (!text) return;
      input.value = '';
      try { await Api.call('chat_send', { text }); await poll(); } catch (err) { toast(err.message); input.value = text; }
    };
    input.focus();
  },

  // Alle som har spilt, pålogget først, så etter når de sist var inne.
  async players(tb, close) {
    const { players } = await Api.call('leaderboard');
    const list = players.filter(p => p.username !== game.username).sort((a, b) => (b.online - a.online) || ((b.lastSeen || 0) - (a.lastSeen || 0)));
    const on = list.filter(p => p.online).length;
    tb.innerHTML = `<h3>Alle spillere <span class="pill">${list.length}</span> <span class="pill on">${on} pålogget</span></h3>` +
      (list.length ? '<div class="players">' + list.map(p => `<div class="player ${p.online ? '' : 'offline'}">
          ${skinCanvas(p.skin, 30)}
          <div class="pl-info"><b>${esc(p.username)}</b> <span class="dot ${p.online ? 'idle' : 'off'}"></span><small class="muted">${p.online ? 'pålogget' : 'sist sett ' + fmtAgo(p.lastSeen)}</small><br>
            <small class="muted">${esc(p.rank)} · ${p.medals}/8 medaljer · høyeste lv ${p.topLevel} · Elo ${p.elo}</small></div>
          ${monIco(p.topMon, 36)}
          <div class="pl-actions">${p.online ? `<button class="big" data-duel="${esc(p.username)}" ${p.hasTeam ? '' : 'disabled'}>Utfordre</button>` : ''}
            <button data-offer="${esc(p.username)}">Bytt</button><button data-profile="${esc(p.username)}">Profil</button><button data-visit="${esc(p.username)}">Hybel</button></div></div>`).join('') + '</div>'
        : '<p class="muted">Ingen andre har spilt ennå.</p>');
    tb.querySelectorAll('[data-duel]').forEach(b => b.onclick = () => close({ run: () => challengePlayer(b.dataset.duel) }));
    tb.querySelectorAll('[data-offer]').forEach(b => b.onclick = () => close({ run: () => newTradeOffer(b.dataset.offer) }));
    tb.querySelectorAll('[data-profile]').forEach(b => b.onclick = () => close({ run: () => profileView(b.dataset.profile) }));
    tb.querySelectorAll('[data-visit]').forEach(b => b.onclick = () => close({ run: () => v15Visit(b.dataset.visit) }));
  },

  async trade(tb, close) {
    const { trades } = await Api.call('trades');
    const open = trades.filter(t => t.status === 'open'), done = trades.filter(t => t.status === 'done').slice(0, 10);
    const forMe = open.filter(t => t.forMe), pub = open.filter(t => !t.forMe);
    const tl = o => { const sp = SPECIES[o.species]; return sp ? `${monIco(o, 36)}<div><b>${esc(o.name || sp.name)}</b>${o.shiny ? ' ✨' : ''} lv ${o.level}<br>${typeBadges(sp.types)}</div>` : 'ukjent'; };
    const row = t => `<div class="trade-card ${t.forMe ? 'glow' : ''}"><div class="tc-mon">${tl(t.offer)}</div>
      <div class="tc-meta"><small class="muted">fra <b>${esc(t.from)}</b>${t.target ? ` til <b>${esc(t.target)}</b>` : ' til alle'}</small>${t.want ? `<br><small>Ønsker: ${esc(t.want)}</small>` : ''}</div>
      <div>${t.mine ? `<button data-cancel="${t.id}">Trekk tilbake</button>` : `<button class="big" data-accept="${t.id}">Bytt</button>`}</div></div>`;
    tb.innerHTML = `<p><button class="big" data-new>+ Nytt byttetilbud</button></p>
      <p class="muted small">Monsteret du tilbyr holdes av serveren til noen godtar eller du trekker tilbudet. Shiny, holdegjenstand og individuelle verdier følger med.</p>` +
      (forMe.length ? '<h3>Til deg</h3>' + forMe.map(row).join('') : '') +
      '<h3>Åpne tilbud</h3>' + (pub.length ? pub.map(row).join('') : '<p class="muted">Ingen åpne tilbud.</p>') +
      '<h3>Siste bytter</h3>' + (done.length ? done.map(t => `<div class="trade-done small">${esc(t.from)} ga <b>${esc(t.offer.name || SPECIES[t.offer.species]?.name || '?')}</b> ↔ ${esc(t.to)} ga <b>${esc(t.reply?.name || SPECIES[t.reply?.species]?.name || '?')}</b></div>`).join('') : '<p class="muted">Ingen ennå.</p>');
    tb.querySelector('[data-new]').onclick = () => close({ run: () => newTradeOffer('') });
    tb.querySelectorAll('[data-accept]').forEach(b => b.onclick = () => close({ run: async () => {
      const pick = await pickMonPanel('Hvilken gir du i bytte?'); if (!pick) return;
      const r = await tradeCall('trade_accept', { id: +b.dataset.accept, mon: pick }); Sound.sfx('capture'); toast('Byttet er gjennomført!', 'accent');
      // V8 B1: byttet er bekreftet av serveren (trade-ID); bytteutvikling knyttes til akkurat det mottatte monsteret
      const got = r && [...game.save.party, ...game.save.box].find(m => m.uid === r.received);
      if (got && markEvolution(got, 'trade', evoContext({ confirmed: true, receivedUid: got.uid, tradeId: r.tradeId }))) await withBusy(() => offerEvolution(got, t => UI.say(t)));
    } }));
    tb.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => close({ run: async () => { await tradeCall('trade_cancel', { id: +b.dataset.cancel }); toast('Tilbudet er trukket tilbake.'); } }));
  },

  async lb(tb) {
    const { players } = await Api.call('leaderboard');
    let key = HUB_TABS.lbKey || 'topLevel';
    const render = () => {
      const def = LB_TABS.find(t => t.key === key), list = players.filter(p => def.val(p) != null && def.val(p) !== 0).sort(def.sort || ((a, b) => def.val(b) - def.val(a)));
      const name = p => `${skinCanvas(p.skin, 18)} ${p.online ? '<span class="dot idle" title="pålogget"></span>' : ''}${esc(p.username)}`;
      const podium = list.slice(0, 3);
      tb.querySelector('.lb-body').innerHTML = `<p class="muted small">${esc(def.info)}</p>` +
        (podium.length ? '<div class="podium">' + [1, 0, 2].filter(i => podium[i]).map(i => `<div class="pod p${i + 1} ${podium[i].username === game.username ? 'me' : ''}">
          ${def.mon ? monIco(def.mon(podium[i]), 48) : skinCanvas(podium[i].skin, 36)}<b>${esc(podium[i].username)}</b><span>${esc(def.show(podium[i]))}</span><i>${i + 1}</i></div>`).join('') + '</div>' : '') +
        '<table class="lb"><tbody>' + (list.map((p, i) => `<tr class="${p.username === game.username ? 'me' : ''}"><td class="rk">${i + 1}</td><td>${name(p)}</td><td class="num">${esc(def.show(p))}</td><td><small class="muted">${esc(p.rank)}</small></td></tr>`).join('') || '<tr><td>Ingen ennå.</td></tr>') + '</tbody></table>';
      tb.querySelectorAll('[data-lb]').forEach(b => b.classList.toggle('sel', b.dataset.lb === key));
      paintAll(tb);
    };
    tb.innerHTML = '<div class="tabs chips">' + LB_TABS.map(t => `<button data-lb="${t.key}">${t.title}</button>`).join('') + '</div><div class="lb-body"></div>';
    tb.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { key = HUB_TABS.lbKey = b.dataset.lb; render(); });
    render();
  },

  async duels(tb) {
    const { duels } = await Api.call('duels_recent');
    tb.innerHTML = '<h3>Siste direkte kamper</h3>' + (duels.length ? duels.map(d => `<div class="item"><div>${d.winner ? `🏆 <b>${esc(d.winner)}</b> slo ${esc(d.winner === d.p1 ? d.p2 : d.p1)}` : d.status === 'disputed' ? `${esc(d.p1)} – ${esc(d.p2)} <small class="muted">(omstridt, teller ikke)</small>` : `${esc(d.p1)} – ${esc(d.p2)}: uavgjort`}
      <br><small class="muted">${d.fair ? 'Level 50' : 'Ekte level'} · ${new Date(d.at * 1000).toLocaleString('no', { dateStyle: 'short', timeStyle: 'short' })}</small></div></div>`).join('') : '<p class="muted">Ingen kamper ennå. Utfordre noen i lobbyen!</p>');
  },

  async more(tb, close) {
    tb.innerHTML = `<div class="tiles">
      <button class="tile" data-m="saved"><span>🤖</span><b>Lagrede lag</b><small>Kjemp mot vennenes lag styrt av datamaskinen. Ingen trenger å være pålogget.</small></button>
      <button class="tile" data-m="tour"><span>🏟️</span><b>Turneringer</b><small>Private turneringer med kode, alle mot alle.</small></button>
      <button class="tile" data-m="profiles"><span>🪪</span><b>Profiler</b><small>Sammenlign studentbevis og Siving-dex.</small></button></div>`;
    tb.querySelector('[data-m=saved]').onclick = () => close({ run: pvpPanel });
    tb.querySelector('[data-m=tour]').onclick = () => close({ run: tournamentPanel });
    tb.querySelector('[data-m=profiles]').onclick = () => close({ run: profileComparePanel });
  },
};

const LB_TABS = [
  { key: 'topLevel', title: 'Høyeste level', info: 'Det høyeste monsteret hver spiller har (lag og boks).', val: p => p.topLevel, show: p => `Lv ${p.topLevel}${p.topMon ? ' · ' + (p.topMon.name || SPECIES[p.topMon.species]?.name || '') : ''}`, mon: p => p.topMon },
  { key: 'xp', title: 'Studentnivå', info: 'Spillerens eget nivå, fra XP for kamper, fangst og oppdrag.', val: p => p.xp, show: p => `Nivå ${studentLevel(p.xp)} · ${p.xp} XP` },
  { key: 'elo', title: 'Elo', info: 'Rangering fra direkte kamper mot andre spillere. Alle starter på 1000.', val: p => (p.duelW + p.duelL ? p.elo : null), show: p => `${p.elo} (${p.duelW}–${p.duelL})` },
  { key: 'teamLevel', title: 'Lagstyrke', info: 'Summen av levelene på laget (opptil seks).', val: p => p.teamLevel, show: p => `${p.teamLevel}` },
  { key: 'caught', title: 'Samler', info: 'Antall arter fanget.', val: p => p.caught, show: p => `${p.caught} / ${Object.keys(SPECIES).length}` },
  { key: 'medals', title: 'Medaljer', info: 'Linjemedaljer.', val: p => p.medals, show: p => `${p.medals} / 8` },
  { key: 'legends', title: 'Legendejeger', info: 'Legendariske monstre fanget.', val: p => p.legends, show: p => `${p.legends}` },
  { key: 'achievements', title: 'Prestasjoner', info: 'Skjulte prestasjoner låst opp.', val: p => p.achievements, show: p => `${p.achievements} / ${Object.keys(ACHIEVEMENTS).length}` },
  { key: 'pvp', title: 'Lagrede lag', info: 'Seire mot andre spilleres lagrede lag.', val: p => p.pvp, show: p => `${p.pvp} seire` },
  { key: 'time', title: 'Speedrun', info: 'Raskeste tid til ligaen er slått.', val: p => p.time, show: p => fmtTime(p.time), sort: (a, b) => a.time - b.time },
  { key: 'sluppen', title: 'Sluppen', info: 'Beste eksamenskarakter.', val: p => p.sluppen, show: p => p.sluppen, sort: (a, b) => String(a.sluppen).localeCompare(String(b.sluppen)) },
];

// Bytter skjer på serverens lagring. Lagre lokale endringer først, så ingenting går tapt når serverens versjon tas i bruk.
// Idempotensnøkkelen gjør at et nytt forsøk etter nettfeil (eller dobbeltklikk) aldri gir to bytter.
async function tradeCall(action, data) {
  await game.syncServer();
  const idem = 'tr' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  for (let attempt = 0; ; attempt++) {
    try {
      const r = await Api.call(action, { ...data, rev: game.rev, idem });
      game.adoptServerSave(r.save, r.rev);
      return r;
    } catch (e) {
      if (e.offline && attempt < 2) { await new Promise(res => setTimeout(res, 800 * (attempt + 1))); continue; }
      if (e.conflict) { await game.syncServer().catch(() => {}); throw new Error('Lagringen ble oppdatert – prøv igjen.'); }
      throw e;
    }
  }
}
async function newTradeOffer(to) {
  const pick = await pickMonPanel(to ? `Hva vil du tilby ${to}?` : 'Hva vil du tilby?');
  if (!pick) return;
  const form = await UI.panel('Byttetilbud', (body, close) => {
    const mon = [...game.save.party, ...game.save.box].find(m => m.uid === pick);
    body.innerHTML = monCard(mon) + `<form class="login">
      <label>Til <input name="to" value="${esc(to)}" placeholder="Alle (tomt) eller et brukernavn" maxlength="20"></label>
      <label>Hva ønsker du deg? <input name="want" placeholder="Valgfritt, f.eks. «en Is-type over lv 30»" maxlength="120"></label>
      <div class="row"><button class="big" type="submit">Legg ut tilbudet</button></div></form>`;
    paintMonCanvases(body);
    body.querySelector('form').onsubmit = e => { e.preventDefault(); close({ to: e.target.to.value.trim(), want: e.target.want.value.trim() }); };
  });
  if (!form) return;
  await tradeCall('trade_create', { mon: pick, want: form.want, to: form.to });
  toast(form.to ? `Tilbudet er sendt til ${form.to}.` : 'Tilbudet er lagt ut!', 'accent');
}
function pickMonPanel(title) {
  return UI.panel(title, (body, close) => {
    const all = [...game.save.party.map(m => ['Lag', m]), ...game.save.box.map(m => ['Boks', m])];
    body.innerHTML = all.map(([w, m]) => monCard(m, `<div class="mon-actions"><small class="muted">${w}</small><button class="big" data-pick="${m.uid}">Velg</button></div>`)).join('') || '<p class="muted">Ingen å velge.</p>';
    paintMonCanvases(body);
    body.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => close(b.dataset.pick));
  });
}

// Bakoverkompatible innganger (NPC-ene i Samfundet)
const tradePanel = () => multiplayerHub('trade');
const leaderboardPanel = () => multiplayerHub('lb');
async function pvpPanel() {
  const target = await UI.panel('Lagrede lag', async (body, close) => {
    body.innerHTML = '<p class="muted">Laster...</p>';
    const { players } = await Api.call('leaderboard');
    const others = players.filter(p => p.username !== game.username && p.hasTeam);
    body.innerHTML = '<p class="muted">Kjemp mot vennenes lagrede lag. Laget deres styres av datamaskinen, og ingen mister noe.</p>' +
      (others.map(p => `<div class="player">${skinCanvas(p.skin, 26)}<div class="pl-info"><b>${esc(p.username)}</b><br><small class="muted">${p.medals} medaljer · høyeste lv ${p.topLevel} · ${esc(p.rank)}</small></div>${monIco(p.topMon, 36)}<button class="big" data-u="${esc(p.username)}">Kjemp</button></div>`).join('') || '<p>Ingen andre spillere med lag ennå.</p>');
    paintAll(body);
    body.querySelectorAll('[data-u]').forEach(b => b.onclick = () => close(b.dataset.u));
  });
  if (target) await fightSavedTeam(target);
}
async function profileComparePanel() {
  const target = await UI.panel('Profiler', async (body, close) => {
    body.innerHTML = '<p class="muted">Laster...</p>';
    const { players } = await Api.call('leaderboard');
    body.innerHTML = players.filter(p => p.username !== game.username).map(p => `<div class="player">${skinCanvas(p.skin, 26)}<div class="pl-info"><b>${esc(p.username)}</b><br><small class="muted">${esc(p.rank)}</small></div><button data-u="${esc(p.username)}">Se profil</button></div>`).join('') || '<p>Ingen andre spillere ennå.</p>';
    paintAll(body);
    body.querySelectorAll('[data-u]').forEach(b => b.onclick = () => close(b.dataset.u));
  });
  if (target) await profileView(target);
}
async function profileView(target) {
  await UI.panel(`Profil: ${target}`, async body => {
    try {
      const p = await Api.call('profile', { user: target });
      const mine = new Set(game.save.dex.caught), theirs = new Set(p.caught);
      const onlyThem = [...theirs].filter(id => !mine.has(id) && SPECIES[id]).map(id => SPECIES[id].name);
      const onlyMe = [...mine].filter(id => !theirs.has(id)).map(id => SPECIES[id].name);
      body.innerHTML = `<div class="card"><b>${esc(target)}</b> – ${esc(p.rank)}<br>${String(p.studiepoeng).replace('.', ',')} studiepoeng · ${p.medals.length} medaljer · ${p.caught.length} fanget</div>
        <h3>Medaljer</h3><p>${p.medals.map(g => esc(TRAINERS[g]?.medal || g)).join(', ') || '–'}</p>
        <h3>CV</h3><p>${p.cv.map(esc).join('<br>') || '–'}</p>
        <h3>Bare ${esc(target)} har fanget</h3><p>${onlyThem.map(esc).join(', ') || '–'}</p>
        <h3>Bare du har fanget</h3><p>${onlyMe.map(esc).join(', ') || '–'}</p>`;
    } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  });
}
async function tournamentPanel() {
  while (true) {
    const act = await UI.panel('Turneringer', async (body, close) => {
      body.innerHTML = '<p class="muted">Laster...</p>';
      let tours;
      try { ({ tours } = await Api.call('tour_mine')); } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
      body.innerHTML = `<p class="muted">Private turneringer: alle møter alle sine lagrede lag. Del koden med vennene dine.</p>
        <div class="row"><button class="big" data-create>Ny turnering</button><button data-join>Bli med (kode)</button></div>` +
        (tours.length ? tours.map(t => `<div class="item"><div><b>${esc(t.name)}</b><br><small class="muted">kode ${esc(t.code)}</small></div><button data-open="${esc(t.code)}">Åpne</button></div>`).join('') : '<p class="muted">Du er ikke med i noen turneringer.</p>');
      body.querySelector('[data-create]').onclick = () => close({ a: 'create' });
      body.querySelector('[data-join]').onclick = () => close({ a: 'join' });
      body.querySelectorAll('[data-open]').forEach(b => b.onclick = () => close({ a: 'open', code: b.dataset.open }));
    });
    if (!act) return;
    try {
      if (act.a === 'create') { const name = prompt('Navn på turneringen', 'Kollokviecupen'); if (name) { const r = await Api.call('tour_create', { name }); toast(`Turnering opprettet. Kode: ${r.code}`, 'accent'); } }
      else if (act.a === 'join') { const code = prompt('Turneringskode'); if (code) { await Api.call('tour_join', { code: code.trim().toUpperCase() }); toast('Du er med!', 'accent'); } }
      else if (act.a === 'open') await tournamentView(act.code);
    } catch (e) { toast(e.message); }
  }
}
async function tournamentView(code) {
  while (true) {
    const fight = await UI.panel('Turnering', async (body, close) => {
      const t = await Api.call('tour_get', { code });
      const me = game.username;
      const played = new Set(t.results.filter(r => r.player === me).map(r => r.opponent));
      const table = t.players.map(p => ({ p, w: t.results.filter(r => r.player === p && r.win).length, l: t.results.filter(r => r.player === p && !r.win).length })).sort((a, b) => b.w - a.w);
      body.innerHTML = `<h3>${esc(t.name)} <small class="muted">kode ${esc(code)}</small></h3>
        <table class="lb"><tbody>${table.map((r, i) => `<tr class="${r.p === me ? 'me' : ''}"><td class="rk">${i + 1}</td><td>${esc(r.p)}</td><td>${r.w} seire</td><td>${r.l} tap</td></tr>`).join('')}</tbody></table>
        <h3>Dine kamper</h3>` + (t.players.filter(p => p !== me).map(p => `<div class="item"><div>${esc(p)}</div>${played.has(p) ? '<small class="muted">spilt</small>' : `<button class="big" data-f="${esc(p)}">Kjemp</button>`}</div>`).join('') || '<p class="muted">Venter på flere deltakere.</p>');
      body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => close(b.dataset.f));
    });
    if (!fight) return;
    await fightSavedTeam(fight, win => Api.call('tour_report', { code, opponent: fight, win: win ? 1 : 0 }).catch(e => toast(e.message)));
  }
}
