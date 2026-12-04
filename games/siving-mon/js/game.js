// Siving-Mon – hovedmotor: spill-løkke, bevegelse, hendelser, menyer, lagring og nettfunksjoner.

const LOCAL_KEY = 'sivingmon-save-v1';
const SESSION_KEY = 'sivingmon-session-v1';
const STEP_MS = 150;          // tid per rute når man går
const ENCOUNTER_RATE = 0.12;  // sjanse for vill kamp per steg i tang

const game = {
  save: null, rev: 0, username: null,
  busy: false,            // true når en dialog/kamp kjører (stopper bevegelse)
  held: new Set(), lastStep: 0,
  syncTimer: null,

  get badges() { return this.save ? this.save.badges.length : 0; },

  // ---------- Lagring ----------
  newSave(name) {
    return {
      v: 1, name, pos: { ...SPAWN, dir: 'down' }, respawn: { ...SPAWN },
      party: [], box: [], dex: { seen: [], caught: [] }, bag: { ...START_BAG },
      badges: [], beaten: [], champion: false,
      stats: { wins: 0, losses: 0, pvpWins: 0 }, created: Date.now(),
    };
  },
  // Sørger for at alle felt finnes (eldre lagringer, eller {} som ble [] på serveren)
  normalize(save) {
    const d = this.newSave(save.name || 'Student');
    for (const k of Object.keys(d)) if (save[k] === undefined || (Array.isArray(save[k]) && !Array.isArray(d[k]))) save[k] = d[k];
    save.dex.seen ||= []; save.dex.caught ||= [];
    return save;
  },
  saveLocal() {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify({ save: this.save, rev: this.rev, user: this.username })); } catch (e) { /* privat modus */ }
  },
  loadLocal() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'); } catch (e) { return null; }
  },
  // Lagrer lokalt med en gang, og til serveren litt etterpå (samler opp flere endringer).
  autosave() {
    this.saveLocal();
    if (!Api.token) return;
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.syncServer().catch(e => toast(e.message)), 2500);
  },
  async syncServer() {
    if (!Api.token) return;
    clearTimeout(this.syncTimer);
    try {
      const r = await Api.call('save', { save: this.save, rev: this.rev });
      this.rev = r.rev; this.saveLocal();
    } catch (e) {
      if (!e.conflict) throw e;
      // Serveren har en nyere versjon (typisk fordi noen godtok et byttetilbud fra deg). Slå sammen.
      const server = await Api.call('load');
      const received = this.mergeFromServer(server.save);
      this.rev = server.rev;
      const r = await Api.call('save', { save: this.save, rev: this.rev });
      this.rev = r.rev; this.saveLocal();
      for (const m of received) toast(`Du mottok ${monName(m)} (nv ${m.level}) via bytte!`);
    }
  },
  // Union av monstre (lokal versjon vinner ved likt uid), union av dex. Alt annet beholdes lokalt.
  // Trygt fordi serveren bare fjerner monstre i handlinger klienten selv starter (og da får ny save tilbake).
  mergeFromServer(server) {
    if (!server) return [];
    const local = new Set([...this.save.party, ...this.save.box].map(m => m.uid));
    const received = [...server.party, ...server.box].filter(m => !local.has(m.uid));
    for (const m of received) this.addMon(m, true);
    for (const k of ['seen', 'caught']) this.save.dex[k] = [...new Set([...this.save.dex[k], ...(server.dex?.[k] || [])])];
    return received;
  },
  // Etter en byttehandling sender serveren hele den nye lagringen. Behold posisjonen vår.
  adoptServerSave(save, rev) {
    const pos = this.save.pos, respawn = this.save.respawn;
    this.save = this.normalize(save); this.save.pos = pos; this.save.respawn = respawn; this.rev = rev;
    this.saveLocal();
  },

  addMon(mon, silent) {
    if (this.save.party.length < 6) this.save.party.push(mon); else { this.save.box.push(mon); if (!silent) toast(`${monName(mon)} ble sendt til boksen på Marinteknisk senter.`); }
    this.markSeen(mon.species);
    if (!this.save.dex.caught.includes(mon.species)) this.save.dex.caught.push(mon.species);
  },
  markSeen(id) { if (this.save && !this.save.dex.seen.includes(id)) this.save.dex.seen.push(id); },
};

