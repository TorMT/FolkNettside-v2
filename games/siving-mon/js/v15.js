// V15: sosiale bonussystemer. Alt er frivillig; singleplayer fungerer alene og krever ingenting herfra.
// - Synlige venner: i hub-områdene (Samfundet, Gløshaugen, Stripa, Hovedbygningen) sendes posisjonen med pingen, og
//   andre spillere der vises som halvgjennomsiktige figurer med navn.
// - Hybelbesøk: les en annen spillers hybel (pynt, titler, undergrupper, medaljer og lag) fra serveren. Aldri sanntid.
// - Fiskekonkurranse (lørdag): fangster med fiskestang gir poeng i en ukentlig toppliste.
// - Samfundet-turnering (fredag): tre runder mot andre spilleres lagrede lag, styrt av datamaskinen.
const V15 = (() => {
  const HUB_MAPS = new Set(['samfundet', 'stripa', 'hovedbygningen']), HUB_REGIONS = new Set(['samfundet', 'glos']);
  function inHub() {
    const s = game.save; if (!s) return false;
    if (HUB_MAPS.has(s.map)) return true;
    return s.map === OW && HUB_REGIONS.has(regionAt(curMap(), s.x, s.y));
  }
  window.v15HubPos = () => (inHub() && Settings.cfg.live !== false ? { map: game.save.map, x: game.save.x, y: game.save.y } : {});
  // Andre spillere i samme hub-område tegnes over kartet (ikke solide, ingen kollisjon)
  const baseWorld = drawWorld;
  drawWorld = function (ctx, m, player) {
    baseWorld(ctx, m, player);
    const st = typeof Net !== 'undefined' && Net.state; if (!st || !st.online || !inHub() || (typeof Live !== 'undefined' && Live.supported)) return;   // ny server: js/live.js tegner dem
    const fx = player.x + (player.ox || 0) / TILE, fy = player.y + (player.oy || 0) / TILE;
    const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
    const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
    const t = performance.now() / 1000;
    for (const o of st.online) {
      if (o.map !== m.id || o.x === null || (o.x === player.x && o.y === player.y)) continue;
      const px = Math.round((o.x - camX) * TILE), py = Math.round((o.y - camY) * TILE);
      if (px < -TILE || py < -TILE || px > VIEW_W * TILE || py > VIEW_H * TILE) continue;
      ctx.save(); ctx.globalAlpha = 0.75;
      drawPerson(ctx, px, py, '#64748b', 'down', false, (typeof SKINS !== 'undefined' && SKINS[o.skin]?.sprite) || 'spiller_01', false, t);
      ctx.restore();
      ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; const w = ctx.measureText(o.username).width + 8;
      ctx.fillStyle = 'rgba(15,23,42,.75)'; ctx.fillRect(px + 16 - w / 2, py - 14, w, 14); ctx.fillStyle = '#e2e8f0'; ctx.fillText(o.username, px + 16, py - 3);
    }
  };

  // ---------- Hybelbesøk ----------
  async function visit(user) {
    let v;
    try { v = await Api.call('visit', { user }); } catch (e) { return UI.say(e.message || 'Kunne ikke besøke hybelen.'); }
    const hybel = getMap('hybel'), slots = (V8D_RT && V8D_RT.DECOR_SLOTS) || [];
    const cells = [];
    for (let y = 0; y < hybel.h; y++) for (let x = 0; x < hybel.w; x++) {
      const d = v.decor[x + ',' + y], ch = hybel.tiles[y][x], dec = d && V8D.decor[d];
      cells.push(`<div title="${dec ? esc(dec.name) : ''}" style="width:30px;height:30px;background:${ch === '#' ? '#475569' : '#b98f58'};display:flex;align-items:center;justify-content:center">${dec ? `<img src="${dec.img}" width="28" height="28" style="image-rendering:pixelated" alt="">` : ''}</div>`);
    }
    const team = (v.team || []).map(m => `<span class="chip">${esc((SPECIES[m.species] || {}).name || '?')} lv ${m.level | 0}</span>`).join(' ');
    return UI.panel(`Hybelen til ${v.username}`, body => {
      body.innerHTML = `<p class="small muted">${esc(v.rank)} · ${v.medals.length} medaljer · ${v.achievements} prestasjoner</p>
        <div style="display:grid;grid-template-columns:repeat(${hybel.w},30px);gap:1px;width:max-content;border:2px solid #1e293b">${cells.join('')}</div>
        <p class="small muted">${Object.keys(v.decor).length ? 'Pynten står der eieren satte den.' : 'Ingen pynt ennå.'}</p>
        ${v.titles.length ? `<h3>Titler</h3><p class="small">${v.titles.map(esc).join(' · ')}</p>` : ''}
        ${v.guilds.length ? `<h3>Undergrupper</h3><p class="small">${v.guilds.map(g => esc((V8D.guilds.find(x => x.id === g) || {}).name || g)).join(' · ')}</p>` : ''}
        <h3>Laget</h3><p>${team || '<span class="muted">Ingen monstre på laget.</span>'}</p>`;
    });
  }
  window.v15Visit = visit;

  // ---------- Fiskekonkurranse (lørdag) ----------
  // Ukedag i norsk tid (1 = mandag … 7 = søndag), samme som serveren bruker
  const isDay = n => { try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', weekday: 'short' }).format(new Date()) === ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][n - 1]; } catch (e) { return new Date().getDay() === n % 7; } };
  const baseAfter = achievementsAfterBattle;
  achievementsAfterBattle = function (opts, result, info) {
    baseAfter(opts, result, info);
    if (result !== 'caught' || !(V8D_RT && V8D_RT.fishing) || !Api.token || !isDay(6) || (typeof DEV !== 'undefined' && DEV.on)) return;
    const mon = opts.team && opts.team[0]; if (!mon) return;
    const rare = (typeof WEATHER_POLICY !== 'undefined' && WEATHER_POLICY.restricted.includes(mon.species)) ? 2 : 1;
    const points = Math.min(60, Math.round((mon.level + (mon.shiny ? 30 : 0)) * rare));
    Api.call('fish_score', { points }).then(r => toast(`🎣 Fiskekonkurransen: +${points} poeng (${r.points} totalt i dag)`)).catch(() => {});
  };
  async function fishBoard(G) {
    let b; try { b = await Api.call('fish_board', {}); } catch (e) { return G.say('Resultattavla er ikke tilgjengelig akkurat nå.'); }
    await G.say(b.saturday ? 'Fiskekonkurransen pågår i dag! Alle fangster med fiskestang gir poeng.' : 'Fiskekonkurransen er på lørdager. Her er resultatene denne uka.');
    await G.say(b.top.length ? b.top.slice(0, 5).map((r, i) => `${i + 1}. ${r.username}: ${r.points}`).join(' · ') : 'Ingen fangster registrert ennå denne uka.');
  }

  // ---------- Samfundet-turnering (fredag) ----------
  async function tournament(G) {
    const s = game.save, week = (() => { const d = new Date(); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); })();
    if (!Api.token) return G.say('Frivillig: «Turneringen er for innloggede studenter. Logg inn, så setter vi deg opp på lista!»');
    if (!isDay(5)) return G.say('Frivillig: «Samfundet-turneringen er hver fredag. Kom tilbake da!»');
    if ((s.flags.v15_tour_won || '') === week) return G.say('Frivillig: «Du har allerede vunnet denne uka. Gratulerer igjen!»');
    if (!alive(s.party).length) return G.say('Frivillig: «Du trenger et lag som kan kjempe.»');
    if (!await G.yes('Frivillig: «Tre kamper, ingen pause. Taper du, er du ute. Vil du være med?»')) return;
    let r; try { r = await Api.call('tour_ghosts', {}); } catch (e) { return G.say(e.message || 'Turneringen er ikke tilgjengelig akkurat nå.'); }
    if (!r.opponents.length) return G.say('Frivillig: «Ingen andre lag er påmeldt ennå. Prøv igjen senere!»');
    const top = Math.max(...s.party.map(m => m.level));
    for (const [i, o] of r.opponents.entries()) {
      await G.say(`Runde ${i + 1}: ${o.username} sitt lag!`);
      const team = o.team.slice(0, 6).filter(m => SPECIES[m.species]).map(m => [SPECIES[m.species].name, Math.max(5, Math.min(100, Math.round(top * (0.9 + i * 0.05))))]);
      const res = await G.battleTeam(o.username, team, { noBlackout: true });
      healAll(s.party);
      if (res !== 'win') { await G.say('Frivillig: «Godt kjempet! Laget ditt er leget opp. Prøv igjen neste fredag.»'); game.autosave(); return; }
    }
    s.flags.v15_tour_won = week; s.money += 1500; G.give('prokapsel', 5);
    await G.say('Du vant Samfundet-turneringen! Du fikk 1500 kr og 5 Pro-kapsler.'); game.autosave();
  }
  // ---------- Felles bosskamp: to spillere slår mot samme sjef. Hver tar opptil to kamper; ved 100 % får begge premie. ----------
  const COOP_BOSS = 'Massivtrus';   // tung Tre/Stål-art; hver spiller kan bidra med høyst 60 %, så den må slås sammen
  const COOP_PRIZE = { money: 1000, item: 'prokapsel', qty: 3 };
  function coopBoss(top) {
    const sp = ID[COOP_BOSS] ?? Object.values(SPECIES).sort((x, y) => y.base.reduce((a, b) => a + b, 0) - x.base.reduce((a, b) => a + b, 0))[0].id;
    return createMon(sp, Math.min(100, top + 6));
  }
  async function coopClaim(G, c) {
    const s = game.save, key = 'v15_coop_' + c.id;
    if (!c.done || s.flags[key]) return false;
    s.flags[key] = true; s.money += COOP_PRIZE.money; G.give(COOP_PRIZE.item, COOP_PRIZE.qty); game.autosave();
    await G.say(`Sjefen er slått sammen med ${c.partner}! Du fikk ${COOP_PRIZE.money} kr og ${COOP_PRIZE.qty} × ${ITEMS[COOP_PRIZE.item].name}.`);
    return true;
  }
  async function coop(G) {
    const s = game.save;
    if (!Api.token) return G.say('Frivillig: «Felles bosskamp er for innloggede studenter.»');
    let c; try { c = await Api.call('coop_state', {}); } catch (e) { return G.say('Felles bosskamp er ikke tilgjengelig akkurat nå.'); }
    if (c.active && await coopClaim(G, c)) return;
    if (!c.active || c.done) {
      const others = (Net.state?.online || []).filter(o => o.hasTeam).map(o => o.username);
      if (!others.length) return G.say('Frivillig: «Felles bosskamp krever en makker som er pålogget nå. Ingen andre er inne akkurat nå.»');
      const i = await G.choose('Frivillig: «Hvem vil du ta sjefen sammen med?»', [...others.slice(0, 6), 'Avbryt']);
      if (i < 0 || i >= Math.min(6, others.length)) return;
      try { c = await Api.call('coop_start', { user: others[i] }); } catch (e) { return G.say(e.message || 'Kunne ikke starte.'); }
      await G.say(`Frivillig: «Dere har 30 minutter. Hver av dere får to forsøk og kan bidra med høyst 60 %, så dere må begge være med. ${others[i]} kan bli med ved å snakke med meg.»`);
    }
    await G.say(`Felles sjef med ${c.partner}: ${c.progress} % slått. Dine forsøk: ${c.myHits}/2 · ${c.partner}: ${c.partnerHits}/2.`);
    if (c.myHits >= 2) return G.say('Du har brukt begge forsøkene. Nå er det makkerens tur.');
    if (!alive(s.party).length) return G.say('Frivillig: «Du trenger et lag som kan kjempe.»');
    if (!await G.yes('Ta et forsøk mot sjefen nå?')) return;
    const top = Math.max(...s.party.map(m => m.level)), boss = coopBoss(top), full = boss.hp;
    const res = await runBattle({ team: [boss], trainerName: 'Felles sjef', coop: true });
    const pct = res === 'win' ? 100 : Math.round(Math.max(0, 1 - Math.max(0, boss.hp) / full) * 100);
    healAll(s.party); game.autosave();
    try { c = await Api.call('coop_hit', { pct }); } catch (e) { return G.say(e.message || 'Skaden ble ikke registrert.'); }
    await G.say(`Forsøket ditt tok ${pct} % av sjefen (du kan bidra med høyst 60 % totalt). Til sammen: ${c.progress} %.`);
    await coopClaim(G, c);
  }
  async function volunteer(G) {
    const i = await G.choose('Frivillig: «Hva kan jeg hjelpe med?»', ['Samfundet-turneringen (fredag)', 'Felles bosskamp (to spillere)', 'Ingenting']);
    if (i === 0) return tournament(G);
    if (i === 1) return coop(G);
  }
  return { visit, fishBoard, tournament, coop, volunteer, inHub };
})();
EVENTS.v15_turnering = G => V15.volunteer(G);
EVENTS.v15_fisketavle = G => V15.fishBoard(G);
