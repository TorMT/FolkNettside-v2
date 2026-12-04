// Siving-Mon – V7: vennskap og følgesvenn, og innhold fra Kreativt tillegg (Dex-tekster og byhendelser).
// Data i js/data/v7.js (generert av tools/import_v7.py). Lastes etter story.js og før battle.js.

// ---------- Vennskap (0–255) ----------
// Nye monstre starter på 50, starteren på 70, et byttet monster på 50. Bonusen (0–10 %) gjelder bare angrep med STAB,
// legges inn i skadeberegningen via krokpunktet i extras.js og er alltid 0 i rangerte kamper (rettferdig modus).
const FR = FRIENDSHIP;
const clampFriend = n => Math.max(0, Math.min(FR.max, Math.trunc(n)));
const friendTier = mon => FR.tiers.filter(t => (mon.friendship ?? FR.start) >= t.min).at(-1);
function initFriend(mon, starter = false) {
  if (!Number.isFinite(mon.friendship)) mon.friendship = starter ? FR.starter : FR.start;
  mon.friendship = clampFriend(mon.friendship);
  return mon;
}
// Lokal dato og time i Trondheim (Europe/Oslo), brukt for daglige grenser og natt (20–06).
function osloNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const hour = +p.hour;
  return { day: `${p.year}-${p.month}-${p.day}`, hour, night: hour >= 20 || hour < 6 };
}
// Engangshendelser (gym, Rektor, Eksamen) per monster: samme ID gir aldri belønning to ganger.
function addFriend(mon, delta, onceId) {
  if (!mon) return 0;
  initFriend(mon);
  const once = game.save.friendOnce;
  if (onceId) { const k = mon.uid + ':' + onceId; if (once[k]) return 0; once[k] = 1; }
  const before = mon.friendship;
  mon.friendship = clampFriend(before + delta);
  return mon.friendship - before;
}
function friendLedger(mon) {
  const L = game.save.friendLedger, d = osloNow().day;
  const l = L[mon.uid] && L[mon.uid].day === d ? L[mon.uid] : (L[mon.uid] = { day: d, steps: 0, walk: 0, visit: 0 });
  // Hold boken liten: bare dagens oppføringer for monstre som fortsatt finnes
  if (Object.keys(L).length > 40) for (const k of Object.keys(L)) if (L[k].day !== d) delete L[k];
  return l;
}
const friendBadge = mon => { const t = friendTier(mon); return `<span class="friend" title="Vennskap ${mon.friendship ?? FR.start}/255 · ${Math.round(t.boost * 100)} % ekstra på STAB-angrep">♥ ${esc(t.name)}</span>`; };

// Kalles fra kampen. ids: unike ID-er for engangsbelønninger.
function friendshipAfterBattle(opts, result, members) {
  if (opts.pvp) return;
  if (result === 'win') for (const m of members) if (m.hp > 0) addFriend(m, FR.gains.battleWin);
  if (result === 'win' && opts.trainer) {
    const t = opts.trainer, big = t === 'rektor' ? FR.gains.rector : t === 'eksamen' ? FR.gains.exam : TRAINERS[t]?.medal ? FR.gains.gym : 0;
    if (big) for (const m of members) addFriend(m, big, 'win_' + t);
  }
}