function toast(text) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
  document.getElementById('toasts').append(t);
  setTimeout(() => t.remove(), 4000);
}

// ---------- Oppstart og innlogging ----------
async function boot() {
  await loadApiConfig();
  buildWorld();
  bindInput();
  requestAnimationFrame(loop);
  const sess = (() => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } })();
  if (Api.enabled() && sess?.token) { Api.token = sess.token; game.username = sess.username; }
  await startMenu();
}

async function startMenu() {
  game.busy = true;
  const local = game.loadLocal();
  await UI.panel('Siving-Mon', (body, close) => {
    const online = Api.enabled();
    body.innerHTML = `
      <p class="lead">Et studentspill om NTNUs linjeforeninger. Start som manhulitt på Tyholt, søk internships i seks byer, og ta vitnemålet fra Rektor på Gløshaugen.</p>
      ${online ? (Api.token ? `<p>Innlogget som <b>${esc(game.username)}</b>. <button class="link" data-a="logout">Logg ut</button></p>` : `
        <form class="login">
          <input name="u" placeholder="Brukernavn" autocomplete="username" required>
          <input name="p" type="password" placeholder="Passord" autocomplete="current-password" required>
          <div class="row"><button type="submit" data-a="login">Logg inn</button><button type="button" data-a="register">Ny bruker</button></div>
          <p class="err" hidden></p>
        </form>`) : '<p class="muted">Serveren er ikke satt opp, så spillet lagres bare i denne nettleseren.</p>'}
      <div class="row">
        <button class="big" data-a="play">${local?.save ? 'Fortsett' : 'Nytt spill'}${online && !Api.token ? ' (uten konto)' : ''}</button>
        ${local?.save ? '<button data-a="new">Nytt spill</button>' : ''}
      </div>
      <p class="muted small">Styring: piltaster/WASD for å gå, Enter/Space for å snakke og velge, Esc for å avbryte, M for meny.</p>`;
    const err = body.querySelector('.err');
    const auth = async action => {
      const f = body.querySelector('form');
      if (!f.u.value || !f.p.value) { err.hidden = false; err.textContent = 'Fyll inn brukernavn og passord.'; return; }
      try {
        const r = await Api.call(action, { username: f.u.value, password: f.p.value });
        Api.token = r.token; game.username = r.username;
        localStorage.setItem(SESSION_KEY, JSON.stringify({ token: r.token, username: r.username }));
        close('online');
      } catch (e) { err.hidden = false; err.textContent = e.message; }
    };
    body.querySelector('form')?.addEventListener('submit', e => { e.preventDefault(); auth('login'); });
    body.querySelector('[data-a=register]')?.addEventListener('click', () => auth('register'));
    body.querySelector('[data-a=logout]')?.addEventListener('click', () => { logout(); close('restart'); });
    body.querySelector('[data-a=play]').onclick = () => close('play');
    body.querySelector('[data-a=new]')?.addEventListener('click', async () => {
      if (confirm('Starte et helt nytt spill? Lokal lagring i denne nettleseren blir overskrevet.')) close('new');
    });
  }).then(async choice => {
    if (choice === 'restart' || choice === null) return startMenu();
    await loadGame(choice);
  });
}

function logout() {
  Api.token = null; game.username = null;
  localStorage.removeItem(SESSION_KEY);
}

async function loadGame(choice) {
  const local = game.loadLocal();
  if (Api.token) {
    try {
      const r = await Api.call('load');
      if (r.save && choice !== 'new') { game.save = r.save; game.rev = r.rev; }
      else if (local?.save && choice !== 'new' && (!local.user || local.user === game.username)) {
        game.save = local.save; game.rev = r.rev; // første gang: last opp lokal lagring til kontoen
      } else { game.save = null; game.rev = r.rev; }
    } catch (e) {
      if (e.status === 401) { logout(); toast('Innloggingen har utløpt.'); return startMenu(); }
      toast('Fikk ikke kontakt med serveren – spiller lokalt.');
      game.save = choice !== 'new' ? local?.save : null;
    }
  } else {
    game.save = choice !== 'new' ? local?.save || null : null;
    game.rev = local?.rev || 0;
  }
  game.busy = false;
  if (game.save) game.normalize(game.save);
  if (!game.save) await newGame();
  else { game.saveLocal(); if (Api.token) game.syncServer().catch(e => toast(e.message)); }
  game.busy = false;
}

