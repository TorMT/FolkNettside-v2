// Siving-Mon – venner på kartet. Andre innloggede spillere på samme kart går rundt med følgesvennen sin,
// og du kan gå bort til dem for å utfordre, bytte, besøke hybelen eller sende en reaksjon.
// Hver spiller sender de siste rutene sine, så figuren går samme vei her og ikke gjennom vegger (vel ett sekund etter).
// Uten den nye serveren («live» er ukjent) slår dette seg av, og den gamle hub-visningen i v15.js brukes.
const Live = (() => {
  const POLL_MS = 1500, TRAIL = 32, EMOTES = ['', '👋', '😂', '🔥', '❤️'], PRIVATE = new Set(['hybel']);
  const peers = new Map(), greeted = new Set();
  const me = { map: null, x: 0, y: 0, n: 0, path: [], emote: 0, shown: 0, shownAt: 0 };
  const L = { supported: false, off: false, peers };

  // Egne ruter: kalles hvert bilde, så også belter, heiser og skriptede flytt blir med
  function track() {
    const s = game.save;
    if (me.map !== s.map) { me.map = s.map; me.path = []; me.x = s.x; me.y = s.y; me.path.push(s.x + ',' + s.y); return; }
    if (me.x === s.x && me.y === s.y) return;
    me.x = s.x; me.y = s.y; me.n++;
    me.path.push(s.x + ',' + s.y); if (me.path.length > TRAIL) me.path.shift();
  }
  const others = () => (typeof Net !== 'undefined' && Net.state?.online?.length) || 0;
  async function poll() {
    let wait = POLL_MS;
    try {
      if (!L.off && Api.token && game.save && !document.hidden && others() && !(typeof DEV !== 'undefined' && DEV.on)) {
        track();
        const s = game.save, mon = followerMon(), hidden = Settings.cfg.live === false || PRIVATE.has(s.map);
        const battle = !document.getElementById('battle').hidden, map = s.map, emote = me.emote;
        const r = await Api.call('live', hidden ? { map, hidden: 1 } : { map, x: s.x, y: s.y, dir: s.dir, path: me.path.join(';'), n: me.n,
          species: mon ? mon.species : 0, shiny: mon?.shiny ? 1 : '', skin: s.skinId || 'standard', status: Net.inDuel ? 'duel' : battle ? 'battle' : 'idle', emote });
        L.supported = true;
        if (me.emote === emote) me.emote = 0;
        if (game.save && game.save.map === map) receive(r.peers || [], map);
      } else if (!others()) peers.clear();
    } catch (e) {
      if (/ukjent/i.test(e.message || '')) { L.off = true; peers.clear(); }   // gammel server
      else wait = 8000;
    }
    setTimeout(poll, wait);
  }
  const tile = str => str.split(',').map(Number);
  // Slår sammen svaret med figurene vi alt har: nye ruter legges i kø, ellers flyttes figuren rett dit
  function receive(list, map) {
    const seen = new Set();
    for (const o of list) {
      seen.add(o.username);
      let p = peers.get(o.username);
      const path = o.path ? o.path.split(';').map(tile) : [];
      const fresh = !p || p.map !== map, steps = fresh ? 0 : o.n - p.n;
      if (fresh || steps < 0 || steps > path.length - 1) {
        p = { ...(p || {}), map, x: o.x, y: o.y, from: [o.x, o.y], tail: path.length > 1 ? path[path.length - 2] : [o.x, o.y], prevTail: null, queue: [], t0: 0, dur: 150, face: o.dir };
        peers.set(o.username, p);
      } else if (steps) p.queue.push(...path.slice(-steps));
      p.name = o.username; p.n = o.n; p.dir = o.dir; p.skin = o.skin; p.species = o.species; p.shiny = o.shiny; p.status = o.status;
      if (o.emote && o.emoteAt !== p.emoteAt) { p.emoteAt = o.emoteAt; p.emote = o.emote; p.emoteShown = performance.now(); Sound.sfx('alert'); }
      if (!greeted.has(o.username)) { greeted.add(o.username); toast(`👋 ${o.username} er her`, 'accent'); }
    }
    for (const k of peers.keys()) if (!seen.has(k)) peers.delete(k);
  }
  const dirOf = (a, b) => (b[0] > a[0] ? 'right' : b[0] < a[0] ? 'left' : b[1] > a[1] ? 'down' : 'up');
  // Neste rute fra køen. Lang kø = gå fortere så de ikke sakker akterut; hopp (portal, heis) tas uten gange.
  function advance(p, now) {
    if (now - p.t0 < p.dur || !p.queue.length) return;
    const to = p.queue.shift(), from = [p.x, p.y];
    const jump = Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]) > 1;
    p.prevTail = jump ? to : p.tail; p.tail = jump ? to : from; p.from = jump ? to : from; p.x = to[0]; p.y = to[1];
    if (!jump) p.face = dirOf(from, to);
    p.t0 = now; p.dur = p.queue.length > 14 ? 75 : p.queue.length > 7 ? 110 : 150;
  }
  function bubble(ctx, cx, y, text, font, bg) {
    ctx.font = font; ctx.textAlign = 'center';
    const w = ctx.measureText(text).width + 10;
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(cx - w / 2, y - 13, w, 16, 5); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.fillText(text, cx, y - 1);
  }
  // Kalles fra drawWorld: legger vennene inn i samme høydesortering som andre personer
  window.livePersons = (persons, ctx, m, camX, camY, t) => {
    if (!game.save) return;
    track();
    const now = performance.now();
    if (me.shown && now - me.shownAt < 3000) {
      const s = game.save;
      persons.push({ y: s.y + 0.5, draw: () => bubble(ctx, (s.x - camX) * TILE + 16, (s.y - camY) * TILE - 18, EMOTES[me.shown], '16px system-ui', 'rgba(15,23,42,.8)') });
    }
    for (const p of peers.values()) {
      if (p.map !== m.id) continue;
      advance(p, now);
      const k = p.t0 ? Math.min(1, (now - p.t0) / p.dur) : 1, moving = k < 1 || p.queue.length > 0;
      const rx = p.from[0] + (p.x - p.from[0]) * k, ry = p.from[1] + (p.y - p.from[1]) * k;
      const px = (rx - camX) * TILE, py = (ry - camY) * TILE;
      const W = VIEW_W * TILE, H = VIEW_H * TILE;
      if (px < -TILE * 3 || py < -TILE * 3 || px > W + TILE * 2 || py > H + TILE * 2) continue;
      if (p.species && FOLLOWERS.species[p.species] && (p.tail[0] !== p.x || p.tail[1] !== p.y) && tileAt(m, p.tail[0], p.tail[1]) !== '~') {
        // Følgesvennen går mot ruta figuren nettopp forlot, fra ruta før
        const from = p.prevTail || p.tail, fx = from[0] + (p.tail[0] - from[0]) * k, fy = from[1] + (p.tail[1] - from[1]) * k;
        const sx = (fx - camX) * TILE, sy = (fy - camY) * TILE, face = dirOf(p.tail, [p.x, p.y]);
        persons.push({ y: fy - 0.02, draw: () => drawFollower(ctx, sx, sy, { species: p.species, shiny: p.shiny, dir: face, moving }, t) });
      }
      persons.push({ y: ry, draw: () => {
        drawPerson(ctx, px, py, '#64748b', moving ? p.face : p.dir, false, (typeof SKINS !== 'undefined' && SKINS[p.skin]?.sprite) || 'spiller_01', moving, t);
        bubble(ctx, px + 16, py - 13, p.status === 'idle' ? p.name : `⚔️ ${p.name}`, 'bold 11px system-ui', 'rgba(15,23,42,.72)');
        if (p.emote && now - p.emoteShown < 3000) bubble(ctx, px + 16, py - 31, EMOTES[p.emote], '16px system-ui', 'rgba(15,23,42,.8)');
      } });
    }
  };
  L.at = (map, x, y) => [...peers.values()].find(p => p.map === map && p.x === x && p.y === y) || null;
  L.react = i => { me.emote = me.shown = i; me.shownAt = performance.now(); };
  async function menu(p) {
    Sound.sfx('select');
    const i = await UI.choose(`${esc(p.name)}${p.status === 'idle' ? '' : ' (midt i en kamp)'}`,
      ['⚔️ Utfordre', '🔁 Bytte', '🏠 Se hybelen', '👋 Reager', 'Lukk'], { columns: 2 });
    if (i === 0) return challengePlayer(p.name);
    if (i === 1) return newTradeOffer(p.name);
    if (i === 2) return v15Visit(p.name);
    if (i === 3) {
      const j = await UI.choose('Hvilken reaksjon?', [...EMOTES.slice(1), 'Avbryt'], { columns: 2 });
      if (j >= 0 && j < EMOTES.length - 1) L.react(j + 1);
    }
  }
  const baseInteract = interact;
  interact = async function () {
    if (game.busy || !game.save) return;
    const s = game.save, m = curMap(), [dx, dy] = DIRV[s.dir];
    const p = !objAt(m, s.x + dx, s.y + dy) && (L.at(m.id, s.x + dx, s.y + dy) || L.at(m.id, s.x, s.y));
    if (p) return withBusy(() => menu(p));
    return baseInteract();
  };
  setTimeout(poll, POLL_MS);
  return L;
})();
