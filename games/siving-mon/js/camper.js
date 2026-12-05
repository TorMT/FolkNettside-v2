// V8: Mars og Lille i campervanen på Tyholt-jordet (pensjonat + magisk god middag) og den mystiske TISK-rekruttereren.
// Pensjonatet: to plasser, gratis. Hvert ekte steg spilleren går (gange, løp, sykkel) gir 1 XP til hvert monster som bor der,
// maks 20 000 steg per opphold. XP-en gis først ved henting, med vanlige level-opp, angrepslæring og vanlig utvikling.

const CAMPER = { slots: 2, maxSteps: 20000, friendSteps: 128, friendGain: 5 };

function daycare() {
  const s = game.save;
  if (!s.daycare || !Array.isArray(s.daycare.slots)) s.daycare = { version: 1, slots: [] };
  return s.daycare;
}
// Kalles fra step() etter et faktisk steg til en ny rute. Buss, dører, veggstøt og venting teller ikke.
function daycareStep() {
  const d = game.save && game.save.daycare;
  if (!d || !d.slots.length) return;
  for (const sl of d.slots) if (sl.steps < CAMPER.maxSteps) sl.steps++;
}
// XP-en monsteret har tjent (stopper ved level 100)
function daycareXp(sl) { return Math.max(0, Math.min(sl.steps, xpForLevel(100) - sl.mon.xp)); }
function daycareLevel(sl) { let l = sl.mon.level; const xp = sl.mon.xp + daycareXp(sl); while (l < 100 && xp >= xpForLevel(l + 1)) l++; return l; }
// Lagringsmigrering: monstre i pensjonatet er en egen plass, ikke en del av laget eller boksen
function v8Normalize(save) {
  if (!save.daycare || !Array.isArray(save.daycare.slots)) save.daycare = { version: 1, slots: [] };
  save.daycare.slots = save.daycare.slots.filter(sl => sl && sl.mon && SPECIES[sl.mon.species]).map(sl => Object.assign(sl, { steps: Math.max(0, Math.min(CAMPER.maxSteps, sl.steps | 0)) }));
  // Gamle lagringer som allerede har TISK: medlem uten at gratulasjonsscenen spilles i ettertid
  if (save.achievements && save.achievements.tisk && !save.flags.v8_tisk_scene) { save.flags.v8_tisk_member = true; save.flags.v8_tisk_scene = 'done'; }
}

const HOSTS = 'Mars og Lille';
E.camper = async (G, o) => {
  const d = daycare();
  if (!G.flag('v8_camper_met')) {
    await G.scene([['Mars', 'Hei! Vi er Mars og Lille. Vil du at vi skal passe på et av monstrene dine?'],
      ['Lille', 'Vi har plass til to. De får tur, trening og magisk god middag.'],
      ['Mars', 'Mens du er ute og går, får de erfaring. Bare kom tilbake når det passer.']]);
    G.set('v8_camper_met'); game.autosave();
  } else {
    const ready = d.slots.find(sl => daycareLevel(sl) > sl.mon.level);
    if (ready) await G.scene([['Lille', `${monName(ready.mon)} har vokst mens du var borte! Den virker klar for å bli hentet.`]]);
    else await G.scene([[Math.random() < 0.5 ? 'Mars' : 'Lille', ['Det er alltid plass til en ekstra rundt bordet.', 'Middag først. Pensum etterpå.'][Math.floor(Math.random() * 2)]]]);
  }
  for (;;) {
    const opts = ['Lever et Siving-Mon', 'Hent et Siving-Mon', 'Magisk god middag', 'Hvordan fungerer det?', 'Gå videre'];
    const status = d.slots.length ? d.slots.map(sl => `${monName(sl.mon)} (lv ${sl.mon.level} → ${daycareLevel(sl)})`).join(', ') : 'ingen';
    const pick = await UI.choose(`I campervanen: ${status}.`, opts);
    if (pick === 0) await camperDeposit(G);
    else if (pick === 1) await camperRetrieve(G);
    else if (pick === 2) {
      healAll(game.save.party); Sound.sfx('heal');
      await G.scene([['Lille', 'Her har dere magisk god middag!'], ['Mars', 'Spis opp, så er dere klare for neste etappe.']]);
      await G.say('Laget fikk full HP og PP, og alle statusproblemer forsvant.');
      game.autosave();
    } else if (pick === 3) {
      await G.scene([['Mars', 'Vi har plass til to. De blir med oss på tur mens du går rundt.'],
        ['Lille', 'For hvert steg du tar, får de litt erfaring. Når du henter dem, får de alt på én gang.'],
        ['Mars', 'Angrep lærer de bare hvis du sier ja. Og de utvikler seg bare hvis du vil det.'],
        ['Lille', 'Det er gratis. Middagen også.']]);
    } else return;
  }
};