async function newGame() {
  game.busy = true;
  game.save = game.newSave(game.username || 'Student');
  if (!game.username) {
    const name = (prompt('Hva heter du?', 'Student') || 'Student').trim().slice(0, 16) || 'Student';
    game.save.name = name;
  }
  await UI.say(`Velkommen til Tyholt, ${game.save.name}!`);
  await UI.say('Du er ny manhulitt på marin teknikk. Verden er full av Siving-Mon – rare vesener som bor i tangskogen, verkstedene og laboratoriene.');
  await UI.say('Mannhullet har satt av en Siving-Mon til deg på Marinteknisk senter. Velg med omhu!');
  await chooseStarter();
  await UI.say('Tips: Gå inn på DNV-kontoret for å hvile laget ditt. Søknad 1 ligger på Mannhullet-kontoret.');
  game.autosave();
  game.busy = false;
}

async function chooseStarter() {
  let i = -1;
  while (i === -1) {
    i = await UI.choose('Hvilken Siving-Mon vil du ha?', STARTERS.map(id => {
      const sp = SPECIES[id], ty = TYPES[sp.type];
      return { html: `${esc(sp.name)} <small style="color:${ty.color}">${ty.name}</small>` };
    }), { cancel: false });
  }
  const mon = createMon(STARTERS[i], 5, game.save.name);
  game.addMon(mon);
  await UI.say(`Du fikk ${monName(mon)}!`);
}

// ---------- Input ----------
function bindInput() {
  addEventListener('keydown', e => {
    const k = KEYMAP[e.key];
    if (!k || e.target.matches?.('input, textarea')) return;
    e.preventDefault();
    if (UI.active) { if (!UI.active.panel || k === 'back') UI.active.onKey(k); return; }
    if (['up', 'down', 'left', 'right'].includes(k)) game.held.add(k);
    else if (k === 'ok') interact();
    else if (k === 'menu' || k === 'back') openMenu();
  });
  addEventListener('keyup', e => { const k = KEYMAP[e.key]; if (k) game.held.delete(k); });
  addEventListener('blur', () => game.held.clear());
  // Touch-knapper
  document.querySelectorAll('[data-pad]').forEach(b => {
    const k = b.dataset.pad;
    const down = e => {
      e.preventDefault();
      if (UI.active) { UI.active.onKey(k); return; }
      if (['up', 'down', 'left', 'right'].includes(k)) game.held.add(k);
      else if (k === 'ok') interact();
      else if (k === 'menu' || k === 'back') openMenu();
    };
    b.addEventListener('pointerdown', down);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => game.held.delete(k)));
  });
}

