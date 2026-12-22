// Siving-Mon – monstre og kamp. All skade, status, PP, rekkefølge og angrepsvalg kommer fra RULES (pakkens V4-regler, rules.js).
// Denne filen eier bare flyten (tekst, valg, animasjon) og lagringen av resultatet på monsteret.

// ---------- Monstre ----------
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
function xpForLevel(l) { return Math.floor(0.8 * l * l * l); }
function monStats(mon) { return RULES.stats(SPECIES[mon.species], mon.level, mon); }
const calcStats = monStats;
function maxHp(mon) { return monStats(mon).hp; }
function monName(mon) { return mon.nick || SPECIES[mon.species].name; }
function monTypes(mon) { return RULES.typesOf(SPECIES[mon.species]); }
function moveObj(id) { return id === RULES.STRUGGLE.id ? RULES.STRUGGLE : MOVES[id]; }

// Fyller PP for angrep som mangler verdi, og begrenser til maks. PP lagres per angreps-ID (ikke per plass).
function ensurePP(mon) {
  mon.pp = mon.pp && typeof mon.pp === 'object' && !Array.isArray(mon.pp) ? mon.pp : {};
  for (const id of mon.moves) if (MOVES[id]) mon.pp[id] = Math.max(0, Math.min(MOVES[id].pp, mon.pp[id] ?? MOVES[id].pp));
  return mon;
}
function restorePP(mon) { mon.pp = mon.pp || {}; for (const id of mon.moves) if (MOVES[id]) mon.pp[id] = MOVES[id].pp; }

function createMon(species, level, ot = null, moves = null) {
  const sp = SPECIES[species];
  const mon = { uid: uid(), species: sp.id, level, xp: xpForLevel(level), ot, status: null, fieldLearned: [] };
  mon.moves = (moves && moves.length ? moves.filter(id => MOVES[id]) : RULES.chooseMoves(sp, level, MOVES)).slice(0, 4);
  ensurePP(mon);
  mon.hp = maxHp(mon);
  return mon;
}
function healMon(m) { m.hp = maxHp(m); m.status = null; m.statusTurns = 0; restorePP(m); }
function healAll(team) { for (const m of team) healMon(m); }
function alive(team) { return team.filter(m => m.hp > 0); }

// Spilleren velger selv hvilket angrep som byttes ut (pakken: ingen automatisk overskriving).
async function offerMove(mon, id, say) {
  if (!MOVES[id] || mon.moves.includes(id)) return false;
  if (mon.moves.length < 4) { mon.moves.push(id); ensurePP(mon); await say(`${monName(mon)} lærte ${MOVES[id].name}!`); return true; }
  const mv = MOVES[id];
  while (true) {
    const i = await UI.choose(`${monName(mon)} kan lære ${mv.name} (${TYPES[mv.type].name}, ${mv.power || 'status'}). Hvilket angrep skal byttes ut?`,
      [...mon.moves.map(m => ({ html: moveLabel(m, mon) })), 'Ikke lær det'], { columns: 1 });
    if (i < 0 || i === 4) { await say(`${monName(mon)} lærte ikke ${mv.name}. (Kan læres senere hos RAPIDO.)`); return false; }
    const old = mon.moves[i];
    mon.moves[i] = id; ensurePP(mon);
    await say(`${monName(mon)} glemte ${MOVES[old].name} og lærte ${mv.name}!`);
    return true;
  }
}
const learnMove = offerMove;
// V8 C3: type, kategori, styrke, treffsikkerhet, PP, prioritet, STAB (samme type som brukeren) og beskrivelse
function moveLabel(id, mon, userTypes) {
  const m = moveObj(id), ty = TYPES[m.type] || { name: 'Typeløs', color: '#999' };
  const pp = mon && mon.pp && MOVES[id] ? ` · PP ${mon.pp[id] ?? m.pp}/${m.pp}` : '';
  const cat = m.category === 'physical' ? 'fysisk' : m.category === 'special' ? 'spesial' : 'status';
  const acc = m.acc && m.acc < 100 ? ` · ${m.acc} %` : '';
  const stab = m.power && userTypes && userTypes.includes(m.type) ? ' · <b title="Samme type som monsteret: ×1,5">STAB</b>' : '';
  const desc = m.description ? `<br><small class="muted move-desc">${esc(m.description)}</small>` : '';
  return `${esc(m.name)} <small style="color:${ty.color}">${ty.name} · ${cat}${m.power ? ' · ' + m.power : ''}${acc}${pp}${m.priority ? ' · prioritet ' + m.priority : ''}</small>${stab ? `<small>${stab}</small>` : ''}${desc}`;
}

async function gainXp(mon, amount, say) {
  if (mon.level >= 100) return;
  if (mon.heldItem === 'krykkeliste') amount = Math.floor(amount * HELD.krykkeliste.value);
  mon.xp += amount;
  await say(`${monName(mon)} fikk ${amount} XP.`);
  while (mon.level < 100 && mon.xp >= xpForLevel(mon.level + 1)) {
    const before = monStats(mon);
    mon.level++;
    const after = monStats(mon);
    if (mon.hp > 0) mon.hp = Math.min(after.hp, mon.hp + after.hp - before.hp);
    Sound.sfx('levelup');
    if (typeof addFriend === 'function' && game.save?.party.includes(mon)) addFriend(mon, FR.gains.level);
    await say(`${monName(mon)} gikk opp til level ${mon.level}!`);
    for (const [lv, id] of SPECIES[mon.species].learn) if (lv === mon.level) await offerMove(mon, id, say);
    if (typeof markEvolution === 'function') markEvolution(mon, 'level', evoContext({ levelIncreased: true }));   // vær, sted og tid ved selve level-opp
  }
}
async function evolve(mon, to, say) {
  const from = monName(mon), oldSp = SPECIES[mon.species], ratio = mon.hp / maxHp(mon);
  await animateEvolution(mon.species, to);
  mon.species = to;
  mon.hp = mon.hp > 0 ? Math.max(1, Math.round(ratio * maxHp(mon))) : 0;   // besvimt forblir besvimt
  await say(`Hva?! ${from} utvikler seg... til ${SPECIES[to].name}!`);
  game.markCaught(to);
  const known = new Set(oldSp.learn.filter(([l]) => l <= mon.level).map(([, id]) => id));
  for (const [lv, id] of SPECIES[to].learn) if (lv <= mon.level && !known.has(id)) await offerMove(mon, id, say);
}
// V8 B1: alle utviklinger går gjennom evaluateEvolution (js/evolution.js). Her: vanlige level-regler som allerede er
// oppfylt, og tilbud om det som venter.
async function checkEvolution(mon, say) {
  markEvolution(mon, 'check', evoContext());
  return offerEvolution(mon, say);
}

// ---------- Grafikk (pakkens V5-animasjoner; tegnes alltid med nærmeste nabo) ----------
const ANIM = typeof SivingAnimationV5 !== 'undefined' ? new SivingAnimationV5.Renderer(SIVING_ANIMATIONS, '') : null;
const BATTLE_BG = { mannhullet: 'coast', solsiden: 'coast', munkholmen: 'coast', hc: 'lab', smorekoppen: 'workshop', omega: 'electric', berg: 'mine',
  aarhonen: 'forest', tyholt: 'forest', moholt: 'forest', bakklandet: 'forest', samfundet: 'forest', stolavs: 'lab', nabla: 'nabla', abakus: 'server',
  dragvoll: 'dragvoll', glos: 'strip', stripa: 'strip', liga: 'league', sluppen: 'sluppen' };