// ---------- Følgesvenn ----------
// Det første levende monsteret på laget (eller det du har valgt) går i sporet ditt. Ved dør/teleport starter køen på nytt.
const follower = { x: null, y: null, dir: 'down', map: null };
function followerMon() {
  const s = game.save; if (!s) return null;
  return s.party.find(m => m.uid === s.followerUid && m.hp > 0) || alive(s.party)[0] || null;
}
function followerReset() { follower.x = follower.y = null; follower.map = null; }
// Etter et faktisk steg: følgeren tar plassen der spilleren stod. Hvert 128. steg gir +1 vennskap (maks 10 per dag).
function followerStep(from, dir) {
  const s = game.save, mon = followerMon();
  if (!mon) return followerReset();
  const sameMap = follower.map === s.map && follower.x !== null;
  follower.x = from[0]; follower.y = from[1]; follower.dir = dir; follower.map = s.map; follower.moved = performance.now();
  if (!sameMap) return;
  const l = friendLedger(mon);
  l.steps++;
  if (l.steps % FR.walkSteps === 0 && l.walk < FR.walkDailyCap) { l.walk++; addFriend(mon, 1); }
}
// Favorittsted: én gang per dag gir et besøk med følgeren +5 og en reaksjon.
function followerVisit(mapId) {
  const mon = followerMon(); if (!mon) return;
  const pref = FR.preferences[mon.species];
  if (!pref || pref.place !== mapId) return;
  const l = friendLedger(mon);
  if (l.visit) return;
  l.visit = 1; addFriend(mon, FR.gains.favoriteVisit);
  toast(`${monName(mon)}: ${pref.reaction || 'Ser fornøyd ut.'} ♥`, 'accent');
}
// Data til tegningen (world.js): posisjon, retning og hvilket bilde.
function followerView() {
  const s = game.save, mon = followerMon();
  if (!mon || follower.map !== s.map || follower.x === null) return null;
  if (follower.x === s.x && follower.y === s.y) return null;
  const tile = tileAt(curMap(), follower.x, follower.y);
  if (tile === '~' || curMap().dark && !WORLD_STATE.abilities.has('lys')) return null; // ikke på vannet eller i mørket
  return { x: follower.x, y: follower.y, dir: follower.dir, species: mon.species, shiny: !!mon.shiny, moving: performance.now() - (follower.moved || 0) < 260 };
}
function drawFollower(ctx, px, py, f, t) {
  const r = FOLLOWERS.species[f.species]; if (!r) return;
  const row = Math.max(0, r.dirs.indexOf(f.dir)), fr = Math.floor(t * 1000 / r.ms) % r.frames;
  const sc = 1.15, w = r.w * sc, h = r.h * sc;
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(px + 16, py + 28, 10, 3.5, 0, 0, 7); ctx.fill();
  ctx.imageSmoothingEnabled = false;
  blit(ctx, f.shiny ? FOLLOWERS.shiny : FOLLOWERS.normal, r.x + (f.moving ? fr : 0) * r.w, r.y + row * r.h, r.w, r.h, px + 16 - r.anchor[0] * sc, py + 30 - r.anchor[1] * sc, w, h);
}
// Snakk med følgeren (vend deg mot den og trykk Enter)
async function talkToFollower() {
  const mon = followerMon(); if (!mon) return;
  initFriend(mon);
  const t = friendTier(mon), pref = FR.preferences[mon.species];
  const mood = mon.friendship >= 200 ? 'ser på deg som om dere har kjent hverandre hele studiet.' : mon.friendship >= 100 ? 'går tett inntil deg.' : mon.friendship >= 50 ? 'følger med på hva du gjør.' : 'holder litt avstand.';
  Sound.cry(mon.species);
  await UI.say(`${monName(mon)} ${mood}\nVennskap: ${t.name}.${pref?.reaction && mon.friendship >= 100 ? ' ' + pref.reaction : ''}`);
}

// ---------- Kreativt tillegg: byhendelser og Dex-tekster ----------
// Hendelsene legges i samme pott som de eksisterende tilfeldige hendelsene (samme sjanse og nedkjøling).
for (const e of CREATIVE_EVENTS) {
  RANDOM_EVENTS.push({
    id: e.id, regions: e.regions, lines: e.lines, optional: e.optional,
    cond: s => (!e.when.time || (e.when.time === 'night') === osloNow().night)
      && (!e.when.skin || s.skinId === e.when.skin)
      && (!e.when.achievementNotUnlocked || !s.achievements[e.when.achievementNotUnlocked])
      && (!e.when.postgame || !!s.flags.sluppen_cleared),
  });
}
function dexEntryPanel(id) {
  const sp = SPECIES[id], s = game.save, caught = s.dex.caught.includes(+id);
  return UI.panel(`#${id} ${sp.name}`, body => {
    const st = RULES.stats(sp, 50, null), ab = ABILITIES[sp.ability];
    const text = DEX_FLAVOR[sp.name] || (caught ? `${sp.name} er registrert, men ingen har skrevet en Dex-tekst om den ennå.` : 'Fang den for å lære mer.');
    body.innerHTML = `<div class="dex-detail"><canvas width="128" height="128" data-sp="${id}"></canvas><div>
      <p>${typeBadges(sp.types)} ${sp.legendary ? '<span class="pill">Legendarisk</span>' : ''}</p>
      <p class="flavor">${esc(text)}</p>
      ${caught ? `<p class="muted small">Evne: ${esc(ab?.name || '–')} – ${esc(ab?.description || '')}<br>Ved level 50: ${['hp', 'atk', 'def', 'spatk', 'spdef', 'spd'].map(k => `${STAT_SHORT[k]} ${st[k]}`).join(' · ')}</p>` : ''}
      ${sp.evo ? `<p class="muted small">Utvikler seg${caught ? ` til ${esc(SPECIES[sp.evo[1]]?.name || '?')} ved level ${sp.evo[0]}` : ''}.</p>` : ''}</div></div>`;
    paintMonCanvases(body);
  });
}