// ---------- Løkke og bevegelse ----------
const canvas = document.getElementById('world'), wctx = canvas.getContext('2d');
function loop(now) {
  if (game.save) {
    if (!game.busy && !UI.active && game.held.size && now - game.lastStep > STEP_MS) {
      game.lastStep = now;
      step([...game.held].pop());
    }
    drawWorld(wctx, game.save.pos, game.badges);
  } else {
    wctx.fillStyle = '#0c4a6e'; wctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(loop);
}

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
async function step(dir) {
  const p = game.save.pos;
  p.dir = dir;
  const nx = p.x + DIRS[dir][0], ny = p.y + DIRS[dir][1];
  const ch = tileAt(nx, ny);
  if (!walkable(nx, ny, game.badges)) {
    if (ch === 'G') { game.held.clear(); await withBusy(() => UI.say(gates[nx + ',' + ny].text)); }
    return;
  }
  p.x = nx; p.y = ny;
  if (ch === 'D') { game.held.clear(); await withBusy(() => enterDoor(doors[nx + ',' + ny])); p.y += 1; p.dir = 'down'; game.autosave(); return; }
  if (TILES[ch].enc && Math.random() < ENCOUNTER_RATE) {
    const z = zoneAt(nx, ny);
    if (z && ENCOUNTERS[z.table]) { game.held.clear(); await withBusy(() => wildBattle(z.table)); }
  }
}
async function withBusy(fn) { game.busy = true; try { await fn(); } finally { game.busy = false; } }

async function interact() {
  if (game.busy || !game.save) return;
  const p = game.save.pos, [dx, dy] = DIRS[p.dir], x = p.x + dx, y = p.y + dy, key = x + ',' + y;
  if (signs[key]) return withBusy(() => UI.say(signs[key]));
  if (npcs[key]) return withBusy(() => talkToTrainer(npcs[key].trainer));
  if (tileAt(x, y) === 'G') return withBusy(() => UI.say(gates[key].text));
}

// ---------- Hendelser ----------
async function enterDoor(door) {
  if (door.kind === 'heal') {
    await UI.say(`Velkommen til DNV-kontoret${door.town ? ' på ' + door.town : ''}! Vi sjekker laget ditt mot regelverket...`);
    healAll(game.save.party);
    game.save.respawn = { x: game.save.pos.x, y: game.save.pos.y + 1 };
    await UI.say('Laget ditt er sertifisert og i toppform. Lykke til!');
  } else if (door.kind === 'home') {
    await homeMenu();
  } else if (door.kind === 'gym') {
    const tr = TRAINERS[door.id];
    if (game.save.beaten.includes(door.id)) return UI.say(`${tr.name}: «Du har allerede fått tilbudet fra oss. Lykke til videre!»`);
    await UI.say(`Du leverer søknad ${tr.gym}: ${tr.badge.split(': ')[1]}.`);
    const r = await trainerBattle(door.id);
    if (r === 'win') {
      game.save.badges.push(door.id);
      await UI.say(`Du fikk «${tr.badge}»! (${game.badges}/${GYM_COUNT} tilbud)`);
    }
  } else if (door.kind === 'league') {
    await leagueRun();
  }
}

async function homeMenu() {
  while (true) {
    const i = await UI.choose('Marinteknisk senter. Hva vil du gjøre?', ['Boksen (PC)', 'Hvil laget', 'Gå ut']);
    if (i === 0) await boxPanel();
    else if (i === 1) { healAll(game.save.party); await UI.say('Du tok en lur på lesesalen. Laget ditt er uthvilt.'); }
    else return;
  }
}

async function talkToTrainer(id) {
  const tr = TRAINERS[id];
  if (game.save.beaten.includes(id)) return UI.say(`${tr.name}: «${tr.lose}»`);
  await trainerBattle(id);
}

async function trainerBattle(id) {
  const tr = TRAINERS[id];
  const team = tr.team.map(([s, l]) => createMon(s, l, tr.name));
  const r = await runBattle(game, { team, trainer: id });
  if (r === 'win') {
    game.save.beaten.push(id);
    game.save.stats.wins++;
    await UI.say(`${tr.name}: «${tr.lose}»`);
    const gifts = Object.entries(tr.reward || {});
    for (const [k, n] of gifts) { game.save.bag[k] = (game.save.bag[k] || 0) + n; }
    if (gifts.length) await UI.say('Du fikk ' + gifts.map(([k, n]) => `${n} × ${ITEMS[k].name}`).join(' og ') + '.');
  } else await blackout();
  game.autosave();
  return r;
}

async function wildBattle(table) {
  const list = ENCOUNTERS[table], total = list.reduce((a, e) => a + e[3], 0);
  let roll = Math.random() * total, pick = list[0];
  for (const e of list) { roll -= e[3]; if (roll <= 0) { pick = e; break; } }
  const level = pick[1] + Math.floor(Math.random() * (pick[2] - pick[1] + 1));
  const r = await runBattle(game, { team: [createMon(pick[0], level)], wild: true });
  if (r === 'lose') await blackout();
  game.autosave();
}

async function blackout() {
  game.save.stats.losses++;
  await UI.say('Hele laget ditt besvimte... Du våkner opp på nærmeste DNV-kontor.');
  healAll(game.save.party);
  game.save.pos = { ...game.save.respawn, dir: 'down' };
}

async function leagueRun() {
  await UI.say('Hovedbygningen på Gløshaugen. Fire runder, ingen pause. Taper du, må du begynne på nytt.');
  if (await UI.choose('Er du klar?', ['Ja, kjør!', 'Ikke ennå']) !== 0) return;
  for (const id of LEAGUE) {
    const tr = TRAINERS[id];
    const team = tr.team.map(([s, l]) => createMon(s, l, tr.name));
    const r = await runBattle(game, { team, trainer: id });
    if (r !== 'win') { await blackout(); return; }
    await UI.say(`${tr.name}: «${tr.lose}»`);
  }
  game.save.champion = true;
  game.save.stats.wins += LEAGUE.length;
  await UI.say(`GRATULERER, ${game.save.name}! Du har slått Rektor og tatt vitnemålet. Du er sivilingeniør!`);
  await UI.say('Navnet ditt står nå øverst på leaderboarden. Fortsett å fange alle Siving-Mon, eller utfordre vennene dine!');
}

// ---------- Meny og paneler ----------
async function openMenu() {
  if (game.busy || !game.save) return;
  game.busy = true;
  try {
    const online = !!Api.token;
    const items = ['Lag', 'Sekk', 'Siving-dex', 'Lagre', 'Leaderboard', 'Bytte', 'Utfordre venn', 'Hovedmeny'];
    const i = await UI.choose(null, items.map((t, j) => ({ html: t, disabled: !online && [4, 5, 6].includes(j) })), { columns: 2 });
    if (i === 0) await partyPanel();
    else if (i === 1) await bagPanel();
    else if (i === 2) await dexPanel();
    else if (i === 3) await saveNow();
    else if (i === 4) await leaderboardPanel();
    else if (i === 5) await tradePanel();
    else if (i === 6) await pvpPanel();
    else if (i === 7) { await saveNow(true); game.save = null; return startMenu(); }
  } finally { if (game.save) game.busy = false; }
}

async function saveNow(quiet) {
  game.saveLocal();
  if (Api.token) {
    try { await game.syncServer(); if (!quiet) await UI.say('Spillet er lagret på serveren.'); }
    catch (e) { await UI.say('Lagret lokalt, men ikke på serveren: ' + e.message); }
  } else if (!quiet) await UI.say('Spillet er lagret i denne nettleseren.');
}

function monCard(m, extra = '') {
  const sp = SPECIES[m.species], ty = TYPES[sp.type], st = calcStats(m);
  return `<div class="mon"><canvas width="64" height="64" data-sp="${m.species}"></canvas><div class="mon-info">
    <b>${esc(monName(m))}</b> <span class="type" style="background:${ty.color}">${ty.name}</span> Nv ${m.level}
    <div class="hp"><i style="width:${Math.max(0, m.hp / st.hp * 100)}%"></i></div>
    <small>${m.hp}/${st.hp} HP · Ang ${st.atk} · Fors ${st.def} · Fart ${st.spd}${m.ot && m.ot !== game.save.name ? ' · fra ' + esc(m.ot) : ''}</small>
    <small>${m.moves.map(id => esc(MOVES[id].name)).join(' · ')}</small></div>${extra}</div>`;
}
function paintMonCanvases(root) {
  root.querySelectorAll('canvas[data-sp]').forEach(c => drawMon(c.getContext('2d'), Number(c.dataset.sp), 32, 30, 22));
}

function partyPanel() {
  return UI.panel('Laget ditt', (body) => {
    const render = () => {
      body.innerHTML = game.save.party.map((m, i) => monCard(m, `<div class="mon-actions">
        ${i > 0 ? `<button data-up="${i}">↑ Først</button>` : ''}
        ${game.save.party.length > 1 ? `<button data-box="${i}">Til boksen</button>` : ''}
        <button data-nick="${i}">Gi kallenavn</button></div>`)).join('');
      paintMonCanvases(body);
      body.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; const [m] = game.save.party.splice(i, 1); game.save.party.unshift(m); game.autosave(); render(); });
      body.querySelectorAll('[data-box]').forEach(b => b.onclick = () => { const [m] = game.save.party.splice(+b.dataset.box, 1); game.save.box.push(m); game.autosave(); render(); });
      body.querySelectorAll('[data-nick]').forEach(b => b.onclick = () => {
        const m = game.save.party[+b.dataset.nick];
        const n = prompt('Kallenavn (tomt = artsnavn)', m.nick || '');
        if (n === null) return;
        if (n.trim()) m.nick = n.trim().slice(0, 14); else delete m.nick;
        game.autosave(); render();
      });
    };
    render();
  });
}

