// Siving-Mon – monstre (stats, XP, utvikling) og kampsystem.

// ---------- Monstre ----------
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
function xpForLevel(l) { return Math.floor(0.8 * l * l * l); }
function calcStats(mon) {
  const b = SPECIES[mon.species].base, L = mon.level;
  const st = i => Math.floor(b[i] * 2 * L / 100) + 5;
  return { hp: Math.floor(b[0] * 2 * L / 100) + L + 10, atk: st(1), def: st(2), spd: st(3) };
}
function maxHp(mon) { return calcStats(mon).hp; }
function monName(mon) { return mon.nick || SPECIES[mon.species].name; }

function createMon(species, level, ot = null) {
  const moves = [];
  for (const [lv, mv] of SPECIES[species].learn) if (lv <= level && !moves.includes(mv)) moves.push(mv);
  const mon = { uid: uid(), species, level, xp: xpForLevel(level), moves: moves.slice(-4), ot };
  mon.hp = maxHp(mon);
  return mon;
}
function healAll(team) { for (const m of team) m.hp = maxHp(m); }
function alive(team) { return team.filter(m => m.hp > 0); }

// Gir XP og håndterer nivå, nye angrep og utvikling. say() brukes for meldinger.
async function gainXp(mon, amount, say) {
  mon.xp += amount;
  await say(`${monName(mon)} fikk ${amount} XP.`);
  while (mon.level < 100 && mon.xp >= xpForLevel(mon.level + 1)) {
    const oldMax = maxHp(mon);
    mon.level++;
    mon.hp += maxHp(mon) - oldMax;
    await say(`${monName(mon)} gikk opp til nivå ${mon.level}!`);
    for (const [lv, mv] of SPECIES[mon.species].learn) {
      if (lv === mon.level && !mon.moves.includes(mv)) {
        if (mon.moves.length >= 4) {
          const old = mon.moves.shift();
          await say(`${monName(mon)} glemte ${MOVES[old].name}...`);
        }
        mon.moves.push(mv);
        await say(`...og lærte ${MOVES[mv].name}!`);
      }
    }
  }
}
async function checkEvolution(mon, say) {
  const evo = SPECIES[mon.species].evo;
  if (evo && mon.level >= evo[0]) {
    const from = monName(mon), ratio = mon.hp / maxHp(mon);
    mon.species = evo[1];
    if (!mon.nick) delete mon.nick;
    mon.hp = Math.max(1, Math.round(ratio * maxHp(mon)));
    for (const [lv, mv] of SPECIES[mon.species].learn) if (lv <= mon.level && !mon.moves.includes(mv)) { if (mon.moves.length >= 4) mon.moves.shift(); mon.moves.push(mv); }
    await say(`Hva?! ${from} utvikler seg... til ${SPECIES[mon.species].name}!`);
    return true;
  }
  return false;
}

// ---------- Skade ----------
function calcDamage(att, def, moveId) {
  const mv = MOVES[moveId];
  if (!mv.power) return { dmg: 0, mult: 1, crit: false };
  const A = calcStats(att), D = calcStats(def);
  const stab = SPECIES[att.species].type === mv.type ? 1.5 : 1;
  const mult = typeMult(mv.type, SPECIES[def.species].type);
  const crit = Math.random() < 1 / 16;
  const base = ((2 * att.level / 5 + 2) * mv.power * A.atk / D.def) / 50 + 2;
  const dmg = Math.max(1, Math.floor(base * stab * mult * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15)));
  return { dmg: mult === 0 ? 0 : dmg, mult, crit };
}