async function camperDeposit(G) {
  const s = game.save, d = daycare();
  if (d.slots.length >= CAMPER.slots) return G.scene([['Mars', 'Begge plassene er opptatt. Hent et av monstrene først.']]);
  if (s.party.length < 2) return G.scene([['Lille', 'Du har bare ett monster med deg. Det trenger du selv!']]);
  const uid = await UI.panel('Hvem skal bo i campervanen?', (body, close) => {
    body.innerHTML = s.party.map(m => monCard(m, `<div class="mon-actions"><button class="big" data-pick="${m.uid}">Lever</button></div>`)).join('') +
      '<p class="muted small">Monsteret får 1 XP for hvert steg du går, og alt gis når du henter det.</p>';
    paintMonCanvases(body);
    body.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => close(b.dataset.pick));
  });
  const mon = s.party.find(m => m.uid === uid);
  if (!mon) return;
  if (!s.party.some(m => m !== mon && m.hp > 0)) return G.scene([['Mars', 'Da står du uten et monster som kan kjempe. Ta med deg et av dem!']]);
  s.party.splice(s.party.indexOf(mon), 1);
  d.slots.push({ mon, steps: 0, depositLevel: mon.level, depositXp: mon.xp, depositAt: Date.now() });
  if (typeof followerReset === 'function') followerReset();
  syncWorldState(); game.autosave();
  await G.scene([['Mars', `Da blir ${monName(mon)} med oss en stund. Vi tar godt vare på den!`]]);
}

async function camperRetrieve(G) {
  const s = game.save, d = daycare();
  if (!d.slots.length) return G.scene([['Lille', 'Vi passer ikke på noen av monstrene dine nå.']]);
  let sl = d.slots[0];
  if (d.slots.length > 1) {
    const i = await UI.choose('Hvem vil du hente?', [...d.slots.map(x => `${monName(x.mon)} (lv ${x.mon.level} → ${daycareLevel(x)})`), 'Avbryt']);
    if (!d.slots[i]) return;
    sl = d.slots[i];
  }
  const mon = sl.mon, xp = daycareXp(sl), steps = sl.steps;
  // Flytt monsteret tilbake før XP-en gis, så en avbrutt henting aldri gir dobbelt eller mister monsteret
  d.slots.splice(d.slots.indexOf(sl), 1);
  const toBox = s.party.length >= 6;
  if (toBox) s.box.push(mon); else s.party.push(mon);
  game.autosave();
  await G.scene([['Lille', 'Se hvem som har blitt større! Middagen er klar.']]);
  const say = t => G.say(t);
  if (xp > 0) await gainXp(mon, xp, say);
  else await G.say(`${monName(mon)} er like sterk som før. Gå en tur, så får den erfaring neste gang!`);
  healMon(mon);
  if (steps >= CAMPER.friendSteps && typeof addFriend === 'function') addFriend(mon, CAMPER.friendGain);
  if (!toBox) await checkEvolution(mon, say);
  if (toBox) await G.say(`Laget ditt er fullt, så ${monName(mon)} ble sendt til lagringsboksen.`);
  syncWorldState(); game.autosave();
}

// ---------- Den mystiske TISK-rekruttereren ----------
// Står ved Tyholttårnet, anbefaler TISK, nekter å forklare og løper av gårde. Kommer tilbake ved neste områdeskifte.
const NPC_AWAY = {};                     // talk-id → true mens NPC-en er «løpt vekk» (til neste områdeskifte)
function npcAwayReset() { for (const k of Object.keys(NPC_AWAY)) delete NPC_AWAY[k]; }