function boxPanel() {
  return UI.panel('Boksen på Marinteknisk senter', (body) => {
    const render = () => {
      body.innerHTML = game.save.box.length ? game.save.box.map((m, i) => monCard(m, `<div class="mon-actions">
        <button data-take="${i}" ${game.save.party.length >= 6 ? 'disabled' : ''}>Til laget</button></div>`)).join('') : '<p class="muted">Boksen er tom.</p>';
      paintMonCanvases(body);
      body.querySelectorAll('[data-take]').forEach(b => b.onclick = () => { const [m] = game.save.box.splice(+b.dataset.take, 1); game.save.party.push(m); game.autosave(); render(); });
    };
    render();
  });
}

function bagPanel() {
  return UI.panel('Sekk', body => {
    body.innerHTML = Object.entries(ITEMS).map(([k, it]) => `<p><b>${esc(it.name)}</b> × ${game.save.bag[k] || 0}<br><small class="muted">${esc(it.info)}</small></p>`).join('') +
      `<h3>Tilbud (${game.badges}/${GYM_COUNT})</h3>` +
      (game.save.badges.length ? '<ul>' + game.save.badges.map(id => `<li>${esc(TRAINERS[id].badge)}</li>`).join('') + '</ul>' : '<p class="muted">Ingen tilbud ennå. Lever søknad 1 på Mannhullet-kontoret.</p>') +
      (game.save.champion ? '<p>🎓 <b>Vitnemål fra Rektor</b></p>' : '');
  });
}