// Enkel AI: velger angrepet med best forventet skade, med litt tilfeldighet. Helbreder seg når HP er lav.
function aiPickMove(att, def) {
  let best = att.moves[0], bestScore = -1;
  for (const m of att.moves) {
    const mv = MOVES[m];
    let score = mv.heal ? (att.hp / maxHp(att) < 0.35 ? 999 : 0)
      : mv.power * (mv.acc / 100) * typeMult(mv.type, SPECIES[def.species].type) * (SPECIES[att.species].type === mv.type ? 1.5 : 1);
    score *= 0.8 + Math.random() * 0.4;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

// ---------- Kamp ----------
// opts: { team: [mon], trainer: id|null, pvp: navn|null, wild: bool }
// Returnerer 'win' | 'lose' | 'run' | 'caught'
async function runBattle(game, opts) {
  const party = game.save.party;
  const enemy = opts.team;
  const tr = opts.trainer ? TRAINERS[opts.trainer] : null;
  const B = { e: enemy[0], p: alive(party)[0], participants: new Set() };
  const overlay = document.getElementById('battle');
  const cv = document.getElementById('bcanvas'), ctx = cv.getContext('2d');
  const say = t => { draw(); return UI.say(t); };
  let anim = { shakeE: 0, shakeP: 0 };

  function hpBar(x, y, mon, showNum) {
    const mh = maxHp(mon), r = Math.max(0, mon.hp / mh);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y, 220, 58);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'left';
    ctx.fillText(`${monName(mon)}  Nv ${mon.level}`, x + 10, y + 20);
    const ty = TYPES[SPECIES[mon.species].type];
    ctx.fillStyle = ty.color; ctx.fillRect(x + 160, y + 8, 52, 16);
    ctx.fillStyle = '#000'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText(ty.name, x + 186, y + 20);
    ctx.fillStyle = '#333'; ctx.fillRect(x + 10, y + 30, 200, 8);
    ctx.fillStyle = r > 0.5 ? '#22c55e' : r > 0.2 ? '#eab308' : '#ef4444'; ctx.fillRect(x + 10, y + 30, 200 * r, 8);
    if (showNum) { ctx.fillStyle = '#fff'; ctx.font = '12px system-ui'; ctx.textAlign = 'right'; ctx.fillText(`${Math.max(0, mon.hp)} / ${mh}`, x + 210, y + 52); }
  }
  function draw() {
    const g = ctx.createLinearGradient(0, 0, 0, cv.height);
    const dark = SPECIES[B.e.species].type === 'MORK';
    g.addColorStop(0, dark ? '#1e1b4b' : '#0c4a6e'); g.addColorStop(1, dark ? '#0f0a1e' : '#155e75');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.ellipse(470, 150, 120, 26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(170, 270, 140, 30, 0, 0, 7); ctx.fill();
    if (B.e.hp > 0 || anim.showFaintE) drawMon(ctx, B.e.species, 470 + (anim.shakeE ? (Math.random() - 0.5) * 10 : 0), 110, 52, true);
    if (B.p && B.p.hp > 0) drawMon(ctx, B.p.species, 170 + (anim.shakeP ? (Math.random() - 0.5) * 10 : 0), 220, 64, false);
    hpBar(20, 20, B.e, false);
    if (B.p) hpBar(400, 230, B.p, true);
    if (tr || opts.pvp) { // ballindikator for trenerens lag
      enemy.forEach((m, i) => { ctx.fillStyle = m.hp > 0 ? '#f87171' : '#555'; ctx.beginPath(); ctx.arc(30 + i * 16, 92, 5, 0, 7); ctx.fill(); });
    }
  }
  async function shake(side) { anim[side] = 1; for (let i = 0; i < 6; i++) { draw(); await sleep(45); } anim[side] = 0; draw(); }

  async function doMove(att, def, moveId, attIsPlayer) {
    const mv = MOVES[moveId];
    await say(`${attIsPlayer ? '' : (opts.wild ? 'Vill ' : 'Motstanderens ')}${monName(att)} bruker ${mv.name}!`);
    if (Math.random() * 100 >= mv.acc) return say('Men det bommet!');
    if (mv.heal) {
      const h = Math.floor(maxHp(att) * mv.heal); att.hp = Math.min(maxHp(att), att.hp + h);
      return say(`${monName(att)} fikk tilbake ${h} HP.`);
    }
    const { dmg, mult, crit } = calcDamage(att, def, moveId);
    def.hp = Math.max(0, def.hp - dmg);
    await shake(attIsPlayer ? 'shakeE' : 'shakeP');
    if (crit) await say('Fullträff!');
    if (mult > 1) await say('Det var supereffektivt!');
    else if (mult > 0 && mult < 1) await say('Det var lite effektivt...');
  }

  async function enemyTurn() {
    if (B.e.hp > 0 && B.p.hp > 0) await doMove(B.e, B.p, aiPickMove(B.e, B.p), false);
  }

  // Returnerer true hvis spilleren fortsatt har noen igjen
  async function handlePlayerFaint() {
    await say(`${monName(B.p)} besvimte!`);
    B.participants.delete(B.p);
    if (!alive(party).length) return false;
    const next = await pickPartyMember('Hvem skal ut?', false);
    B.p = party[next]; B.participants.add(B.p);
    await say(`Kom igjen, ${monName(B.p)}!`);
    return true;
  }
  // Returnerer true hvis motstanderen har flere igjen
  async function handleEnemyFaint() {
    await say(`${opts.wild ? 'Vill ' : 'Motstanderens '}${monName(B.e)} besvimte!`);
    const share = alive([...B.participants]);
    const total = Math.floor(SPECIES[B.e.species].xp * B.e.level / 7 * (opts.wild ? 1 : 1.5));
    for (const m of share) {
      await gainXp(m, Math.max(1, Math.floor(total / share.length)), say);
    }
    const next = enemy.find(m => m.hp > 0);
    if (!next) return false;
    B.e = next; B.participants = new Set([B.p]);
    game.markSeen(B.e.species);
    await say(`${tr ? tr.name : opts.pvp} sender ut ${monName(B.e)}!`);
    return true;
  }

  async function pickPartyMember(text, cancel) {
    while (true) {
      const i = await UI.choose(text, party.map(m => ({
        html: `${esc(monName(m))} <small>Nv ${m.level} · ${m.hp}/${maxHp(m)} HP</small>`, disabled: m.hp <= 0,
      })), { cancel, columns: 2 });
      if (i === -1 || party[i] !== B.p) return i;
      await UI.say(`${monName(party[i])} er allerede ute!`);
    }
  }

  // ---- Start ----
  overlay.hidden = false;
  game.markSeen(B.e.species);
  B.participants.add(B.p);
  if (opts.wild) await say(`En vill ${monName(B.e)} dukket opp!`);
  else if (tr) { await say(`${tr.name} utfordrer deg til kamp!`); await say(`«${tr.intro}»`); await say(`${tr.name} sender ut ${monName(B.e)}!`); }
  else await say(`${opts.pvp} utfordrer deg til kamp! (laget styres av datamaskinen)`);
  await say(`Kom igjen, ${monName(B.p)}!`);

  let result = null;
  while (!result) {
    draw();
    const a = await UI.choose(`Hva skal ${monName(B.p)} gjøre?`, ['Angrip', 'Lag', 'Sekk', 'Flykt'], { cancel: false, columns: 2 });
    let playerActed = false, playerFirst = true, moveId = null;

    if (a === 0) {
      const mi = await UI.choose('Velg angrep', B.p.moves.map(m => {
        const mv = MOVES[m], ty = TYPES[mv.type];
        return { html: `${esc(mv.name)} <small style="color:${ty.color}">${ty.name}${mv.power ? ' · ' + mv.power : ''}</small>` };
      }), { columns: 2 });
      if (mi === -1) continue;
      moveId = B.p.moves[mi];
      playerFirst = calcStats(B.p).spd >= calcStats(B.e).spd;
      if (playerFirst) await doMove(B.p, B.e, moveId, true); else await enemyTurn();
      playerActed = true;
    } else if (a === 1) {
      const i = await pickPartyMember('Bytt til hvem?', true);
      if (i === -1) continue;
      await say(`${monName(B.p)}, kom tilbake!`);
      B.p = party[i]; B.participants.add(B.p);
      await say(`Kom igjen, ${monName(B.p)}!`);
      await enemyTurn();
    } else if (a === 2) {
      const bag = game.save.bag;
      const keys = Object.keys(ITEMS).filter(k => bag[k] > 0);
      if (!keys.length) { await say('Sekken er tom!'); continue; }
      const ii = await UI.choose('Sekk', keys.map(k => ({ html: `${esc(ITEMS[k].name)} <small>× ${bag[k]}</small>` })), { columns: 2 });
      if (ii === -1) continue;
      const key = keys[ii], it = ITEMS[key];
      if (it.kind === 'ball') {
        if (!opts.wild) { await say('Du kan ikke fange andres Siving-Mon!'); continue; }
        bag[key]--;
        await say(`Du kaster ${it.name.toLowerCase()}et...`);
        const sp = SPECIES[B.e.species];
        const chance = Math.min(1, sp.catchRate * it.mult * (1 - 0.75 * B.e.hp / maxHp(B.e)) + 0.05);
        for (let i = 0; i < 3; i++) { await shake('shakeE'); await sleep(150); if (Math.random() > Math.pow(chance, 1 / 3)) break; if (i === 2) result = 'caught'; }
        if (result === 'caught') {
          await say(`Du fanget ${monName(B.e)}!`);
          B.e.ot = game.save.name; B.e.uid = uid();
          game.addMon(B.e);
          game.gainSp(B.e.level);
          break;
        }
        await say('Åh nei! Den slapp ut av nettet!');
      } else if (it.kind === 'heal') {
        if (B.p.hp >= maxHp(B.p)) { await say(`${monName(B.p)} har allerede full HP.`); continue; }
        bag[key]--;
        const h = Math.min(it.hp, maxHp(B.p) - B.p.hp); B.p.hp += h;
        await say(`${monName(B.p)} fikk ${it.name.toLowerCase()} og fikk tilbake ${h} HP.`);
      } else if (it.kind === 'revive') {
        const fainted = party.filter(m => m.hp <= 0);
        if (!fainted.length) { await say('Ingen på laget har besvimt.'); continue; }
        const fi = await UI.choose('Hvem skal vekkes?', fainted.map(m => esc(monName(m))));
        if (fi === -1) continue;
        bag[key]--;
        fainted[fi].hp = Math.max(1, Math.floor(maxHp(fainted[fi]) * it.ratio));
        await say(`${monName(fainted[fi])} våknet!`);
      }
      await enemyTurn();
    } else if (a === 3) {
      if (!opts.wild) { await say('Du kan ikke flykte fra en trenerkamp!'); continue; }
      if (Math.random() < 0.75 || calcStats(B.p).spd > calcStats(B.e).spd) { await say('Du kom deg unna!'); result = 'run'; break; }
      await say('Du kom deg ikke unna!');
      await enemyTurn();
    }

    // Andre halvdel av angrepsrunden
    if (playerActed) {
      if (playerFirst && B.e.hp > 0) await enemyTurn();
      else if (!playerFirst && B.p.hp > 0 && B.e.hp > 0) await doMove(B.p, B.e, moveId, true);
    }
    if (B.e.hp <= 0 && !(await handleEnemyFaint())) { result = 'win'; break; }
    if (B.p.hp <= 0 && !(await handlePlayerFaint())) result = 'lose';
  }

  // Utvikling etter kampen
  if (result === 'win' || result === 'caught') for (const m of party) await checkEvolution(m, say);
  overlay.hidden = true;
  return result;
}