// Korteste fri vei for en NPC (bare tomme, gåbare ruter; aldri gjennom spilleren, følgeren eller andre objekter)
function npcFree(m, x, y) {
  const s = game.save, fv = typeof followerView === 'function' ? followerView() : null;
  if (!walkable(m, x, y) || WATER.has(tileAt(m, x, y))) return false;
  if (x === s.x && y === s.y) return false;
  if (fv && fv.x === x && fv.y === y) return false;
  const o = m.objects[x + ',' + y];
  return !o || (o.type !== 'npc' && o.type !== 'warp' && !objBlocks(o)) ;
}
function objBlocks(o) { return ['npc', 'sign', 'switch', 'node', 'thing', 'deco', 'item', 'gate', 'slot'].includes(o.type); }
// BFS fra (x,y). Returnerer avstand og forelder for alle nåbare ruter innen maks steg.
function npcBfs(m, x, y, max) {
  const key = (a, b) => a + ',' + b, seen = new Map([[key(x, y), null]]), dist = new Map([[key(x, y), 0]]), q = [[x, y]];
  while (q.length) {
    const [cx, cy] = q.shift(), dd = dist.get(key(cx, cy));
    if (dd >= max) continue;
    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nx = cx + dx, ny = cy + dy, k = key(nx, ny);
      if (seen.has(k) || !npcFree(m, nx, ny)) continue;
      seen.set(k, [cx, cy]); dist.set(k, dd + 1); q.push([nx, ny]);
    }
  }
  return { seen, dist, path(tx, ty) { const out = []; let p = [tx, ty]; while (p) { out.unshift(p); p = seen.get(key(p[0], p[1])); } return out; } };
}
// Animerer en NPC langs en rute (ruter i rekkefølge, første er der den står)
async function npcRun(m, o, path, ms) {
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1], [bx, by] = path[i];
    o.dir = bx > ax ? 'right' : bx < ax ? 'left' : by > ay ? 'down' : 'up'; o.idleDir = null; o.moving = true;
    delete m.objects[ax + ',' + ay]; o.x = bx; o.y = by; m.objects[bx + ',' + by] = o;
    const t0 = performance.now();
    await new Promise(res => {
      const tick = now => { const p = Math.min(1, (now - t0) / ms); o.rx = ax + (bx - ax) * p; o.ry = ay + (by - ay) * p; if (p < 1) requestAnimationFrame(tick); else res(); };
      requestAnimationFrame(tick);
    });
  }
  o.moving = false; o.rx = o.ry = undefined;
}
// Flytter en NPC tilbake til startplassen sin (usynlig, f.eks. når den har løpt vekk)
function npcHome(m, o) {
  if (!o.home) return;
  delete m.objects[o.x + ',' + o.y];
  o.x = o.home[0]; o.y = o.home[1]; o.dir = o.home[2]; o.rx = o.ry = undefined; o.moving = false;
  m.objects[o.x + ',' + o.y] = o;
}
// Løper bort fra spilleren (opptil 8 ruter, dobbel fart), forsvinner, og står klar hjemme igjen ved neste områdeskifte
async function npcRunAway(m, o, maxSteps = 8) {
  o.home = o.home || [o.x, o.y, o.dir];
  const s = game.save, b = npcBfs(m, o.x, o.y, maxSteps);
  let best = null, bestScore = -1;
  for (const [k, dd] of b.dist) {
    const [x, y] = k.split(',').map(Number);
    const score = Math.abs(x - s.x) + Math.abs(y - s.y) + dd * 0.1;
    if (dd > 0 && score > bestScore) { best = [x, y]; bestScore = score; }
  }
  if (best) await npcRun(m, o, b.path(best[0], best[1]), STEP_MS / 2);
  NPC_AWAY[o.talk] = true;
  npcHome(m, o);
}