function dexPanel() {
  return UI.panel(`Siving-dex – fanget ${game.save.dex.caught.length}/${Object.keys(SPECIES).length}`, body => {
    body.innerHTML = '<div class="dex">' + Object.entries(SPECIES).map(([id, sp]) => {
      const seen = game.save.dex.seen.includes(+id), caught = game.save.dex.caught.includes(+id);
      return `<div class="dex-entry ${caught ? 'caught' : seen ? 'seen' : ''}">${seen ? `<canvas width="64" height="64" data-sp="${id}"></canvas>` : '<div class="unknown">?</div>'}
        <small>#${id} ${seen ? esc(sp.name) : '???'}</small>${seen ? `<span class="type" style="background:${TYPES[sp.type].color}">${TYPES[sp.type].name}</span>` : ''}</div>`;
    }).join('') + '</div>';
    paintMonCanvases(body);
  });
}

async function leaderboardPanel() {
  await UI.panel('Leaderboard', async body => {
    body.innerHTML = '<p class="muted">Laster...</p>';
    try {
      const { players } = await Api.call('leaderboard');
      body.innerHTML = `<table class="lb"><thead><tr><th>#</th><th>Spiller</th><th>Tilbud</th><th>Fanget</th><th>Beste nv</th><th>PvP</th><th>Bytter</th></tr></thead><tbody>` +
        players.map((p, i) => `<tr class="${p.username === game.username ? 'me' : ''}"><td>${i + 1}</td><td>${p.champion ? '🎓 ' : ''}${esc(p.username)}</td><td>${p.badges}</td><td>${p.caught}</td><td>${p.best}</td><td>${p.pvp}</td><td>${p.trades}</td></tr>`).join('') +
        '</tbody></table>';
    } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  });
}

// Velg et av dine monstre i et panel (brukes av bytte)
function pickMonPanel(title, filter = () => true) {
  return UI.panel(title, (body, close) => {
    const all = [...game.save.party.map(m => ['lag', m]), ...game.save.box.map(m => ['boks', m])].filter(([, m]) => filter(m));
    body.innerHTML = all.map(([where, m]) => monCard(m, `<div class="mon-actions"><small>${where}</small><button data-pick="${m.uid}">Velg</button></div>`)).join('') || '<p class="muted">Ingen å velge.</p>';
    paintMonCanvases(body);
    body.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => close(b.dataset.pick));
  });
}

