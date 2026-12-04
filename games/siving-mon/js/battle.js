// Siving-Mon – monstre (stats, XP, utvikling) og kampsystem.

// ---------- Monstre ----------
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
function xpForLevel(l) { return Math.floor(0.6 * l * l * l); }
const STAT_KEYS = ['hp', 'atk', 'def', 'spes', 'fart'];
function calcStats(mon) {
  const b = SPECIES[mon.species].base, L = mon.level;
  const st = i => Math.floor(b[i] * 2 * L / 100) + 5;
  return { hp: Math.floor(b[0] * 2 * L / 100) + L + 10, atk: st(1), def: st(2), spes: st(3), fart: st(4) };
}
function maxHp(mon) { return calcStats(mon).hp; }
function monName(mon) { return mon.nick || SPECIES[mon.species].name; }
function monTypes(mon) { return SPECIES[mon.species].types; }

function createMon(species, level, ot = null) {
  const moves = [];
  for (const [lv, mv] of SPECIES[species].learn) if (lv <= level && !moves.includes(mv)) moves.push(mv);
  const mon = { uid: uid(), species, level, xp: xpForLevel(level), moves: moves.slice(-4), ot, status: null };
  mon.hp = maxHp(mon);
  return mon;
}
function healMon(m) { m.hp = maxHp(m); m.status = null; delete m.sleep; }
function healAll(team) { for (const m of team) healMon(m); }
function alive(team) { return team.filter(m => m.hp > 0); }

async function gainXp(mon, amount, say) {
  if (mon.level >= 100) return;
  mon.xp += amount;
  await say(`${monName(mon)} fikk ${amount} XP.`);
  while (mon.level < 100 && mon.xp >= xpForLevel(mon.level + 1)) {
    const oldMax = maxHp(mon);
    mon.level++;
    if (mon.hp > 0) mon.hp += maxHp(mon) - oldMax;
    await say(`${monName(mon)} gikk opp til level ${mon.level}!`);
    for (const [lv, mv] of SPECIES[mon.species].learn) if (lv === mon.level) await learnMove(mon, mv, say);
  }
}
// Lærer et angrep. Har monsteret fire, glemmes det eldste (enkelt og forutsigbart).
async function learnMove(mon, mv, say) {
  if (mon.moves.includes(mv)) return false;
  if (mon.moves.length >= 4) { const old = mon.moves.shift(); await say(`${monName(mon)} glemte ${MOVES[old].name}...`); }
  mon.moves.push(mv);
  await say(`...og lærte ${MOVES[mv].name}!`);
  return true;
}
async function evolve(mon, to, say) {
  const from = monName(mon), ratio = mon.hp / maxHp(mon);
  mon.species = to;
  mon.hp = Math.max(1, Math.round(ratio * maxHp(mon)));
  for (const [lv, mv] of SPECIES[to].learn) if (lv <= mon.level && !mon.moves.includes(mv) && mon.moves.length < 4) mon.moves.push(mv);
  await say(`Hva?! ${from} utvikler seg... til ${SPECIES[to].name}!`);
  game.markCaught(to);
}
async function checkEvolution(mon, say) {
  const evo = SPECIES[mon.species].evo;
  if (evo && evo.level && mon.level >= evo.level && mon.hp > 0) { await evolve(mon, evo.to, say); return true; }
  return false;
}

// ---------- Skade ----------
const STAGE_MULT = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
function effStat(mon, key, stages) {
  let v = calcStats(mon)[key] * STAGE_MULT((stages && stages[key]) || 0);
  if (key === 'fart' && mon.status === 'lammet') v *= 0.5;
  if (key === 'atk' && mon.status === 'brann') v *= 0.5;
  return v;
}
function calcDamage(att, def, moveId, A, D, field) {
  const mv = MOVES[moveId];
  if (!mv.power) return { dmg: 0, mult: 1, crit: false };
  const phys = mv.cat === 'fys';
  const a = effStat(att, phys ? 'atk' : 'spes', A.stages), d = effStat(def, phys ? 'def' : 'spes', D.stages);
  const stab = monTypes(att).includes(mv.type) ? 1.5 : 1;
  const mult = typeMult(mv.type, monTypes(def));
  const crit = Math.random() < 1 / 16;
  const fieldBoost = field && field.type === mv.type ? 1.5 : 1;
  const base = ((2 * att.level / 5 + 2) * mv.power * a / d) / 50 + 2;
  const dmg = Math.max(1, Math.floor(base * stab * mult * fieldBoost * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15)));
  return { dmg, mult, crit };
}