const IMG = {};
function img(src) { return IMG[src] || (IMG[src] = Object.assign(new Image(), { src })); }
function drawImg(ctx, src, x, y, w, h) { const i = img(src); if (!i.complete || !i.naturalWidth) return false; ctx.imageSmoothingEnabled = false; ctx.drawImage(i, x, y, w, h); return true; }
async function animateEvolution(from, to) {
  const cv = document.getElementById('bcanvas'), overlay = document.getElementById('battle');
  if (!ANIM || !cv || prefersReducedMotion()) return;
  const wasHidden = overlay.hidden; overlay.hidden = false;
  const ctx = cv.getContext('2d');
  const before = Sound.track; Sound.music('evolution');
  setTimeout(() => { if (before) Sound.music(before); }, 2600);
  await SivingAnimationV5.animate(2200, t => { ctx.fillStyle = '#0b1320'; ctx.fillRect(0, 0, cv.width, cv.height); ANIM.evolve(ctx, from, to, t, { x: 320, y: 250, scale: 2.4 }); });
  overlay.hidden = wasHidden;
}
async function battleIntro(kind) {
  const el = document.getElementById('transition');
  if (!el || prefersReducedMotion()) return;
  Sound.sfx('alert');
  el.classList.remove('flash', 'bars'); void el.offsetWidth;
  el.classList.add('flash'); await sleep(kind === 'wild' ? 320 : 380);
  el.classList.add('bars'); await sleep(360);
}
function prefersReducedMotion() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