const TISK_WHO = 'Mystisk student', TISK_NAME = 'TISK-rekruttereren';
E.tisk_rekrutterer = async (G, o) => {
  const m = curMap();
  if (game.save.achievements.tisk) return G.scene([[TISK_NAME, 'Der er du, ja! Godt å se et medlem ute på tur.'], [TISK_NAME, 'Vi snakkes på fjellet!']]);
  const me = game.save.name || 'Du';
  if (!G.flag('v8_tisk_hint_seen')) {
    await G.scene([[TISK_WHO, 'Du burde bli med i TISK.'], [me, 'Hva er TISK?'], [TISK_WHO, 'Det kan jeg ikke fortelle deg.'],
      [me, 'Men hvordan blir jeg med?'], [TISK_WHO, 'Se deg litt rundt her, så finner du det vel ut.'], [TISK_WHO, 'Nei, nå må jeg gå ... blonde skibabes ...']]);
    G.set('v8_tisk_hint_seen'); game.autosave();
  } else await G.scene([[TISK_WHO, 'Jeg har sagt det jeg kan si om TISK. Lykke til!'], [TISK_WHO, '... blonde skibabes ...']]);
  if (o && m.id === OW) await npcRunAway(m, o);
};

// Første gyldige TISK-runde: achievement, skin og medlemskap er allerede lagret. Scenen kjøres én gang når spillet er ledig,
// også etter en omlasting midt i den (status «pending»). Senere runder gir ikke ny gratulasjon.
function tiskSceneDue() { return game.save && game.save.flags.v8_tisk_scene === 'pending' && game.save.map === OW; }
async function tiskCongrats() {
  const s = game.save, m = curMap();
  const rec = Object.values(m.objects).find(o => o.talk === 'tisk_rekrutterer');
  const me = s.name || 'Du';
  let ran = null;
  try {
    if (rec) { rec.home = rec.home || [rec.x, rec.y, rec.dir]; NPC_AWAY[rec.talk] = true; }   // ropet kommer fra utenfor bildet
    await UI.say('???: «VENT! VENT LITT!»');
    // Finn en fri rute ved siden av spilleren, og et startpunkt 5–7 ruter unna med fri vei dit
    if (rec) {
      const adj = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => [s.x + dx, s.y + dy]).filter(([x, y]) => npcFree(m, x, y));
      let start = null, end = null;
      for (const a of adj) {
        const b2 = npcBfs(m, a[0], a[1], 7);
        for (const [k, dd] of b2.dist) if (dd >= 5 && (!start || dd > start.dd)) { const [x, y] = k.split(',').map(Number); start = { x, y, dd, b: b2 }; end = a; }
        if (start) break;
      }
      if (start) {
        const path = start.b.path(start.x, start.y).reverse();     // fra startpunktet og inn til spilleren
        NPC_AWAY[rec.talk] = false;
        delete m.objects[rec.x + ',' + rec.y]; rec.x = path[0][0]; rec.y = path[0][1]; m.objects[rec.x + ',' + rec.y] = rec;
        await npcRun(m, rec, path, STEP_MS / 2);
        rec.dir = rec.x < s.x ? 'right' : rec.x > s.x ? 'left' : rec.y < s.y ? 'down' : 'up';
        s.dir = { right: 'left', left: 'right', down: 'up', up: 'down' }[rec.dir];
        ran = path;
      }
    }
    await sayLines([[TISK_NAME, 'Du gjorde det faktisk?!'], [TISK_NAME, 'Gratulerer! Du er nå offisielt medlem av TISK.'], [me, 'Så ... hva står TISK for?'],
      [TISK_NAME, 'Det kan jeg dessverre fortsatt ikke fortelle deg.'], [TISK_NAME, 'Vi snakkes på fjellet!'], [TISK_NAME, '... blonde skibabes ...']].map(([w, t]) => `${w}: «${t}»`));
    if (ran) { await npcRun(m, rec, ran.slice().reverse(), STEP_MS / 2); NPC_AWAY[rec.talk] = true; npcHome(m, rec); }
  } finally {
    if (rec && (rec.rx !== undefined || !ran)) { npcHome(m, rec); }
    s.flags.v8_tisk_scene = 'done'; game.autosave();
  }
}
// Kalles fra spill-løkka: kjør ventende scener når ingenting annet skjer
function v8Tick() {
  if (game.busy || UI.active || !tiskSceneDue()) return;
  game.held.clear();
  withBusy(tiskCongrats);
}