async function tradePanel() {
  await saveNow(true); // serveren må ha siste versjon før bytte
  while (true) {
    const action = await UI.panel('Byttetorget', async (body, close) => {
      body.innerHTML = '<p class="muted">Laster...</p>';
      let trades;
      try { ({ trades } = await Api.call('trades')); } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
      const open = trades.filter(t => t.status === 'open'), done = trades.filter(t => t.status === 'done').slice(0, 10);
      const tline = t => { const s = SPECIES[t.offer.species]; return `<b>${esc(t.offer.name || s.name)}</b> nv ${t.offer.level} <span class="type" style="background:${TYPES[s.type].color}">${TYPES[s.type].name}</span>`; };
      body.innerHTML = `<p><button class="big" data-new>+ Legg ut et tilbud</button></p>
        <h3>Åpne tilbud</h3>${open.length ? open.map(t => `<div class="trade">${tline(t)} <span class="muted">fra ${esc(t.from)}</span>
          ${t.want ? `<div><small>Ønsker: ${esc(t.want)}</small></div>` : ''}
          <div>${t.mine ? `<button data-cancel="${t.id}">Trekk tilbake</button>` : `<button data-accept="${t.id}">Bytt med en av mine</button>`}</div></div>`).join('') : '<p class="muted">Ingen åpne tilbud.</p>'}
        <h3>Siste bytter</h3>${done.length ? done.map(t => `<div class="trade small">${esc(t.from)} ga ${tline(t)} ↔ ${esc(t.to)} ga <b>${esc(t.reply.name || SPECIES[t.reply.species].name)}</b> nv ${t.reply.level}</div>`).join('') : '<p class="muted">Ingen ennå.</p>'}`;
      body.querySelector('[data-new]').onclick = () => close({ a: 'new' });
      body.querySelectorAll('[data-accept]').forEach(b => b.onclick = () => close({ a: 'accept', id: +b.dataset.accept }));
      body.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => close({ a: 'cancel', id: +b.dataset.cancel }));
    });
    if (!action) return;
    try {
      let r = null;
      if (action.a === 'new') {
        const uidPick = await pickMonPanel('Hvilken vil du tilby?');
        if (!uidPick) continue;
        const want = prompt('Hva ønsker du deg tilbake? (valgfritt)', '') ?? null;
        if (want === null) continue;
        r = await Api.call('trade_create', { mon: uidPick, want, rev: game.rev });
        toast('Tilbudet er lagt ut!');
      } else if (action.a === 'accept') {
        const uidPick = await pickMonPanel('Hvilken gir du i bytte?');
        if (!uidPick) continue;
        r = await Api.call('trade_accept', { id: action.id, mon: uidPick, rev: game.rev });
        toast('Byttet er gjennomført!');
      } else if (action.a === 'cancel') {
        r = await Api.call('trade_cancel', { id: action.id });
        toast('Tilbudet er trukket tilbake.');
      }
      if (r) game.adoptServerSave(r.save, r.rev);
    } catch (e) {
      if (e.conflict) { await game.syncServer().catch(() => {}); toast('Lagringen ble oppdatert – prøv igjen.'); }
      else toast(e.message);
    }
  }
}

async function pvpPanel() {
  const target = await UI.panel('Utfordre en venn', async (body, close) => {
    body.innerHTML = '<p class="muted">Laster...</p>';
    try {
      const { players } = await Api.call('leaderboard');
      const others = players.filter(p => p.username !== game.username && p.hasTeam);
      body.innerHTML = '<p class="muted">Du kjemper mot vennens lagrede lag. Laget deres styres av datamaskinen, og ingen mister noe.</p>' +
        (others.map(p => `<p><button data-u="${esc(p.username)}">${esc(p.username)}</button> <small>${p.badges} tilbud · beste nv ${p.best}</small></p>`).join('') || '<p>Ingen andre spillere med lag ennå.</p>');
      body.querySelectorAll('[data-u]').forEach(b => b.onclick = () => close(b.dataset.u));
    } catch (e) { body.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  });
  if (!target) return;
  let team;
  try { ({ team } = await Api.call('team', { user: target })); } catch (e) { return UI.say(e.message); }
  const enemy = team.filter(m => SPECIES[m.species]).map(m => {
    const mon = createMon(m.species, m.level, target);
    if (Array.isArray(m.moves) && m.moves.every(id => MOVES[id])) mon.moves = m.moves.slice(0, 4);
    if (m.nick) mon.nick = m.nick;
    return mon;
  });
  if (!enemy.length) return UI.say('Laget kunne ikke lastes.');
  const backup = game.save.party.map(m => m.hp);
  const r = await runBattle(game, { team: enemy, pvp: target });
  if (r === 'win') { game.save.stats.pvpWins++; await UI.say(`Du slo ${target}! (+1 PvP-seier)`); }
  else await UI.say(`${target} vant denne gangen.`);
  game.save.party.forEach((m, i) => { m.hp = backup[i] ?? m.hp; }); // PvP er bare trening – HP tilbakestilles
  game.autosave();
}

boot();