// ---------- Kamp ----------
// Opplæringskampen: et monster med tutorialWeak slår bare en brøkdel så hardt, så den første kampen alltid kan vinnes
(() => { const H = RULES.HOOKS, base = H.damageFactor; H.damageFactor = (a, d, m, mult) => base(a, d, m, mult) * ((a && a.mon && a.mon.tutorialWeak) || 1); })();
// opts: { team, trainer (id), trainerName, wild, pvp (navn), noCatch, tutorial, fiveMinutes, legendary, noFlee, introText, onSendOut(mon, say), bg,
//         party (eget lag i stedet for game.save.party), live ({ me, rng, exchange(act) }) for direkte kamp mot en annen spiller }
// Returnerer 'win' | 'lose' | 'run' | 'caught' | 'draw'
//
// Direkte kamp (lockstep): begge klientene kjører samme simulering med samme frø (seed). Hvert steg sender begge et valg
// via serveren, og først når begge har valgt, løses steget likt på begge sider. All tilfeldighet går gjennom opts.live.rng,
// og pakkens regler kalles alltid i rekkefølgen spiller 1 → spiller 2, så begge klientene trekker de samme tallene.
async function runBattle(opts) {
  // Dobbeltkamp (js/double.js): når motstanderen har minst to som kan kjempe. Har du bare ett, blir det to mot én.
  if (opts.double && !opts.pvp && !opts.wild && typeof runDoubleBattle === 'function' && alive(opts.party || game.save.party).length >= 1 && alive(opts.team).length >= 2) return runDoubleBattle(opts);
  const party = opts.party || game.save.party;
  const live = opts.live || null;
  const rng = live ? live.rng : Math.random;
  const info = { faints: 0, kokWin: false, v8: { dmgTypes: [], stabHits: 0, nonStabHits: 0, survived4x: false, kokBoth: false, vestSaved: false, maxFriendshipHit: false, participants: [], activeTypes: [] } };
  const enemy = opts.team;
  for (const m of [...party, ...enemy]) ensurePP(m);
  const foeName = opts.trainerName || (opts.trainer && TRAINERS[opts.trainer] && TRAINERS[opts.trainer].name) || opts.pvp;
  const overlay = document.getElementById('battle');
  const cv = document.getElementById('bcanvas'), ctx = cv.getContext('2d');
  const reduced = prefersReducedMotion();
  const bgName = opts.bg || BATTLE_BG[game.curRegion && game.curRegion()] || 'forest';
  const wildPrefix = () => opts.wild ? 'Vill ' : 'Motstanderens ';
  let result = null, fiveMinDone = false, turns = 0, participants;
  // Kampdeltaker: monsteret (lagret) + pakkens kamptilstand (stages, PP, forvirring osv.)
  const side = mon => {
    const c = RULES.createCombatant(SPECIES[mon.species], mon.level, mon.moves.map(moveObj), ABILITIES, mon);
    c.hp = Math.max(0, Math.min(c.base.hp, mon.hp)); c.status = mon.status || null; c.statusTurns = (c.status === 'frost' || c.status === 'sleep') ? V11Status.normalize({ hp: 1, status: c.status, statusTurns: mon.statusTurns }).statusTurns : 0;   // V11: telleren følger monsteret
    for (const id of mon.moves) c.pp[id] = mon.pp[id] ?? MOVES[id].pp;
    c.heldItem = mon.heldItem || null;
    c.mine = !!(game.save && game.save.party.includes(mon));   // V10 fordypning: bare spillerens monstre
    c.friendBoost = opts.ranked ? 0 : friendTier(mon).boost;
    const ab = abilityOf(mon);
    if (ab !== c.ability) { c.ability = ab; c.abilityKind = ABILITIES[ab]?.kind; }
    return { mon, c, v11Visual: null, v11Instant: reduced, v11Speed: [1,2,3].includes(Number(Settings.cfg.battleSpeed)) ? Number(Settings.cfg.battleSpeed) : 1 };
  };
  const sync = S => {
    if (!S) return;
    S.mon.hp = S.c.hp; S.mon.status = S.c.status; S.mon.statusTurns = S.c.statusTurns || 0;
    for (const id of S.mon.moves) if (id in S.c.pp) S.mon.pp[id] = S.c.pp[id];
    if (!opts.pvp && S.mon.heldItem && !S.c.heldItem) S.mon.heldItem = null; // forbrukt
  };
  let P = side(alive(party)[0]), E = side(enemy[0]);
  participants = new Set([P.mon]);
  const everIn = new Set([P.mon]); // alle som har vært ute (vennskap etter kampen)

  // --- tegning ---
  const view = { pClip: 'idle', eClip: 'idle', pT0: 0, eT0: 0, hideP: false, hideE: false, busy: false, flash: 0 };
  // Føttene står på plattformene i bakgrunnen (fiende 468,188 og egen 172,258 i lerretet); fienden er litt mindre, så den ser lenger unna ut
  const EPOS = { x: 468, y: 190, s: 2.0 }, PPOS = { x: 172, y: 266, s: 2.5 };
  // Bakgrunnen (320×180) tegnes i 2× og forlenges nedover med bakkestripen, så tekstboksen kan ligge oppå scenen.
  function drawBg() {
    const bg = img(`assets/backgrounds/${bgName}.png`);
    ctx.imageSmoothingEnabled = false;
    if (bg.complete && bg.naturalWidth) {
      ctx.drawImage(bg, 0, 0, 320, 180, 0, -20, 640, 360);
      for (let y = 340; y < cv.height; y += 30) ctx.drawImage(bg, 0, 165, 320, 15, 0, y, 640, 30);
    } else { ctx.fillStyle = '#155e75'; ctx.fillRect(0, 0, cv.width, cv.height); }
    const g = ctx.createLinearGradient(0, 250, 0, cv.height);
    g.addColorStop(0, 'rgba(4,10,16,0)'); g.addColorStop(1, 'rgba(4,10,16,0.6)');
    ctx.fillStyle = g; ctx.fillRect(0, 250, cv.width, cv.height - 250);
    const v = ctx.createRadialGradient(320, 200, 180, 320, 220, 480);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, cv.width, cv.height);
  }
  function drawMonAt(S, pos0, sideName, clip, t, hidden) {
    // V11: skjul etter besvimelse, men først når den viste HP-en (ikke den beregnede) er 0, så monsteret står til treffet lander
    const shownHp = S && S.v11Visual ? S.v11Visual.hp : S && S.c.hp;
    if (hidden || !S || shownHp <= 0 && clip !== 'faint') return;
    // Innglidning de første 650 ms: fienden fra høyre, eget monster fra venstre
    const k = view.slideT0 && !reduced ? Math.min(1, (performance.now() - view.slideT0) / 650) : 1, ease = 1 - Math.pow(1 - k, 3);
    const slid = k < 1 ? { ...pos0, x: pos0.x + (sideName === 'front' ? 1 : -1) * (1 - ease) * 340 } : pos0;
    // Flygende monstre svever over plattformen med en skygge under seg (se BFX.lift i battle-fx.js)
    const lift = BFX.lift(S.mon.species, pos0.s, t);
    if (lift && clip !== 'faint') BFX.hoverShadow(ctx, slid, lift);
    const pos = lift ? { ...slid, y: slid.y - lift } : slid;
    if (S.mon.shiny) {
      // Shiny har bare stillbilder (64×64): tegnes med en liten gyngebevegelse og glitter.
      const back = sideName === 'back', i = img(shinySrc(S.mon.species, back));
      if (i.complete && i.naturalWidth) {
        const sc = pos.s * 1.1, bob = Math.sin(t / 300) * 2, fade = clip === 'faint' ? Math.max(0, 1 - t / 600) : 1;
        const dy = clip === 'hit' ? Math.sin(t / 30) * 3 : 0, dx = clip === 'attack' ? Math.sin(Math.min(1, t / 300) * Math.PI) * (back ? 14 : -14) : 0;
        ctx.save(); ctx.globalAlpha = fade; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(i, pos.x - 32 * sc + dx, pos.y - 62 * sc + bob + dy, 64 * sc, 64 * sc);
        if (clip === 'enter' || Math.floor(t / 900) % 4 === 0) { ctx.fillStyle = '#fde68a'; for (let k = 0; k < 4; k++) { const a = t / 200 + k * 1.6; ctx.fillRect(pos.x + Math.cos(a) * 40 * pos.s / 2, pos.y - 50 * pos.s / 2 + Math.sin(a) * 30, 4, 4); } }
        ctx.restore();
        return;
      }
    }
    // Pust: monsteret strekker og senker seg litt rundt føttene mens det venter (hver side i sin takt)
    ctx.save();
    if (clip === 'idle' && !reduced) {
      const b = Math.sin(performance.now() / 420 + (sideName === 'back' ? 2.2 : 0)) * 0.022;
      ctx.translate(pos.x, pos.y); ctx.scale(1 - b * 0.6, 1 + b); ctx.translate(-pos.x, -pos.y);
    }
    if (!ANIM || !ANIM.monster(ctx, String(S.mon.species), sideName, pos.x, pos.y, clip, t, pos.s)) drawMon(ctx, S.mon.species, pos.x, pos.y - 50, 50, sideName === 'back');
    ctx.restore();
  }
  // HUD: halvgjennomsiktige glassbokser som ligger oppå scenen. HP glir mot ny verdi i stedet for å hoppe.
  function glass(x, y, w, h) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 10);
    ctx.fillStyle = 'rgba(6,16,24,0.58)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h / 2, [9, 9, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fill();
    ctx.restore();
  }
  function pill(x, y, text, color) {
    ctx.font = '600 10px system-ui'; const w = ctx.measureText(text).width + 12;
    ctx.beginPath(); ctx.roundRect(x, y, w, 15, 7); ctx.fillStyle = color; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b1117'; ctx.textAlign = 'left'; ctx.fillText(text, x + 6, y + 11);
    return w + 4;
  }
  function hpBar(x, y, S, showNum, team) {
    const mon = S.mon, mh = S.c.base.hp, W = 250, H = showNum ? 70 : 58;
    const visual = V11Presentation.display(S, performance.now());
    S.disp = visual.hp;
    const r = Math.max(0, S.disp / mh);
    glass(x, y, W, H);
    ctx.textAlign = 'left'; ctx.fillStyle = '#f8fafc'; ctx.font = '700 15px system-ui';
    ctx.fillText(monName(mon) + (mon.shiny ? ' ✦' : ''), x + 12, y + 21, 150);
    // XP (bare ditt eget monster): stolpen teller opp mot mon.xp; nivåtallet følger stolpen, så du ser nivået gå opp når den fylles
    let shownLv = mon.level;
    if (showNum && mon.level < 100 && typeof xpForLevel === 'function') {
      const now = performance.now(), dt = Math.min(0.05, (now - (S.xpT || now)) / 1000); S.xpT = now;
      if (S.xpMon !== mon || S.xpShown === undefined || S.xpShown > mon.xp) { S.xpMon = mon; S.xpShown = mon.xp; }
      let L = Math.max(1, mon.level - 5); while (L < 100 && xpForLevel(L + 1) <= S.xpShown) L++;
      const lo = xpForLevel(L), hi = xpForLevel(L + 1), span = Math.max(1, hi - lo);
      if (S.xpShown < mon.xp) {
        S.xpShown = Math.min(mon.xp, S.xpShown + span * dt / 0.9);
        if (S.xpShown >= hi && L < 100) { S.xpFlash = now; if (typeof BFX !== 'undefined') BFX.levelUp(PPOS); }
      }
      shownLv = L;
      const f = Math.max(0, Math.min(1, (S.xpShown - lo) / span)), ex = x + 12, ey = y + H - 8, ew = W - 24 - 78;   // plass til HP-tallet til høyre
      ctx.beginPath(); ctx.roundRect(ex, ey, ew, 3, 2); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill();
      ctx.textAlign = 'left'; ctx.font = '700 8px system-ui'; ctx.fillStyle = 'rgba(125,211,252,.8)'; ctx.fillText('XP', ex + ew + 4, ey + 4);
      ctx.beginPath(); ctx.roundRect(ex, ey, Math.max(2, ew * f), 3, 2); ctx.fillStyle = S.xpShown < mon.xp ? '#7dd3fc' : '#38bdf8'; ctx.fill();
      const fl = S.xpFlash ? Math.max(0, 1 - (now - S.xpFlash) / 500) : 0;   // blink når nivået går opp
      if (fl) { ctx.save(); ctx.globalAlpha = fl; ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.roundRect(x, y, W, H, 12); ctx.fill(); ctx.restore(); }
    }
    ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(226,232,240,0.75)'; ctx.font = '600 12px system-ui';
    ctx.fillText(`Lv ${shownLv}`, x + W - 12, y + 20);
    // HP-linje
    const bx = x + 12, by = y + 29, bw = W - 24;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
    if (r > 0) {
      ctx.beginPath(); ctx.roundRect(bx, by, Math.max(4, bw * r), 6, 3);
      ctx.fillStyle = r > 0.5 ? '#4ade80' : r > 0.2 ? '#facc15' : '#f87171'; ctx.fill();
    }
    // Typer, status og stadier
    let sx = x + 12;
    for (const t of monTypes(mon)) sx += pill(sx, y + 40, TYPES[t].name, TYPES[t].color);
    for (const st of [visual.status, visual.confusion ? 'confusion' : null].filter(Boolean)) sx += pill(sx, y + 40, STATUS[st].short, STATUS[st].color);
    const stg = Object.entries(visual.stages).filter(([, v]) => v).map(([k, v]) => `${STAT_NAMES[k].slice(0, 3)}${v > 0 ? '+' : ''}${v}`).join(' ');
    ctx.textAlign = 'left'; ctx.font = '600 10px system-ui';
    if (stg) { ctx.fillStyle = 'rgba(226,232,240,0.8)'; ctx.fillText(stg, sx + 2, y + 51); }
    if (showNum) { ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(241,245,249,0.9)'; ctx.font = '600 12px system-ui'; ctx.fillText(`${Math.max(0, Math.round(S.disp))} / ${mh}`, x + W - 12, y + 64); }
    // Lagkuler (hvor mange som fortsatt kan kjempe)
    if (team && team.length > 1) team.forEach((m, i) => {
      ctx.beginPath(); ctx.arc(x + W - 14 - i * 11, y + 47, 3.5, 0, 7);
      ctx.fillStyle = (m === S.mon ? visual.hp : m.hp) > 0 ? 'rgba(248,250,252,0.85)' : 'rgba(148,163,184,0.3)'; ctx.fill();
    });
  }
  function drawHud() {
    hpBar(16, 14, E, false, opts.wild ? null : enemy);
    if (P) hpBar(374, 232, P, true, party);
  }
  function drawScene(now) {
    BFX.begin(ctx, now); drawBg(); BFX.ambient(ctx, now);
    drawMonAt(E, EPOS, 'front', view.eClip, now - view.eT0, view.hideE);
    drawMonAt(P, PPOS, 'back', view.pClip, now - view.pT0, view.hideP);
    BFX.end(ctx);
    drawHud();
    if (view.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${view.flash})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  }
  let raf = 0;
  const loop = now => { if (!view.busy) drawScene(now); raf = requestAnimationFrame(loop); };
  const say = t => UI.say(t);
  async function clip(sideKey, name, ms = 600) {
    view[sideKey + 'Clip'] = name; view[sideKey + 'T0'] = performance.now();
    if (!reduced) await sleep(ms);
    if (name !== 'faint') { view[sideKey + 'Clip'] = 'idle'; view[sideKey + 'T0'] = performance.now(); }
  }
  // V11_PRESENTATION_PATCH
  let pendingV11 = null;
  async function playMove(attS, defS, moveId, outcome) {
    const meta = typeof SIVING_ANIMATIONS !== 'undefined' ? SIVING_ANIMATIONS.moves[moveId] : null;
    const p = pendingV11, speed = attS.v11Speed || 1;
    const tl = p && V11Presentation.timeline(p.a,p.d,p.afterA,p.afterD,p.ev,meta||{},speed);
    let nextHit = 0; const hits = tl ? tl.points.filter(x=>x.kind==='hit') : [];
    const advance = t => { if (!tl) return; V11Presentation.setSample(attS,defS,tl,t); while(nextHit<hits.length && t>=hits[nextHit].at){Sound.sfx(p.ev.crit?'critical':'hit');nextHit++;BFX.hit(defS===P?PPOS:EPOS,p.ev,nextHit===hits.length&&p.afterD.hp<=0);} };
    if (!ANIM || reduced || !meta) { if(tl) { if(!reduced) await sleep(tl.duration/2); advance(tl.duration); } return; }
    const isP = attS === P, lifted = (S, p) => ({ ...p, y: p.y - BFX.lift(S.mon.species, p.s, 0) }), aPos = lifted(attS, isP ? PPOS : EPOS), dPos = lifted(defS, isP ? EPOS : PPOS);
    const m = SIVING_ANIMATIONS.moves[moveId];
    view.busy = true;
    try {
      await SivingAnimationV5.animate(m.durationMs / speed, t => {
        advance(t);
        const now = performance.now(); BFX.begin(ctx, now); drawBg(); BFX.ambient(ctx, now);
        // Monsteret som ikke er med, tegnes i ro; de to involverte tegnes av pakkens battleMove (samme skala for enkelhets skyld per side).
        ANIM.battleMove(ctx, moveId,
          { id: String(attS.mon.species), side: isP ? 'back' : 'front', x: aPos.x, y: aPos.y },
          { id: String(defS.mon.species), side: isP ? 'front' : 'back', x: dPos.x, y: dPos.y }, t * speed, { scale: isP ? PPOS.s : EPOS.s, outcome });
        BFX.end(ctx);
        drawHud();
      });
    } finally { if(tl) advance(tl.duration); view.busy = false; }
  }

  // --- tekst for et utfall fra RULES.executeMove ---
  async function narrate(attS, defS, move, ev) {
    const isP = attS === P, who = (isP ? '' : wildPrefix()) + monName(attS.mon), target = (isP ? wildPrefix() : '') + monName(defS.mon);
    if (ev.skipped || ev.noPP) return;
    if (ev.flinch === true && ev.damage === undefined) return say(`${who} nølte og klarte ikke å handle!`);
    if (ev.paralyzed) return say(`${who} er lammet og klarer ikke å bevege seg!`);
    if (ev.frozen || ev.asleep) {
      await say(ev.asleep ? `${who} sover og kan ikke handle!` : `${who} er frosset fast!`);
      if (ev.expiredStatus) await say(ev.expiredStatus === 'sleep' ? `${who} våknet!` : `${who} tinet!`);
      return;
    }
    if (ev.confused) { if(!reduced) await sleep(120); V11Presentation.settle(attS); Sound.sfx('hit'); await clip(isP ? 'p' : 'e', 'hit', 350); return say(`${who} er forvirret og skadet seg selv! (−${ev.selfDamage} HP)`); }
    await say(`${who} bruker ${move.name}!`);
    if (ev.miss) { await playMove(attS, defS, move.id, 'miss'); return say('Men det bommet!'); }
    if ('guard' in ev) { await playMove(attS, defS, move.id, 'hit'); return say(ev.guard ? `${who} beskytter seg!` : 'Men beskyttelsen feilet!'); }
    if (ev.blocked) { await playMove(attS, defS, move.id, 'immune'); return say(`${target} beskyttet seg!`); }
    if (ev.healed !== undefined && ev.damage === undefined) { await playMove(attS, defS, move.id, 'hit'); BFX.heal(isP ? PPOS : EPOS, ev.healed); return say(`${who} fikk tilbake ${ev.healed} HP.`); }
    await playMove(attS, defS, move.id, ev.immune ? 'immune' : 'hit');
    if (ev.immune) return say(`Det hadde ingen effekt på ${target}...`);
    if (ev.damage) BFX.number(isP ? EPOS : PPOS, ev.damage, ev);
    if (ev.healed) BFX.heal(isP ? PPOS : EPOS, ev.healed);
    if (ev.damage) {
      if (ev.hits && ev.hits.length > 1) await say(`Traff ${ev.hits.length} ganger!`);
      if (ev.crit) await say('Fullträff!');
      const mult = ev.mult;
      if (mult >= 4) await say('Det var dobbelt supereffektivt!'); else if (mult > 1) await say('Det var svært effektivt!');
      else if (mult > 0 && mult <= 0.25) await say('Det var svært lite effektivt...'); else if (mult < 1) await say('Det var lite effektivt...');
    }
    if (ev.healed) await say(`${who} sugde til seg ${ev.healed} HP.`);
    if (ev.recoil) await say(`${who} tok ${ev.recoil} i rekyl.`);
    if (ev.stage) {
      const st = ev.stage, name = st.target === 'selfStage' ? who : target;
      await say(st.value === 0 ? `${name} sitt ${STAT_NAMES[st.stat]} kan ikke endres mer.` : `${name} sitt ${STAT_NAMES[st.stat]} ${st.value > 0 ? 'økte' : 'sank'}${Math.abs(st.value) > 1 ? ' kraftig' : ''}!`);
    }
    if (ev.status) await say(ev.status === 'sleep' ? `${target} sovnet!` : `${target} ble ${STATUS[ev.status].name}!`);
    if (ev.cleansed) await say(`${who} er kvitt alle statuseffekter.`);
    if (ev.flinch) await say(`${target} nøler!`);
  }
  async function act(attS, defS, move) {
    const a=V11Presentation.hold(attS),d=V11Presentation.hold(defS);
    const hpBefore = defS.c.hp;
    const ev = RULES.executeMove(attS.c, defS.c, move, TYPE_CHART, rng);
    // V8 D: oppsummering til prestasjonene (bare faktiske treff som gjorde skade teller)
    if (ev.damage && move.power) {
      const v8 = info.v8;
      if (attS === P) { if (!v8.dmgTypes.includes(move.type)) v8.dmgTypes.push(move.type); if (monTypes(P.mon).includes(move.type)) v8.stabHits++; else v8.nonStabHits++;
        if ((P.mon.friendship || 0) >= 255) v8.maxFriendshipHit = true; }
      if (defS === P && ev.mult >= 4 && P.c.hp > 0) v8.survived4x = true;
    }
    if (defS === P && P.c.itemUsed === 'redningsvest' && hpBefore > 0 && P.c.hp > 0) info.v8.vestSaved = true;
    if (P && E && (P.mon.heldItem === 'kok') && (E.mon.heldItem === 'kok')) info.v8.kokBoth = true;
    pendingV11={a,d,afterA:V11Presentation.snapshot(attS.c),afterD:V11Presentation.snapshot(defS.c),ev};
    try { await narrate(attS, defS, move, ev); }
    finally { pendingV11=null; V11Presentation.release(attS); V11Presentation.release(defS); }
    if (!reduced && (a.hp!==attS.c.hp || d.hp!==defS.c.hp)) await sleep(430/(attS.v11Speed||1));
    for (const S of [defS, attS]) if (S.c.itemUsed) {
      const used = S.c.itemUsed; S.c.itemUsed = null;
      await say(used === 'studentflaks' ? `${monName(S.mon)} holdt ut takket være ${HELD.studentflaks.name}!` : `${HELD[used].name} tok av for treffet! Den er brukt opp.`);
    }
    sync(P); sync(E);
  }
  // V8 E: fagmestere og bosser bruker strategi-AI (js/ai.js); vanlige trenere og ville monstre de enkle scorene
  const bossId = !opts.pvp && !opts.wild && opts.trainer && typeof isBoss === 'function' && isBoss(opts.trainer) ? opts.trainer : null;
  const aiState = { turn: 0, lastSwitch: -99 };
  const enemyMove = () => bossId ? bossPickMove(E, P, bossId) : RULES.aiPickMove(E.c, P.c, E.mon.moves, MOVES, TYPE_CHART);

  async function pickPartyMember(text, cancel) {
    while (true) {
      const i = await UI.choose(text, party.map(m => ({
        html: `${esc(monName(m))} <small>Lv ${m.level} · ${m.hp}/${maxHp(m)} HP${m.status ? ' · ' + STATUS[m.status].short : ''}</small>`, disabled: m.hp <= 0,
      })), { cancel, columns: 2 });
      if (i === -1 || party[i] !== P.mon) return i;
      await UI.say(`${monName(party[i])} er allerede ute!`);
    }
  }
  async function sendOut(mon) { sync(P); P = side(mon); participants.add(mon); everIn.add(mon); view.hideP = false; Sound.cry(mon.species); await clip('p', 'enter', 500); }

  async function handlePlayerFaint() {
    info.faints++;
    if (!opts.pvp) addFriend(P.mon, FR.gains.faint);
    await clip('p', 'faint', 600);
    await say(`${monName(P.mon)} besvimte!`);
    participants.delete(P.mon);
    if (!alive(party).length) return false;
    const next = await pickPartyMember('Hvem skal ut?', false);
    await sendOut(party[next]);
    await say(`Kom igjen, ${monName(P.mon)}!`);
    return true;
  }
  async function handleEnemyFaint() {
    await clip('e', 'faint', 600);
    view.hideE = true;
    await say(`${wildPrefix()}${monName(E.mon)} besvimte!`);
    if (!opts.pvp) {
      const total = Math.floor(SPECIES[E.mon.species].xp * E.mon.level / 5 * (opts.wild ? 1 : 1.5));
      const active = alive([...participants]);
      // XP-deling: deltakerne deler summen, resten av laget får halvparten.
      for (const m of active) await gainXp(m, Math.max(1, Math.floor(total / active.length)), say);
      // V10: XP-deling etter første medalje (kan slås av): levende ikke-deltakere får 50 % av den vanlige belønningen.
      if (game.save.medals.length >= 1 && Settings.cfg.xpShare !== false)
        for (const m of alive(party).filter(m => !participants.has(m))) await gainXp(m, Math.max(1, Math.floor(total * 0.5)), say);
      game.gainPlayerXp(Math.ceil(E.mon.level / 2));
      if (P) { const keep = P.c; P = side(P.mon); P.c.stages = keep.stages; P.c.confusion = keep.confusion; } // nye stats etter level, uten å nullstille kampen
    }
    const next = enemy.find(m => m.hp > 0);
    if (!next) return false;
    E = side(next); view.hideE = false;
    participants = new Set([P.mon]);
    game.markSeen(E.mon.species);
    await say(`${foeName} sender ut ${monName(E.mon)}!`);
    Sound.cry(E.mon.species);
    await clip('e', 'enter', 500);
    if (opts.onSendOut) await opts.onSendOut(E.mon, say);
    return true;
  }

  // ---- Start ----
  // Overgang fra kartet: to hvite blink og svarte felt som lukker seg (som i de klassiske spillene), så glir monstrene inn.
  BFX.reset(bgName); battleBackdrop(bgName);
  await battleIntroFx(opts.wild ? (opts.legendary ? 'legend' : 'wild') : bossId || opts.boss ? 'boss' : 'trainer');
  view.slideT0 = performance.now();
  overlay.hidden = false;
  document.getElementById('transition')?.classList.remove('flash', 'bars');
  raf = requestAnimationFrame(loop);
  const areaTrack = Sound.track;
  Sound.battle(opts);
  try {
    if (!opts.pvp) game.markSeen(E.mon.species);
    Sound.cry(E.mon.species);
    view.hideP = true;
    if (opts.wild) { await clip('e', 'enter', 500); await say(opts.legendary ? `${monName(E.mon)} viser seg!` : `En vill ${monName(E.mon)} dukket opp!`); if (E.mon.shiny) await say('Den glitrer! Et avvik i målingene...'); }
    else if (opts.introText !== false) {
      view.hideE = true;
      await say(opts.trainer || opts.trainerName ? `${foeName} utfordrer deg til kamp!` : `${foeName} utfordrer deg til kamp! (laget styres av datamaskinen)`);
      view.hideE = false; await clip('e', 'enter', 400);
      await say(`${foeName} sender ut ${monName(E.mon)}!`);
      if (opts.onSendOut) await opts.onSendOut(E.mon, say);
    }
    UI.portrait(null);
    view.hideP = false; Sound.cry(P.mon.species); await clip('p', 'enter', 400);
    await say(`Kom igjen, ${monName(P.mon)}!`);

    if (live) result = await liveLoop();
    while (!result) {
      RULES.beginTurn(P.c, E.c);
      const a = await UI.choose(`Hva skal ${monName(P.mon)} gjøre?`, battleActions(['Angrip', 'Lag', 'Sekk', 'Flykt']), { cancel: false, columns: 2 });
      let move = null;
      if (a === 0) {
        const usable = P.mon.moves.filter(id => (P.c.pp[id] ?? 0) > 0);
        if (!usable.length) { await say(`${monName(P.mon)} har ikke mer PP og bruker ${RULES.STRUGGLE.name}!`); move = RULES.STRUGGLE; }
        else {
          const mi = await UI.choose('Velg angrep', P.mon.moves.map(id => {
            const m = MOVES[id], eff = opts.wild || !opts.pvp ? RULES.typeEffectiveness(m.type, SPECIES[E.mon.species], TYPE_CHART) : 1;
            const tip = m.power && eff !== 1 ? ` · ${eff === 0 ? 'ingen effekt' : eff > 1 ? 'effektivt ×' + eff : 'svakt ×' + eff}` : '';
            void tip; return { html: moveCard(id, P.c.pp, monTypes(P.mon), eff), disabled: (P.c.pp[id] ?? 0) <= 0 };
          }), { columns: 2 });
          if (mi === -1) continue;
          move = MOVES[P.mon.moves[mi]];
        }
      } else if (a === 1) {
        const i = await pickPartyMember('Bytt til hvem?', true);
        if (i === -1) continue;
        await say(`${monName(P.mon)}, kom tilbake!`);
        await sendOut(party[i]);
        await say(`Kom igjen, ${monName(P.mon)}!`);
        if (E.c.hp > 0 && P.c.hp > 0) await act(E, P, enemyMove());
      } else if (a === 2) {
        if (opts.pvp) { await say('Sekken kan ikke brukes i PvP.'); continue; }
        const r = await useItemInBattle();
        if (r === 'cancel') continue;
        if (r === 'caught') { result = 'caught'; break; }
        if (E.c.hp > 0 && P.c.hp > 0) await act(E, P, enemyMove());
      } else if (a === 3) {
        if (!opts.wild || opts.legendary && opts.noFlee) { await say('Du kan ikke flykte fra denne kampen!'); continue; }
        if (Math.random() < 0.75 || P.c.base.spd > E.c.base.spd) { await say('Du kom deg unna!'); result = 'run'; break; }
        await say('Du kom deg ikke unna!');
        await act(E, P, enemyMove());
      }

      if (move) {
        aiState.turn++;
        // Bossen kan bytte (før angrepene) hvis det aktive monsteret er i alvorlig fare og benken tåler det bedre
        const sw = bossId ? bossWantsSwitch(E, P, enemy, bossId, aiState) : -1;
        if (sw >= 0) {
          await say(`${opts.trainerName || 'Motstanderen'} kaller tilbake ${monName(E.mon)}!`);
          sync(E); E = side(enemy[sw]); view.hideE = false; aiState.lastSwitch = aiState.turn;
          await say(`${opts.trainerName || 'Motstanderen'} sender ut ${monName(E.mon)}!`);
        }
        const em = sw >= 0 ? null : enemyMove();
        const order = sw >= 0 ? [0] : RULES.turnOrder(P.c, move, E.c, em);
        for (const k of order) {
          if (P.c.hp <= 0 || E.c.hp <= 0) break;
          if (k === 0) await act(P, E, move); else await act(E, P, em);
        }
      }
      // Slutten av turen: gift/brann og regenerering
      V11Presentation.hold(P); V11Presentation.hold(E);
      const res = RULES.endTurn(P.c, E.c);
      sync(P); sync(E);
      for (const [S, r, isP] of [[P, res[0], true], [E, res[1], false]]) {
        if (r.residual) { S.v11Visual.hp -= r.residual; if(!reduced) await sleep(430/(S.v11Speed||1)); }
        if (r.residual) await say(`${isP ? '' : wildPrefix()}${monName(S.mon)} tar ${r.residual} skade av å være ${STATUS[S.c.status].name}.`);
        if (r.regenerated) { S.v11Visual.hp += r.regenerated; if(!reduced) await sleep(430/(S.v11Speed||1)); }
        if (r.regenerated) await say(`${isP ? '' : wildPrefix()}${monName(S.mon)} henter seg inn (${ABILITIES[S.c.ability]?.name || 'evne'}).`);
        if (r.item) { S.v11Visual.hp += r.item; if(!reduced) await sleep(430/(S.v11Speed||1)); }
        V11Presentation.release(S);
        if (r.item) await say(`${isP ? '' : wildPrefix()}${monName(S.mon)} drikker fra ${HELD.kaffetermos.name} (+${r.item} HP).`);
      }
      // «Fem minutter igjen» (Eksamen): siste monster under halv HP får +1 angrep, spesialangrep og fart (maks +3).
      if (opts.fiveMinutes && !fiveMinDone && E.c.hp > 0 && !enemy.some(m => m !== E.mon && m.hp > 0) && E.c.hp < E.c.base.hp / 2) {
        fiveMinDone = true;
        await say('«Fem minutter igjen.»');
        for (const k of ['atk', 'spatk', 'spd']) E.c.stages[k] = Math.min(3, E.c.stages[k] + 1);
        await say('Eksamen skjerper angrepsmønsteret! Angrep, spesialangrep og fart økte.');
      }
      if (opts.pvp && ++turns >= 120) { await say('Tidsfristen er ute. Kampen endte uavgjort.'); result = 'draw'; break; }
      if (opts.pvp && E.c.hp <= 0 && P.c.hp <= 0 && !alive(party).filter(m => m !== P.mon).length && !enemy.some(m => m !== E.mon && m.hp > 0)) { result = 'draw'; break; }
      if (E.c.hp <= 0 && !(await handleEnemyFaint())) { result = 'win'; break; }
      if (P.c.hp <= 0 && !(await handlePlayerFaint())) result = 'lose';
    }
    sync(P); sync(E);
    if (result === 'win') { Sound.sfx('badge'); info.kokWin = P?.mon.heldItem === 'kok' || P?.c.heldItem === 'kok'; }
    if (result === 'run') Sound.sfx('escape');
    // Midlertidige effekter forsvinner etter kamp; primærstatus består (RAPIDO fjerner den).
    if (!opts.pvp && (result === 'win' || result === 'caught')) for (const m of party) await checkEvolution(m, say);
    if (!opts.pvp) { info.v8.participants = [...everIn].map(m => m.uid); info.v8.activeTypes = P ? monTypes(P.mon) : []; achievementsAfterBattle(opts, result, info); friendshipAfterBattle(opts, result, [...everIn]); }
  } finally {
    cancelAnimationFrame(raf);
    overlay.hidden = true;
    if (areaTrack) Sound.music(areaTrack); else Sound.area();
  }
  return result;

  // ---- Direkte kamp mot en annen spiller (lockstep) ----
  // Handlinger: {t:'move', i: angrepsplass | -1 = Siste innsats}, {t:'switch', i}, {t:'replace', i}, {t:'wait'}, {t:'forfeit'}
  async function liveLoop() {
    const iAmP1 = live.me === 1;
    // Kanonisk rekkefølge: [spiller 1, spiller 2]
    const canon = () => (iAmP1 ? [P, E] : [E, P]);
    const exchange = async act => { const r = await live.exchange(act); return iAmP1 ? [r.a1, r.a2] : [r.a2, r.a1]; }; // [mitt, deres]
    const moveOf = (S, a) => (a.i >= 0 && S.mon.moves[a.i] && (S.c.pp[S.mon.moves[a.i]] ?? 0) > 0 ? MOVES[S.mon.moves[a.i]] : RULES.STRUGGLE);
    const validSwitch = (team, cur, i) => Number.isInteger(i) && team[i] && team[i].hp > 0 && team[i] !== cur;
    async function enemySwitch(i, forced) {
      if (!forced) await say(`${foeName} kaller ${monName(E.mon)} tilbake!`);
      sync(E); E = side(enemy[i]); view.hideE = false;
      await say(`${foeName} sender ut ${monName(E.mon)}!`);
      Sound.cry(E.mon.species);
      await clip('e', 'enter', 500);
    }
    while (true) {
      RULES.beginTurn(...canon().map(S => S.c));
      // 1. Mitt valg
      let choice = null;
      while (!choice) {
        const a = await UI.choose(`Hva skal ${monName(P.mon)} gjøre?`, battleActions(['Angrip', 'Bytt', { html: 'Sekk <small>(ikke i PvP)</small>', disabled: true }, 'Gi opp']), { cancel: false, columns: 2 });
        if (a === 0) {
          const usable = P.mon.moves.filter(id => (P.c.pp[id] ?? 0) > 0);
          if (!usable.length) { await say(`${monName(P.mon)} har ikke mer PP og bruker ${RULES.STRUGGLE.name}!`); choice = { t: 'move', i: -1 }; break; }
          const mi = await UI.choose('Velg angrep', P.mon.moves.map(id => {
            const m = MOVES[id], eff = RULES.typeEffectiveness(m.type, SPECIES[E.mon.species], TYPE_CHART);
            const tip = m.power && eff !== 1 ? ` · ${eff === 0 ? 'ingen effekt' : eff > 1 ? 'effektivt ×' + eff : 'svakt ×' + eff}` : '';
            void tip; return { html: moveCard(id, P.c.pp, monTypes(P.mon), eff), disabled: (P.c.pp[id] ?? 0) <= 0 };
          }), { columns: 2 });
          if (mi >= 0) choice = { t: 'move', i: mi };
        } else if (a === 1) {
          const i = await pickPartyMember('Bytt til hvem?', true);
          if (i >= 0) choice = { t: 'switch', i };
        } else if (a === 3) {
          if (await UI.choose('Gi opp kampen? Det teller som tap.', ['Fortsett kampen', 'Gi opp'], { columns: 2 }) === 1) choice = { t: 'forfeit', i: 0 };
        }
      }
      const [mine, theirs] = await exchange(choice);
      if (mine.t === 'forfeit') { await say('Du ga opp kampen.'); return 'lose'; }
      if (theirs.t === 'forfeit') { await say(`${foeName} ga opp!`); return 'win'; }

      // 2. Bytter først (spiller 1, så spiller 2), deretter angrep i rekkefølge fra reglene
      for (const k of [0, 1]) {
        const isMe = (k === 0) === iAmP1, a = isMe ? mine : theirs;
        if (a.t !== 'switch') continue;
        if (isMe && validSwitch(party, P.mon, a.i)) { await say(`${monName(P.mon)}, kom tilbake!`); await sendOut(party[a.i]); await say(`Kom igjen, ${monName(P.mon)}!`); }
        if (!isMe && validSwitch(enemy, E.mon, a.i)) await enemySwitch(a.i, false);
      }
      const [A, B] = canon(), [aA, aB] = iAmP1 ? [mine, theirs] : [theirs, mine];
      const mA = aA.t === 'move' ? moveOf(A, aA) : null, mB = aB.t === 'move' ? moveOf(B, aB) : null;
      const order = mA && mB ? RULES.turnOrder(A.c, mA, B.c, mB, rng) : mA ? [0] : mB ? [1] : [];
      for (const k of order) {
        if (A.c.hp <= 0 || B.c.hp <= 0) break;
        if (k === 0) await act(A, B, mA); else await act(B, A, mB);
      }
      // 3. Slutten av turen
      V11Presentation.hold(A); V11Presentation.hold(B);
      const res = RULES.endTurn(A.c, B.c);
      sync(P); sync(E);
      for (const [S, r] of [[A, res[0]], [B, res[1]]]) {
        const who = (S === E ? 'Motstanderens ' : '') + monName(S.mon);
        if (r.residual) { S.v11Visual.hp -= r.residual; if(!reduced) await sleep(430/(S.v11Speed||1)); }
        if (r.residual) await say(`${who} tar ${r.residual} skade av å være ${STATUS[S.c.status].name}.`);
        if (r.regenerated) { S.v11Visual.hp += r.regenerated; if(!reduced) await sleep(430/(S.v11Speed||1)); }
        if (r.regenerated) await say(`${who} henter seg inn (${ABILITIES[S.c.ability]?.name || 'evne'}).`);
        if (r.item) { S.v11Visual.hp += r.item; if(!reduced) await sleep(430/(S.v11Speed||1)); }
        V11Presentation.release(S);
        if (r.item) await say(`${who} drikker fra ${HELD.kaffetermos.name} (+${r.item} HP).`);
      }
      if (++turns >= 120) { await say('Tidsfristen er ute. Kampen endte uavgjort.'); return 'draw'; }
      // 4. Besvimte monstre byttes ut. Begge sender et valg (eller «vent»), så stegene holder takten.
      const pDown = P.c.hp <= 0, eDown = E.c.hp <= 0;
      if (eDown) { await clip('e', 'faint', 600); view.hideE = true; await say(`Motstanderens ${monName(E.mon)} besvimte!`); }
      if (pDown) { info.faints++; await clip('p', 'faint', 600); await say(`${monName(P.mon)} besvimte!`); }
      const pLeft = alive(party).length > 0, eLeft = enemy.some(m => m.hp > 0);
      if (!pLeft && !eLeft) { await say('Begge lagene er slått ut. Uavgjort!'); return 'draw'; }
      if (!eLeft) return 'win';
      if (!pLeft) return 'lose';
      if (pDown || eDown) {
        let mineR = { t: 'wait', i: 0 };
        if (pDown) mineR = { t: 'replace', i: await pickPartyMember('Hvem skal ut?', false) };
        const [m2, t2] = await exchange(mineR);
        if (pDown) { await sendOut(party[m2.i]); await say(`Kom igjen, ${monName(P.mon)}!`); }
        if (eDown) await enemySwitch(validSwitch(enemy, E.mon, t2.i) ? t2.i : enemy.findIndex(m => m.hp > 0), true);
      }
    }
  }

  // Sekk i kamp
  // ---------- Fangst: egen nærbilde-scene med kast, panorering og tre vipp ----------
  // Kameraet zoomer inn på stedet der kapselen landet (egen «skjerm» med svarte felt og spotlys), kapselen vipper inntil
  // tre ganger med økende pauser, og først etter en siste stille pause avgjøres det. Ved redusert bevegelse: tekst i stedet.
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function tween(ms, f) { return new Promise(res => { const t0 = performance.now(); const tick = now => { const t = Math.min(1, (now - t0) / ms); f(t); if (t < 1) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); }); }
  async function catchScene(itemSrc, holds, caught) {
    if (reduced || !ctx) {
      for (let i = 0; i < Math.min(holds, 3); i++) await say(['Én …', 'To …', 'Tre …'][i]);
      if (!caught) { view.hideE = false; await say(holds >= 3 ? 'Å nei! Den slapp løs i siste liten!' : 'Kapselen åpnet seg. Monsteret brøt seg fri.'); }
      return;
    }
    const W = cv.width, H = cv.height, sp = SPECIES[E.mon.species]?.sprite ? img(E.mon.shiny && typeof shinySrc === 'function' ? shinySrc(E.mon.species, false) : SPECIES[E.mon.species].sprite) : null, GROUND = H * 0.66, CX = W / 2;
    const capsule = (x, y, sc, rot = 0, glow = 0) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      if (glow) { ctx.fillStyle = `rgba(253,224,71,${0.35 * glow})`; ctx.beginPath(); ctx.arc(0, -12 * sc / 3, 26 * sc / 3, 0, 7); ctx.fill(); }
      if (!drawImg(ctx, itemSrc, -12 * sc, -24 * sc, 24 * sc, 24 * sc)) { ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, -12 * sc, 12 * sc, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, -12 * sc, 12 * sc, 0, Math.PI); ctx.fill(); }
      ctx.restore();
    };
    const closeUp = (k, cap) => {          // k: 0 = kampbildet, 1 = nærbildet
      ctx.save();
      // Fokuspunktet (der kapselen landet) flyttes til midten av skjermen og forstørres
      const z = 1 + 1.6 * k, fx = EPOS.x, fy = EPOS.y + 40;
      ctx.translate(fx + (CX - fx) * k, fy + (H * 0.62 - fy) * k); ctx.scale(z, z); ctx.translate(-fx, -fy);
      drawBg();
      ctx.restore();
      // Spotlys og svarte felt glir inn
      const g = ctx.createRadialGradient(CX, GROUND, 20, CX, GROUND, W * 0.55);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(2,6,23,${0.75 * k})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 56 * k); ctx.fillRect(0, H - 56 * k, W, 56 * k);
      if (cap) cap();
    };
    view.busy = true;
    try {
      // 1. Kast fra spilleren mot monsteret, blink og monsteret suges inn
      await tween(620, t => {
        drawScene(performance.now());
        const x = PPOS.x + (EPOS.x - PPOS.x) * t, y = PPOS.y - 40 + (EPOS.y - PPOS.y) * t - Math.sin(Math.PI * t) * 150;
        capsule(x, y, 2, t * 9);
      });
      Sound.sfx('confirm');
      await tween(420, t => {
        view.hideE = true; drawScene(performance.now());
        if (sp && sp.complete && sp.naturalWidth) { ctx.save(); ctx.globalAlpha = 1 - t; const sz = 120 * EPOS.s / 2.5 * (1 - t); ctx.drawImage(sp, EPOS.x - sz / 2, EPOS.y - sz / 2 - 20 * t, sz, sz); ctx.restore(); }
        ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - t)})`; ctx.fillRect(0, 0, W, H);
        capsule(EPOS.x, EPOS.y, 2, 0, 1 - t);
      });
      // 2. Panorer inn til nærbildet mens kapselen faller ned
      const capX = t => EPOS.x + (CX - EPOS.x) * ease(t), capY = t => EPOS.y + (GROUND - EPOS.y) * ease(t);
      await tween(720, t => closeUp(ease(t), () => capsule(capX(t), capY(t), 2 + 2 * ease(t))));
      // 3. To små sprett
      for (const [h, ms] of [[40, 260], [14, 180]]) {
        await tween(ms, t => closeUp(1, () => { shadow(); capsule(CX, GROUND - Math.sin(Math.PI * t) * h, 4); }));
        Sound.sfx('menu');
      }
      function shadow(w = 1) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(CX, GROUND + 4, 44 * w, 10 * w, 0, 0, 7); ctx.fill(); }
      const still = ms => tween(ms, () => closeUp(1, () => { shadow(); capsule(CX, GROUND, 4); }));
      // 4. Inntil tre vipp, med lengre pause før hvert
      const wobbles = Math.min(3, holds + (caught ? 0 : 1));
      for (let i = 0; i < wobbles; i++) {
        await still(380 + i * 160);
        const dir = i % 2 ? -1 : 1;
        await tween(520, t => closeUp(1, () => { shadow(); capsule(CX + Math.sin(t * Math.PI * 2) * 6 * dir, GROUND, 4, Math.sin(t * Math.PI * 2) * 0.42 * dir); }));
        Sound.sfx('menu');
        if (i >= holds) break;                      // brøt ut under dette vippet
      }
      // 5. Siste stille pause (spenning) og avgjørelsen
      if (holds >= 3) await still(caught ? 900 : 1100);
      if (caught) {
        Sound.sfx('confirm');
        await tween(900, t => closeUp(1, () => {
          shadow(); capsule(CX, GROUND, 4, 0, Math.sin(Math.PI * Math.min(1, t * 1.5)));
          for (let k = 0; k < 6; k++) {                 // stjerner skytes ut
            const a = -Math.PI / 2 + (k - 2.5) * 0.45, r = 30 + 90 * t;
            ctx.fillStyle = `rgba(253,224,71,${1 - t})`; ctx.font = `${18 + 8 * (1 - t)}px system-ui`; ctx.fillText('★', CX + Math.cos(a) * r - 8, GROUND - 50 + Math.sin(a) * r);
          }
        }));
      } else {
        Sound.sfx('escape');
        await tween(420, t => closeUp(1, () => {
          ctx.fillStyle = `rgba(255,255,255,${1 - t})`; ctx.fillRect(0, 0, W, H);
          capsule(CX - 30 * t, GROUND - 20 * t, 4, -0.8 * t); capsule(CX + 30 * t, GROUND - 20 * t, 4, 0.8 * t);
        }));
        view.hideE = false;
      }
      // 6. Tilbake til kampbildet
      await tween(520, t => { if (caught) closeUp(1 - ease(t), () => { shadow(1 - t); capsule(CX + (EPOS.x - CX) * ease(t), GROUND + (EPOS.y - GROUND) * ease(t), 4 - 2 * ease(t)); }); else { closeUp(1 - ease(t)); if (t > 0.5) drawScene(performance.now()); } });
    } finally { view.busy = false; }
    if (!caught) await say(holds >= 3 ? 'Å nei! Den slapp løs i siste liten!' : holds === 0 ? 'Kapselen åpnet seg med en gang!' : 'Kapselen åpnet seg. Monsteret brøt seg fri.');
  }

  async function useItemInBattle() {
    const bag = game.save.bag;
    const keys = Object.keys(ITEMS).filter(k => bag[k] > 0 && ['ball', 'heal', 'cure', 'revive', 'pp'].includes(ITEMS[k].kind));
    if (!keys.length) { await say('Du har ingenting å bruke i kamp.'); return 'cancel'; }
    const ii = await UI.choose('Sekk', keys.map(k => ({ html: `${esc(ITEMS[k].name)} <small>× ${bag[k]}</small>` })), { columns: 2 });
    if (ii === -1) return 'cancel';
    const key = keys[ii], it = ITEMS[key];
    if (it.kind === 'ball') {
      if (!opts.wild || opts.noCatch) { await say('Du kan ikke fange andres Siving-Mon!'); return 'cancel'; }
      bag[key]--;
      await say(`Du kaster en ${it.name}...`);
      const sp = SPECIES[E.mon.species];
      let mult = it.mult || 1;
      if (it.bonusTypes && monTypes(E.mon).some(t => it.bonusTypes.includes(t))) mult *= it.bonus;
      if (E.c.status) mult *= 1.5;
      if (P.mon.heldItem === 'fadderband') mult *= HELD.fadderband.value;
      const chance = it.guaranteed ? 1 : Math.min(1, sp.catchRate * mult * (1 - 0.75 * E.c.hp / E.c.base.hp) + 0.03);
      // Fire kontroller (tre vipp og et siste klikk) med p = sjanse^(1/4), så den samlede sjansen er uendret.
      // Antall vellykkede kontroller avgjør hvor lenge kapselen holder: den kan slippe ut også etter tredje vipp.
      const p4 = Math.pow(chance, 1 / 4);
      let holds = 0;
      if (it.guaranteed) holds = 4; else while (holds < 4 && Math.random() <= p4) holds++;
      const caught = holds === 4;
      const itemSrc = key === 'masterkapsel' ? 'assets/items/masterkapsel.png' : key === 'prokapsel' ? 'assets/items/pro_kapsel.png' : key === 'industri' ? 'assets/items/industrikapsel.png' : 'assets/items/mon_kapsel.png';
      await catchScene(itemSrc, holds, caught);
      if (caught) {
        view.hideE = true;
        await say(`${monName(E.mon)} ble registrert i Siving-dex!`);
        const m = E.mon; sync(E); m.ot = game.save.name; m.uid = uid(); m.fieldLearned = [];
        if (m.status === 'confusion') m.status = null;
        game.addMon(m);
        game.gainPlayerXp(m.level);
        Sound.sfx('capture');
        if (m.shiny) unlockAchievement('shiny');
        return 'caught';
      }
      return 'used';
    }
    if (it.kind === 'heal') {
      if (P.c.hp >= P.c.base.hp) { await say(`${monName(P.mon)} har allerede full HP.`); return 'cancel'; }
      bag[key]--; Sound.sfx('heal');
      const h = Math.min(it.hp, P.c.base.hp - P.c.hp); V11Presentation.hold(P); P.c.hp += h; sync(P);
      await say(`${monName(P.mon)} fikk ${it.name.toLowerCase()} og fikk tilbake ${h} HP.`); V11Presentation.release(P); if(!reduced) await sleep(430/(P.v11Speed||1));
      return 'used';
    }
    if (it.kind === 'cure') {
      if (!P.c.status && !P.c.confusion) { await say(`${monName(P.mon)} har ingen statuseffekt.`); return 'cancel'; }
      bag[key]--; V11Presentation.hold(P); P.c.status = null; P.c.statusTurns = 0; P.c.confusion = 0; sync(P);
      await say(`${monName(P.mon)} er frisk igjen!`); V11Presentation.release(P);
      return 'used';
    }
    if (it.kind === 'pp') {
      bag[key]--; for (const id of P.mon.moves) P.c.pp[id] = MOVES[id].pp; sync(P);
      await say(`${monName(P.mon)} fikk full PP på alle angrep.`);
      return 'used';
    }
    if (it.kind === 'revive') {
      const fainted = party.filter(m => m.hp <= 0);
      if (!fainted.length) { await say('Ingen på laget har besvimt.'); return 'cancel'; }
      const fi = await UI.choose('Hvem skal vekkes?', fainted.map(m => esc(monName(m))));
      if (fi === -1) return 'cancel';
      bag[key]--;
      fainted[fi].hp = Math.max(1, Math.floor(maxHp(fainted[fi]) * it.ratio)); fainted[fi].status = null; fainted[fi].statusTurns = 0;
      if (it.pp) restorePP(fainted[fi]);
      await say(`${monName(fainted[fi])} våknet!`);
      return 'used';
    }
    return 'cancel';
  }
}