// AI: velger angrepet med best forventet verdi. Helbreder seg ved lav HP, bruker status når motstanderen er frisk.
function aiPickMove(att, def, A, D, aggressive) {
  let best = att.moves[0], bestScore = -1;
  for (const m of att.moves) {
    const mv = MOVES[m], e = mv.effect || {};
    let score;
    if (mv.power) score = mv.power * (mv.acc / 100) * typeMult(mv.type, monTypes(def)) * (monTypes(att).includes(mv.type) ? 1.5 : 1);
    else if (e.heal) score = att.hp / maxHp(att) < 0.35 ? 200 : 0;
    else if (e.status) score = def.status ? 0 : aggressive ? 20 : 55;
    else if (e.stat) score = ((e.target === 'self' ? A.stages[e.stat] : -D.stages[e.stat]) || 0) >= 2 ? 0 : aggressive ? 25 : 45;
    else if (e.copy) score = D.lastMove && MOVES[D.lastMove].power ? 50 : 0;
    else if (e.field) score = A.field && A.field.turns > 0 ? 0 : 35;
    else score = 10;
    score *= 0.8 + Math.random() * 0.4;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

// ---------- Kamp ----------
// opts: { team, trainer (id), trainerName, wild, pvp (navn), canFlee, noCatch, tutorial, fiveMinutes, legendary, onSendOut(mon, say) }
// Returnerer 'win' | 'lose' | 'run' | 'caught'
async function runBattle(opts) {
  const party = game.save.party;
  const enemy = opts.team;
  const foeName = opts.trainerName || (opts.trainer && TRAINERS[opts.trainer] && TRAINERS[opts.trainer].name) || opts.pvp;
  const P = { mon: alive(party)[0], stages: {}, lastMove: null }, E = { mon: enemy[0], stages: {}, lastMove: null };
  const field = { type: null, turns: 0 };
  let participants = new Set([P.mon]), result = null, fiveMinDone = false;
  const overlay = document.getElementById('battle');
  const cv = document.getElementById('bcanvas'), ctx = cv.getContext('2d');
  const say = t => { draw(); return UI.say(t); };
  const anim = {};
  const wildPrefix = () => opts.wild ? 'Vill ' : 'Motstanderens ';

  function hpBar(x, y, mon, showNum, stages) {
    const mh = maxHp(mon), r = Math.max(0, mon.hp / mh);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y, 230, 62);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(`${monName(mon)}  Lv ${mon.level}`, x + 10, y + 20);
    monTypes(mon).forEach((t, i) => {
      ctx.fillStyle = TYPES[t].color; ctx.fillRect(x + 172 - i * 54, y + 6, 50, 14);
      ctx.fillStyle = '#000'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(TYPES[t].name, x + 197 - i * 54, y + 17);
    });
    ctx.fillStyle = '#333'; ctx.fillRect(x + 10, y + 30, 210, 8);
    ctx.fillStyle = r > 0.5 ? '#22c55e' : r > 0.2 ? '#eab308' : '#ef4444'; ctx.fillRect(x + 10, y + 30, 210 * r, 8);
    ctx.textAlign = 'left'; ctx.font = '11px system-ui';
    let sx = x + 10;
    if (mon.status) { ctx.fillStyle = STATUS[mon.status].color; ctx.fillRect(sx, y + 43, 30, 14); ctx.fillStyle = '#000'; ctx.fillText(STATUS[mon.status].short, sx + 3, y + 54); sx += 34; }
    const st = Object.entries(stages || {}).filter(([, v]) => v).map(([k, v]) => `${STAT_NAMES[k].slice(0, 3)}${v > 0 ? '+' : ''}${v}`).join(' ');
    if (st) { ctx.fillStyle = '#e5e7eb'; ctx.fillText(st, sx, y + 54); }
    if (showNum) { ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.font = '12px system-ui'; ctx.fillText(`${Math.max(0, mon.hp)} / ${mh}`, x + 220, y + 55); }
  }
  function draw() {
    const g = ctx.createLinearGradient(0, 0, 0, cv.height);
    const dark = monTypes(E.mon).includes('MORKE');
    g.addColorStop(0, dark ? '#1e1b4b' : '#0c4a6e'); g.addColorStop(1, dark ? '#0f0a1e' : '#155e75');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    if (field.turns > 0) { ctx.fillStyle = TYPES[field.type].color + '33'; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.ellipse(470, 150, 120, 26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(170, 270, 140, 30, 0, 0, 7); ctx.fill();
    if (E.mon.hp > 0) drawMon(ctx, E.mon.species, 470 + (anim.e ? (Math.random() - 0.5) * 10 : 0), 108, 52, true);
    if (P.mon && P.mon.hp > 0) drawMon(ctx, P.mon.species, 170 + (anim.p ? (Math.random() - 0.5) * 10 : 0), 218, 64, false);
    hpBar(18, 16, E.mon, false, E.stages);
    if (P.mon) hpBar(396, 226, P.mon, true, P.stages);
    if (!opts.wild) enemy.forEach((m, i) => { ctx.fillStyle = m.hp > 0 ? '#f87171' : '#555'; ctx.beginPath(); ctx.arc(28 + i * 16, 92, 5, 0, 7); ctx.fill(); });
    if (field.turns > 0) { ctx.fillStyle = '#fff'; ctx.font = '11px system-ui'; ctx.textAlign = 'right'; ctx.fillText(`Kampforhold: ${TYPES[field.type].name} (${field.turns})`, 630, 200); }
  }
  async function shake(side) { anim[side] = 1; for (let i = 0; i < 6; i++) { draw(); await sleep(45); } anim[side] = 0; draw(); }

  // Status før angrep. Returnerer false hvis monsteret ikke kan handle.
  async function canAct(S, isPlayer) {
    const mon = S.mon, who = (isPlayer ? '' : wildPrefix()) + monName(mon);
    if (mon.status === 'sovn') {
      mon.sleep = (mon.sleep ?? 1 + Math.floor(Math.random() * 3)) - 1;
      if (mon.sleep < 0) { mon.status = null; delete mon.sleep; await say(`${who} våknet!`); }
      else { await say(`${who} sover.`); return false; }
    }
    if (mon.status === 'lammet' && Math.random() < 0.25) { await say(`${who} er lammet og klarer ikke å angripe!`); return false; }
    if (S.confused > 0) {
      S.confused--;
      if (S.confused === 0) await say(`${who} er ikke forvirret lenger.`);
      else if (Math.random() < 0.33) {
        await say(`${who} er forvirret og skadet seg selv!`);
        mon.hp = Math.max(0, mon.hp - Math.max(1, Math.floor(maxHp(mon) / 10)));
        await shake(isPlayer ? 'p' : 'e');
        return false;
      }
    }
    return true;
  }
  function applyStatus(S, status) {
    if (status === 'forvirret') { if (S.confused > 0) return false; S.confused = 2 + Math.floor(Math.random() * 3); return true; }
    if (S.mon.status) return false;
    S.mon.status = status; if (status === 'sovn') S.mon.sleep = 1 + Math.floor(Math.random() * 3);
    return true;
  }
  async function doMove(A, D, moveId, isPlayer) {
    const att = A.mon, def = D.mon;
    let mv = MOVES[moveId];
    const who = (isPlayer ? '' : wildPrefix()) + monName(att), target = (isPlayer ? wildPrefix() : '') + monName(def);
    await say(`${who} bruker ${mv.name}!`);
    if (mv.effect && mv.effect.copy) {
      if (!D.lastMove || MOVES[D.lastMove].effect?.copy) return say('Men det var ingenting å kopiere!');
      moveId = D.lastMove; mv = MOVES[moveId];
      await say(`Kopierte ${mv.name}!`);
    }
    A.lastMove = moveId;
    if (Math.random() * 100 >= mv.acc) return say('Men det bommet!');
    const e = mv.effect || {};
    if (mv.power) {
      const { dmg, mult, crit } = calcDamage(att, def, moveId, A, D, field.turns > 0 ? field : null);
      def.hp = Math.max(0, def.hp - dmg);
      await shake(isPlayer ? 'e' : 'p');
      if (crit) await say('Fullträff!');
      if (mult > 1) await say('Det var supereffektivt!'); else if (mult < 1) await say('Det var lite effektivt...');
    }
    if (e.heal) { const h = Math.floor(maxHp(att) * e.heal); att.hp = Math.min(maxHp(att), att.hp + h); await say(`${who} fikk tilbake ${h} HP.`); }
    if (e.field) { field.type = e.field; field.turns = e.turns; await say(`Kampforholdene endret seg! ${TYPES[e.field].name}-angrep blir sterkere.`); }
    if (e.status && def.hp > 0 && Math.random() < (e.chance ?? 1)) {
      if (applyStatus(D, e.status)) await say(`${target} ble ${STATUS[e.status].name}!`);
      else if (!mv.power) await say('Men det hadde ingen effekt.');
    }
    if (e.stat && Math.random() < (e.chance ?? 1)) {
      const S = e.target === 'self' ? A : D, mon = e.target === 'self' ? att : def;
      if (mon.hp > 0) for (const k of [e.stat, e.also].filter(Boolean)) {
        const before = S.stages[k] || 0, after = Math.max(-6, Math.min(6, before + e.stages));
        S.stages[k] = after;
        const name = (e.target === 'self' ? who : target);
        await say(after === before ? `${name} sitt ${STAT_NAMES[k]} kan ikke endres mer.` : `${name} sitt ${STAT_NAMES[k]} ${e.stages > 0 ? 'økte' : 'sank'}${Math.abs(e.stages) > 1 ? ' kraftig' : ''}!`);
      }
    }
  }
  async function endOfTurn(S, isPlayer) {
    const mon = S.mon;
    if (mon.hp <= 0) return;
    const who = (isPlayer ? '' : wildPrefix()) + monName(mon);
    if (mon.status === 'gift' || mon.status === 'brann') {
      const d = Math.max(1, Math.floor(maxHp(mon) / (mon.status === 'gift' ? 8 : 16)));
      mon.hp = Math.max(0, mon.hp - d);
      await say(`${who} tar skade av å være ${STATUS[mon.status].name}.`);
    }
  }
  async function enemyTurn() {
    if (E.mon.hp > 0 && P.mon.hp > 0 && await canAct(E, false)) await doMove(E, P, aiPickMove(E.mon, P.mon, E, P, fiveMinDone), false);
  }
  async function pickPartyMember(text, cancel, allowFainted) {
    while (true) {
      const i = await UI.choose(text, party.map(m => ({
        html: `${esc(monName(m))} <small>Lv ${m.level} · ${m.hp}/${maxHp(m)} HP${m.status ? ' · ' + STATUS[m.status].short : ''}</small>`, disabled: !allowFainted && m.hp <= 0,
      })), { cancel, columns: 2 });
      if (i === -1 || allowFainted || party[i] !== P.mon) return i;
      await UI.say(`${monName(party[i])} er allerede ute!`);
    }
  }
  function sendOut(mon) { P.mon = mon; P.stages = {}; P.confused = 0; participants.add(mon); }

  async function handlePlayerFaint() {
    await say(`${monName(P.mon)} besvimte!`);
    participants.delete(P.mon);
    if (!alive(party).length) return false;
    const next = await pickPartyMember('Hvem skal ut?', false);
    sendOut(party[next]);
    await say(`Kom igjen, ${monName(P.mon)}!`);
    return true;
  }
  async function handleEnemyFaint() {
    await say(`${wildPrefix()}${monName(E.mon)} besvimte!`);
    const total = Math.floor(SPECIES[E.mon.species].xp * E.mon.level / 5 * (opts.wild ? 1 : 1.5));
    const active = alive([...participants]);
    // XP-deling: deltakerne deler hele summen, resten av laget får halvparten (mindre grinding).
    for (const m of active) await gainXp(m, Math.max(1, Math.floor(total / active.length)), say);
    for (const m of alive(party).filter(m => !participants.has(m))) await gainXp(m, Math.max(1, Math.floor(total / 2 / Math.max(1, active.length))), say);
    game.gainPlayerXp(Math.ceil(E.mon.level / 2));
    const next = enemy.find(m => m.hp > 0);
    if (!next) return false;
    E.mon = next; E.stages = {}; E.confused = 0; E.lastMove = null;
    participants = new Set([P.mon]);
    game.markSeen(E.mon.species);
    await say(`${foeName} sender ut ${monName(E.mon)}!`);
    if (opts.onSendOut) await opts.onSendOut(E.mon, say);
    return true;
  }

  // ---- Start ----
  overlay.hidden = false;
  game.markSeen(E.mon.species);
  if (opts.wild) await say(opts.legendary ? `${monName(E.mon)} viser seg!` : `En vill ${monName(E.mon)} dukket opp!`);
  else if (opts.introText !== false) {
    if (opts.trainer || opts.trainerName) await say(`${foeName} utfordrer deg til kamp!`);
    else await say(`${foeName} utfordrer deg til kamp! (laget styres av datamaskinen)`);
    await say(`${foeName} sender ut ${monName(E.mon)}!`);
    if (opts.onSendOut) await opts.onSendOut(E.mon, say);
  }
  UI.portrait(null);
  await say(`Kom igjen, ${monName(P.mon)}!`);

  while (!result) {
    draw();
    const a = await UI.choose(`Hva skal ${monName(P.mon)} gjøre?`, ['Angrip', 'Lag', 'Sekk', 'Flykt'], { cancel: false, columns: 2 });
    let moveId = null, acted = false;

    if (a === 0) {
      const mi = await UI.choose('Velg angrep', P.mon.moves.map(m => {
        const mv = MOVES[m], ty = TYPES[mv.type];
        return { html: `${esc(mv.name)} <small style="color:${ty.color}">${ty.name}${mv.power ? ' · ' + mv.power : ' · status'}</small>` };
      }), { columns: 2 });
      if (mi === -1) continue;
      moveId = P.mon.moves[mi]; acted = true;
    } else if (a === 1) {
      const i = await pickPartyMember('Bytt til hvem?', true);
      if (i === -1) continue;
      await say(`${monName(P.mon)}, kom tilbake!`);
      sendOut(party[i]);
      await say(`Kom igjen, ${monName(P.mon)}!`);
      await enemyTurn();
    } else if (a === 2) {
      const r = await useItemInBattle();
      if (r === 'cancel') continue;
      if (r === 'caught') { result = 'caught'; break; }
      await enemyTurn();
    } else if (a === 3) {
      if (!opts.wild || opts.legendary && opts.noFlee) { await say('Du kan ikke flykte fra denne kampen!'); continue; }
      if (Math.random() < 0.75 || effStat(P.mon, 'fart', P.stages) > effStat(E.mon, 'fart', E.stages)) { await say('Du kom deg unna!'); result = 'run'; break; }
      await say('Du kom deg ikke unna!');
      await enemyTurn();
    }

    if (acted) {
      const pFirst = effStat(P.mon, 'fart', P.stages) >= effStat(E.mon, 'fart', E.stages);
      if (pFirst) { if (await canAct(P, true)) await doMove(P, E, moveId, true); if (E.mon.hp > 0) await enemyTurn(); }
      else { await enemyTurn(); if (P.mon.hp > 0 && E.mon.hp > 0 && await canAct(P, true)) await doMove(P, E, moveId, true); }
    }
    await endOfTurn(P, true); await endOfTurn(E, false);
    if (field.turns > 0 && --field.turns === 0) await say('Kampforholdene er tilbake til normalt.');

    // «Fem minutter igjen» (Eksamen): siste monster under halv HP
    if (opts.fiveMinutes && !fiveMinDone && E.mon.hp > 0 && !enemy.some(m => m !== E.mon && m.hp > 0) && E.mon.hp < maxHp(E.mon) / 2) {
      fiveMinDone = true;
      await say('«Fem minutter igjen.»');
      for (const k of ['atk', 'spes', 'fart']) E.stages[k] = Math.min(6, (E.stages[k] || 0) + 1);
      await say('Eksamen skjerper angrepsmønsteret! Angrep, spesial og fart økte.');
    }
    if (E.mon.hp <= 0 && !(await handleEnemyFaint())) { result = 'win'; break; }
    if (P.mon.hp <= 0 && !(await handlePlayerFaint())) result = 'lose';
  }

  if (result === 'win' || result === 'caught') for (const m of party) await checkEvolution(m, say);
  overlay.hidden = true;
  return result;

  // Sekk i kamp
  async function useItemInBattle() {
    const bag = game.save.bag;
    const keys = Object.keys(ITEMS).filter(k => bag[k] > 0 && ['ball', 'heal', 'cure', 'revive'].includes(ITEMS[k].kind));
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
      if (E.mon.status) mult *= E.mon.status === 'sovn' ? 2 : 1.5;
      const chance = it.guaranteed ? 1 : Math.min(1, sp.catchRate * mult * (1 - 0.75 * E.mon.hp / maxHp(E.mon)) + 0.03);
      let caught = it.guaranteed;
      if (!caught) for (let i = 0; i < 3; i++) { await shake('e'); await sleep(150); if (Math.random() > Math.pow(chance, 1 / 3)) break; if (i === 2) caught = true; }
      if (caught) {
        await say(`${monName(E.mon)} ble registrert i Siving-dex!`);
        const m = E.mon; m.ot = game.save.name; m.uid = uid(); delete m.sleep; if (m.status === 'forvirret') m.status = null;
        game.addMon(m);
        game.gainPlayerXp(m.level);
        return 'caught';
      }
      await say('Kapselen åpnet seg. Monsteret brøt seg fri.');
      return 'used';
    }
    if (it.kind === 'heal') {
      if (P.mon.hp >= maxHp(P.mon)) { await say(`${monName(P.mon)} har allerede full HP.`); return 'cancel'; }
      bag[key]--;
      const h = Math.min(it.hp, maxHp(P.mon) - P.mon.hp); P.mon.hp += h;
      await say(`${monName(P.mon)} fikk ${it.name.toLowerCase()} og fikk tilbake ${h} HP.`);
      return 'used';
    }
    if (it.kind === 'cure') {
      if (!P.mon.status && !P.confused) { await say(`${monName(P.mon)} har ingen statuseffekt.`); return 'cancel'; }
      bag[key]--; P.mon.status = null; delete P.mon.sleep; P.confused = 0;
      await say(`${monName(P.mon)} er frisk igjen!`);
      return 'used';
    }
    if (it.kind === 'revive') {
      const fainted = party.filter(m => m.hp <= 0);
      if (!fainted.length) { await say('Ingen på laget har besvimt.'); return 'cancel'; }
      const fi = await UI.choose('Hvem skal vekkes?', fainted.map(m => esc(monName(m))));
      if (fi === -1) return 'cancel';
      bag[key]--;
      fainted[fi].hp = Math.max(1, Math.floor(maxHp(fainted[fi]) * it.ratio)); fainted[fi].status = null;
      await say(`${monName(fainted[fi])} våknet!`);
      return 'used';
    }
    return 'cancel';
  }
}
