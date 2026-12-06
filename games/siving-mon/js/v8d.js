// V8 D og F: datadrevne sideoppdrag, minispill, skjulte prestasjoner, dekor på hybelen, undergrupper og postgame-bosser.
// Data: js/data/v8d.js (tools/import_v8d.py). Faste plasseringer: js/data/v8d-places.js (tools/place_v8d.py).
// Lagres i save.v8d = { q: {questId: {step, done, got: [ankere]}}, games: {id: {best, perfect}}, guilds, decor: {owned, placed},
// titles, badges, stats }. Belønninger gis én gang og i samme operasjon som oppdraget merkes fullført.
const V8D_RT = (() => {
  if (/[?&]noV8dRuntime=1/.test(location.search)) return { off: true };
  const A = V8D.anchors, Q = V8D.quests, GAMES = V8D.games;
  const st = () => {
    const s = game.save, v = s.v8d ||= {};
    v.q ||= {}; v.games ||= {}; v.guilds ||= []; v.titles ||= []; v.badges ||= []; v.stats ||= {};
    v.decor ||= {}; v.decor.owned ||= []; v.decor.placed ||= {};
    return v;
  };
  const esc2 = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sfx = id => { if (typeof Sound !== 'undefined') Sound.sfx(id); };
  const speciesName = id => (SPECIES[id] ? SPECIES[id].name : String(id));

  // ---------- krav ----------
  function gateOk(gate, s = game.save) {
    return (gate || []).every(g => {
      if (g.flag) return !!s.flags[g.flag];
      if (g.medals) return s.medals.length >= g.medals;
      if (g.field) return WORLD_STATE.abilities.has(g.field);
      if (g.bag) return (s.bag[g.bag] || 0) > 0;
      if (g.guild) return st().guilds.includes(g.guild);
      return false;
    });
  }
  const questState = q => st().q[q.id] || null;
  const questVisible = q => !q.hiddenUntil || !!game.save.achievements[q.hiddenUntil];
  function questStatus(q) {
    const r = questState(q);
    if (r && r.done) return 'done';
    if (r) return 'active';
    return gateOk(q.gate) && questVisible(q) ? 'available' : 'locked';
  }
  // Steg som avgjøres av spilltilstand (ikke av å snakke med noen)
  function autoDone(q, step) {
    const s = game.save, r = questState(q);
    switch (step.action) {
      case 'catch_count': return Object.values(SPECIES).filter(sp => sp.types.includes(step.type) && s.dex.caught.includes(sp.id)).length >= step.n;
      case 'weather': { const w = currentWeather(); return w.kind === step.weather && (!step.day || w.period === 'day'); }
      case 'achievement': return !!s.achievements[step.id];
      case 'battle': return !step.at && s.beaten.includes(step.trainer);
      case 'collect': return step.set.every(a => r && (r.got || []).includes(a));
    }
    return false;
  }
  function advance(q) { const r = questState(q); r.step++; r.got = []; game.autosave(); }

  // ---------- belønning ----------
  async function complete(q) {
    const r = questState(q), s = game.save, v = st(), rw = q.reward || {}, got = [];
    if (r.done) return;
    r.done = true; r.at = new Date().toISOString();
    if (rw.money) { s.money += rw.money; got.push(`${rw.money} kr`); }
    if (rw.heldItem && typeof HELD !== 'undefined' && HELD[rw.heldItem]) { giveHeld(rw.heldItem, rw.quantity || 1); got.push(HELD[rw.heldItem].name); }
    if (rw.skin && typeof SKINS !== 'undefined' && SKINS[rw.skin]) {
      if (!s.unlockedSkins.includes(rw.skin)) { s.unlockedSkins.push(rw.skin); got.push(`drakten «${SKINS[rw.skin].name || rw.skin}»`); }
    }
    if (rw.decor && V8D.decor[rw.decor]) {
      if (!v.decor.owned.includes(rw.decor)) { v.decor.owned.push(rw.decor); got.push(`${V8D.decor[rw.decor].name} til hybelen`); }
    }
    if (rw.guild && !v.guilds.includes(rw.guild)) { v.guilds.push(rw.guild); const g = V8D.guilds.find(x => x.id === rw.guild); got.push(`medlemskap i ${g ? g.name : rw.guild}`); }
    if (rw.badge && !v.badges.includes(rw.badge)) v.badges.push(rw.badge);
    game.autosave();
    sfx('badge');
    await UI.say(`Oppdrag fullført: ${q.title}${got.length ? '. Du fikk ' + got.join(', ') + '.' : '.'}`);
    emit('quest_complete', { id: q.id });
    if (rw.guild) emit('guilds', { count: v.guilds.length });
  }

  // ---------- samhandling med et anker ----------
  const who = a => A[a] ? A[a].name : '';
  async function lines(list, speaker) {
    for (const l of list || []) await UI.say(speaker ? `${speaker}: «${l}»` : l);
  }
  async function interact(anchorId) {
    const a = A[anchorId], s = game.save;
    if (!a) return;
    // Bosser og trenere uten oppdrag
    if (a.boss) return bossTalk(a.boss);
    if (a.rare && typeof v14Rare === 'function') return v14Rare(G, a.rare);
    if (a.event && EVENTS[a.event]) return EVENTS[a.event](G);
    // Oppdrag som har et steg på dette ankeret
    for (const q of Q) {
      let status = questStatus(q);
      if (status === 'locked' || status === 'done') continue;
      if (status === 'available' && q.steps[0].at !== anchorId) continue;
      if (status === 'available') { st().q[q.id] = { step: 0, got: [] }; status = 'active'; }
      const r = questState(q);
      while (q.steps[r.step] && autoDone(q, q.steps[r.step])) advance(q);
      const step = q.steps[r.step];
      if (!step) { await complete(q); return; }
      const here = step.at === anchorId || (step.set && step.set.includes(anchorId));
      if (!here) continue;
      const speaker = a.kind === 'npc' ? a.name : null;
      switch (step.action) {
        case 'talk': await lines(step.dialogue, speaker); advance(q); break;
        case 'inspect': await UI.say(`${a.name}.`); await lines(step.dialogue); advance(q); break;
        case 'collect': {
          if ((r.got ||= []).includes(anchorId)) { await UI.say('Den har du allerede tatt med deg.'); return; }
          r.got.push(anchorId); await lines(step.dialogue);
          await UI.say(`${r.got.length} av ${step.set.length}.`);
          if (r.got.length >= step.set.length) advance(q); else game.autosave();
          break;
        }
        case 'field': {
          const f = step.field, fm = (typeof FIELD_MOVES !== 'undefined' && FIELD_MOVES[f]) || FIELD[f] || { name: f };
          await lines(step.dialogue);
          if (!WORLD_STATE.abilities.has(f)) { await UI.say(`Her trengs ${fm.name}. Kom tilbake når et monster på laget kan det.`); return; }
          await UI.say(`Du bruker ${fm.name}.`); emit('field_used', { field: f }); advance(q); break;
        }
        case 'minigame': {
          if (step.dialogue && step.dialogue.length) await lines(step.dialogue, speaker);
          const res = await api.play(step.game);
          if (!res || !res.completed) { await UI.say('Du kan prøve igjen når du vil.'); return; }
          advance(q); break;
        }
        case 'battle': {
          await lines(step.dialogue, speaker);
          const res = await G.battle(step.trainer, { ask: true });
          if (res !== 'win') return;
          advance(q); break;
        }
        default: return;
      }
      // Gikk vi rett videre til et steg på samme sted (eller ferdig)?
      while (q.steps[r.step] && autoDone(q, q.steps[r.step])) advance(q);
      if (!q.steps[r.step]) await complete(q);
      else {
        const next = q.steps[r.step];
        if (next.at === anchorId && next.action !== 'talk') return interact(anchorId);
        if (next.action === 'weather') await UI.say('Kom tilbake når det er klart vær på dagtid.');
        if (next.action === 'catch_count') await UI.say(`Fang ${next.n} ulike Hav-arter og kom tilbake.`);
      }
      return;
    }
    // Ingen aktive steg her: repetisjon eller fri trening
    if (a.kind === 'station') {
      const ids = Q.filter(q => q.steps.some(x => x.at === anchorId && x.game)).map(q => q.steps.find(x => x.at === anchorId).game);
      const open = [...new Set(ids)].filter(id => st().games[id]);
      if (!open.length) return UI.say('En oppgaveterminal. Skjermen viser bare «Venter på oppdrag».');
      const i = await UI.choose('Oppgaveterminal: øv på nytt?', [...open.map(id => GAMES[id].title), 'Avbryt']);
      if (i >= 0 && i < open.length) await api.play(open[i]);
      return;
    }
    if (a.trainer) return G.battle(a.trainer, { ask: true });
    const done = Q.find(q => questStatus(q) === 'done' && q.steps.some(x => x.at === anchorId));
    if (done) return lines(done.repeat && done.repeat[0] ? done.repeat : ['Takk for hjelpen.'], a.kind === 'npc' ? a.name : null);
    const waiting = Q.find(q => q.steps.some(x => x.at === anchorId) && questStatus(q) !== 'locked');
    if (a.kind === 'npc') return UI.say(waiting ? `${a.name}: «Ikke nå, jeg venter på noe. Se i oppdragsloggen.»` : `${a.name}: «Hei! Vi snakkes en annen gang.»`);
    return UI.say(`${a.name}.`);
  }
  // Ankere vises bare når de er relevante: personer når et oppdrag med dem er åpent (eller gjort), ting når steget er aktivt.
  function anchorVisible(id) {
    const a = A[id], s = game.save;
    if (!s) return false;
    if (a.boss) return bossOpen(a.boss);
    if (a.rare || a.event || a.kind === 'door') return true;
    if (a.trainer && !Q.some(q => q.steps.some(x => x.at === id))) return true;
    for (const q of Q) {
      const i = q.steps.findIndex(x => x.at === id || (x.set && x.set.includes(id)));
      if (i < 0) continue;
      const status = questStatus(q);
      if (status === 'locked') continue;
      if (a.kind === 'npc' || a.kind === 'station') return true;
      const r = questState(q);
      if (status === 'active' && r.step === i && !(r.got || []).includes(id)) return true;
    }
    return false;
  }

  // ---------- minispill ----------
  // Tre gjenbrukbare motorer (valg, rekkefølge, rutenett) pluss modellbåt og timing. Feil koster ingenting,
  // forklaringen vises etter feil, og alle nivåer kan startes på nytt.
  const SHIP_LEVELS = [
    ['##########', '#S..1....#', '#.##..##.#', '#....2...#', '#.##.##.3#', '#........#', '##########'],
    ['###########', '#S...1....#', '#.###..##.#', '#..2...#..#', '#.##.#.#3.#', '#....#.4..#', '#.##...##.#', '#.....5...#', '###########'],
    ['############', '#S..1..#...#', '#.##..#..2.#', '#.#.3....#.#', '#...##.#...#', '#.##4.....5#', '#....##.##.#', '#.6.......##', '############'],
  ];
  function play(id) { return GAMES[id] ? playGame(GAMES[id]) : Promise.resolve(null); }
  function playGame(g) {
    const id = g.id;
    return UI.panel(g.title, (body, close) => {
      let lvl = 0, mistakes = 0, collisions = 0;
      const finish = completed => {
        const v = st(), rec = v.games[id] ||= { done: 0, perfect: false };
        if (completed) { rec.done++; if (!mistakes) rec.perfect = true; game.autosave(); emit('minigame_complete', { id, perfect: !mistakes, collisions, tier: g.levels.length }); }
        close({ completed, perfect: completed && !mistakes, collisions });
      };
      const header = () => `<p class="small muted">Nivå ${lvl + 1} av ${g.levels.length}${g.note ? ' · ' + esc2(g.note) : ''}</p>`;
      const restartBtn = '<button data-restart class="ghost">Start nivået på nytt</button>';
      const wrong = (expl) => { mistakes++; sfx('cancel'); return `<div class="card" style="border-color:#f87171"><b>${esc2(g.feedback[1] || 'Ikke helt.')}</b>${expl ? `<p class="small">${esc2(expl)}</p>` : ''}</div>`; };
      const right = () => { sfx('confirm'); return `<div class="card" style="border-color:#4ade80"><b>${esc2(g.feedback[0] || 'Riktig!')}</b></div>`; };
      const next = () => { lvl++; if (lvl >= g.levels.length) finish(true); else render(); };
      // V9: Pensumforståelse (følgeren) gir ett ekstra hint per forsøk; Multimeter gir ett i elektriske oppgaver.
      const hintSources = () => typeof V9SYS !== 'undefined' ? V9SYS.hintSources(g) : [];
      let hints = 0;
      const hintBtn = () => hints > 0 ? `<button data-hint class="ghost">💡 Hint (${hints}) · ${esc2(hintSources().join(', '))}</button>` : '';
      const useHint = (fn) => { const b = body.querySelector('[data-hint]'); if (b) b.onclick = () => { if (hints <= 0) return; hints--; fn(); }; };
      function render() {
        const L = g.levels[lvl];
        hints = hintSources().length;
        const eng = L.engine || g.engine;
        if (eng === 'choice') {
          body.innerHTML = header() + `<p><b>${esc2(L.prompt)}</b></p><div class="row" style="flex-wrap:wrap;gap:8px">${L.options.map((o, i) => `<button data-o="${i}">${esc2(o)}</button>`).join('')}</div><div data-fb></div>${hintBtn()}`;
          // Hint: stryk ett galt svar per hint
          const strike = () => { const wrongs = [...body.querySelectorAll('[data-o]:not([disabled])')].filter(b => L.options[+b.dataset.o] !== L.answer);
            if (wrongs.length) { const w = wrongs[Math.floor(Math.random() * wrongs.length)]; w.disabled = true; w.style.opacity = .35; }
            const hb = body.querySelector('[data-hint]'); if (hb) hb.outerHTML = hintBtn() || '<p class="small muted">Galt svar er strøket.</p>'; useHint(strike); };
          useHint(strike);
          body.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
            const ok = L.options[+b.dataset.o] === L.answer, fb = body.querySelector('[data-fb]');
            if (ok) { fb.innerHTML = right(); body.querySelectorAll('[data-o]').forEach(x => x.disabled = true); setTimeout(next, 700); }
            else { fb.innerHTML = wrong(g.solution) + `<button data-show class="ghost">Vis fasit</button>`; fb.querySelector('[data-show]').onclick = () => { fb.innerHTML += `<p class="small">Fasit: <b>${esc2(L.answer)}</b></p>`; }; }
          });
        } else if (eng === 'sequence') {
          const pick = []; let shown = false;
          const draw = () => {
            body.innerHTML = header() + `<p><b>${esc2(L.prompt)}</b></p><p>Trykk brikkene i riktig rekkefølge.</p>
              <div class="row" style="gap:8px">${L.cards.map((c, i) => `<button data-c="${i}" ${pick.includes(i) ? 'disabled' : ''}>${esc2(c)}</button>`).join('')}</div>
              <p>Valgt: <b>${pick.map(i => esc2(L.cards[i])).join(' → ') || '…'}</b></p><div data-fb></div>${restartBtn}${hintBtn()}${shown ? `<p class="small muted">Hint: neste brikke er «${esc2(L.answer[pick.length] ?? '')}».</p>` : ''}`;
            useHint(() => { shown = true; draw(); setTimeout(() => { shown = false; }, 0); });
            body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
              pick.push(+b.dataset.c);
              if (pick.length === L.answer.length) {
                const ok = pick.every((i, k) => L.cards[i] === L.answer[k]);
                draw(); const fb = body.querySelector('[data-fb]');
                if (ok) { fb.innerHTML = right(); setTimeout(next, 700); }
                else { fb.innerHTML = wrong(g.solution) + `<p class="small">Riktig: ${L.answer.map(esc2).join(' → ')}</p>`; pick.length = 0; setTimeout(draw, 1800); }
              } else draw();
            });
            body.querySelector('[data-restart]').onclick = () => { pick.length = 0; draw(); };
          };
          draw();
        } else if (g.engine === 'grid' || g.engine === 'ship') {
          const grid = g.engine === 'ship' ? SHIP_LEVELS[lvl] : L.grid, rows = grid.map(r => [...r]);
          let px, py; rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'S') { px = x; py = y; } }));
          if (L.start) [px, py] = L.start;
          const buoys = g.engine === 'ship' ? Math.max(...rows.flat().filter(c => /\d/.test(c)).map(Number)) : 0;
          let target = 1, moves = 0, hits = 0, done = false;
          const max = L.maxMoves || 99, maxHits = L.maxCollisions ?? 99;
          const draw = (msg = '') => {
            const cells = rows.map((r, y) => r.map((c, x) => {
              const me = x === px && y === py, goal = L.goal && x === L.goal[0] && y === L.goal[1];
              const bg = c === '#' ? '#334155' : /\d/.test(c) ? (+c < target ? '#166534' : +c === target ? '#f59e0b' : '#92400e') : goal ? '#16a34a' : '#0e7490';
              return `<div style="width:28px;height:28px;background:${bg};display:flex;align-items:center;justify-content:center;font:bold 13px system-ui;color:#fff">${me ? (g.engine === 'ship' ? '⛵' : '🤿') : /\d/.test(c) ? c : goal ? '◎' : ''}</div>`;
            }).join('')).map(r => `<div style="display:flex">${r}</div>`).join('');
            body.innerHTML = header() + `<p><b>${esc2(g.engine === 'ship' ? L.goal : 'Kom deg til målet (◎) innen ' + max + ' trekk.')}</b></p>
              <div style="display:inline-block;border:2px solid #0f172a">${cells}</div>
              <p class="small">Piltaster eller knappene. ${g.engine === 'ship' ? `Bøye ${Math.min(target, buoys)} av ${buoys}. Kollisjoner: ${hits}${maxHits < 99 ? ' (maks ' + maxHits + ')' : ''}.${L.drift ? ' Strømmen drar deg østover hvert fjerde trekk.' : ''}` : `Trekk: ${moves}/${max}.`}</p>
              <div class="row" style="gap:6px"><button data-d="left">←</button><button data-d="up">↑</button><button data-d="down">↓</button><button data-d="right">→</button></div>
              <div data-fb>${msg}</div>${restartBtn}${hintBtn()}`;
            body.querySelectorAll('[data-d]').forEach(b => b.onclick = () => move(b.dataset.d));
            useHint(() => { const d = nextStep(); draw(d ? `<p class="small">Hint: gå ${({ left: 'til venstre', right: 'til høyre', up: 'opp', down: 'ned' })[d]}.</p>` : ''); });
            body.querySelector('[data-restart]').onclick = () => render();
          };
          const blocked = (x, y) => !rows[y] || rows[y][x] === undefined || rows[y][x] === '#';
          // Hint: første steg på korteste vei til neste mål (bøye eller ◎), uten strøm
          function nextStep() {
            let goal = null; rows.forEach((r, y) => r.forEach((c, x) => { if (g.engine === 'ship' ? c === String(target) : (L.goal && x === L.goal[0] && y === L.goal[1])) goal = [x, y]; }));
            if (!goal) return null;
            const seen = new Map([[px + ',' + py, null]]), q = [[px, py]];
            while (q.length) { const [x, y] = q.shift(); if (x === goal[0] && y === goal[1]) break;
              for (const [d, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) { const k = (x + dx) + ',' + (y + dy); if (blocked(x + dx, y + dy) || seen.has(k)) continue; seen.set(k, [x, y, d]); q.push([x + dx, y + dy]); } }
            let k = goal[0] + ',' + goal[1], d = null; if (!seen.has(k)) return null;
            while (seen.get(k)) { const [x, y, dd] = seen.get(k); d = dd; k = x + ',' + y; }
            return d;
          }
          function move(d) {
            if (done) return;
            const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[d];
            moves++;
            if (blocked(px + dx, py + dy)) { if (g.engine === 'ship') { hits++; collisions++; sfx('hit'); } }
            else { px += dx; py += dy; }
            if (g.engine === 'ship' && L.drift && moves % 4 === 0 && !blocked(px + 1, py)) px++;
            const c = rows[py][px];
            if (g.engine === 'ship' && c === String(target)) { target++; sfx('menu'); }
            const won = g.engine === 'ship' ? target > buoys : (px === L.goal[0] && py === L.goal[1]);
            if (won) { done = true; draw(right()); setTimeout(next, 800); return; }
            if (g.engine === 'ship' ? hits > maxHits : moves >= max) { done = true; draw(wrong(g.solution)); setTimeout(() => render(), 1800); return; }
            draw();
          }
          draw();
          const prev = UI.active.onKey;
          UI.active.onKey = k => { if (['left', 'right', 'up', 'down'].includes(k)) return move(k); return prev(k); };
        } else if (g.engine === 'timing') {
          let zone = Math.max(0.12, L.windowMs / 3000); const need = L.successes;
          let hits = 0, t0 = performance.now(), raf, center = 0.3 + Math.random() * 0.4, stopped = false;
          body.innerHTML = header() + `<p><b>Trykk når markøren er i den grønne sonen. ${need} treff trengs.</b></p>
            <div style="position:relative;height:28px;background:#1e293b;border-radius:6px;overflow:hidden"><div data-z style="position:absolute;top:0;bottom:0;background:#16a34a"></div><div data-m style="position:absolute;top:0;bottom:0;width:4px;background:#fde047"></div></div>
            <p data-n>Treff: 0/${need}</p><button data-hit>Trekk inn!</button><div data-fb></div>${hintBtn()}`;
          const z = body.querySelector('[data-z]'), mk = body.querySelector('[data-m]');
          const place = () => { z.style.left = ((center - zone / 2) * 100) + '%'; z.style.width = (zone * 100) + '%'; };
          place();
          useHint(() => { zone = Math.min(0.5, zone * 1.6); place(); const hb = body.querySelector('[data-hint]'); if (hb) hb.outerHTML = '<p class="small muted">Sonen er bredere for dette nivået.</p>'; });
          const pos = () => { const p = ((performance.now() - t0) / (L.windowMs * 2.2)) % 2; return p < 1 ? p : 2 - p; };
          const tick = () => { if (stopped || !body.isConnected) return; mk.style.left = (pos() * 100) + '%'; raf = requestAnimationFrame(tick); };
          tick();
          const hit = () => {
            if (stopped) return;
            const p = pos(), fb = body.querySelector('[data-fb]');
            if (Math.abs(p - center) <= zone / 2) { hits++; sfx('menu'); center = 0.2 + Math.random() * 0.6; place(); fb.innerHTML = ''; }
            else { fb.innerHTML = wrong('Vent til markøren er midt i den grønne sonen.'); }
            body.querySelector('[data-n]').textContent = `Treff: ${hits}/${need}`;
            if (hits >= need) { stopped = true; cancelAnimationFrame(raf); fb.innerHTML = right(); setTimeout(next, 700); }
          };
          body.querySelector('[data-hit]').onclick = hit;
          const prev = UI.active.onKey;
          UI.active.onKey = k => (k === 'ok' ? hit() : prev(k));
        }
      }
      render();
    });
  }

  // ---------- prestasjoner ----------
  // Deklarative krav vurderes av typede håndterere per hendelse (aldri eval). Låste prestasjoner vises ikke noe sted.
  for (const [id, a] of Object.entries(V8D.achievements)) if (!ACHIEVEMENTS[id]) ACHIEVEMENTS[id] = { name: a.name, description: a.description, v8d: true };
  const BOSS_ACH = { v7_nth: ['v8f_nth', 'Med blyant'], v7_master: ['v8f_master', 'FINAL_final_7'], v7_maakekonge: ['v8f_maake', 'Pommes frites-diplomati'] };
  for (const [id, name] of Object.values(BOSS_ACH)) ACHIEVEMENTS[id] ||= { name, description: '', v8d: true };
  async function unlock(id) {
    id = V8D.alias[id] || id;
    const a = V8D.achievements[id];
    if (!(await unlockAchievement(id))) return;
    const rw = (a && a.reward) || {}, v = st();
    if (rw.cosmeticTitle && !v.titles.includes(rw.cosmeticTitle)) v.titles.push(rw.cosmeticTitle);
    if (rw.decor && V8D.decor[rw.decor] && !v.decor.owned.includes(rw.decor)) { v.decor.owned.push(rw.decor); toast(`Ny dekor til hybelen: ${V8D.decor[rw.decor].name}`); }
    game.autosave();
  }
  function check(event, d) {
    const s = game.save, v = st(), S = v.stats;
    for (const [id, a] of Object.entries(V8D.achievements)) {
      if (s.achievements[id] || a.event !== event) continue;
      const c = a.condition || {};
      let ok = false;
      switch (event) {
        case 'quest_complete': ok = d.id === c.id; break;
        case 'minigame_complete': ok = d.id === c.id && (c.collisions === undefined || d.collisions <= c.collisions) && (!c.perfect || d.perfect) && (!c.tier || d.tier >= c.tier); break;
        case 'guilds': ok = d.count >= c.count; break;
        case 'boss': ok = d.id === c.id && d.won; break;
        case 'money': case 'wallet_changed': ok = s.money === (c.balance ?? c.exactMoney); break;
        case 'friendship': ok = s.party.some(m => (m.friendship || 0) >= c.min); break;
        case 'party': ok = s.party.length >= c.maxFriends && s.party.every(m => (m.friendship || 0) >= 255); break;
        case 'steps': case 'walk_total': ok = (S.steps || 0) >= (c.min || c.steps); break;
        case 'skin_unlock': ok = s.unlockedSkins.filter(k => !(c.exclude || []).includes(k)).length >= c.distinctOwned; break;
        case 'field_used': ok = (S.fields || []).length >= c.distinctFields; break;
        case 'map_enter': ok = c.visitedAll.every(r => (S.visited || []).includes(r)); break;
        case 'catch':
          if (c.distinctMethods) ok = (S.methods || []).length >= c.distinctMethods;
          if (c.bothPeriods) ok = Object.values(S.periods || {}).some(p => p.length >= 2);
          break;
        case 'rector': ok = (!c.starterInParty || s.party.some(m => m.species === s.starter || (SPECIES[s.starter] && m.ot === s.name && monLine(m.species) === monLine(s.starter)))) && (!c.neverChangedSkin || !S.skinChanged); break;
        case 'exam': { const st0 = s.party.find(m => monLine(m.species) === monLine(s.starter)); ok = !!st0 && (st0.friendship || 0) >= c.starterFriendship && d.participants.includes(st0.uid); break; }
        case 'travel': ok = (c.dragvollStreak && (S.dragvollStreak || 0) >= c.dragvollStreak) || (c.minute !== undefined && d.from === c.from && d.to === c.to && d.minute >= c.minute); break;
        case 'battle': case 'battle_win': ok = battleCondition(c, d); break;
        case 'damage_resolved': ok = !!d.vestSaved; break;
        case 'weather_evolution': ok = (S.weatherEvos || []).length >= c.count; break;
        case 'special_evolution': ok = (S.specialEvos || []).length >= c.count; break;
        case 'stand_reward': ok = (S.stands || []).length >= c.distinctStandCount; break;
        case 'timed_event_complete': ok = d.id === c.id; break;
      }
      if (ok) unlock(id);
    }
  }
  function battleCondition(c, d) {
    if (!d || d.result !== 'win') return false;
    if (c.won === false) return false;
    if (c.boss === true && !d.boss) return false;
    if (typeof c.boss === 'string' && d.trainer !== c.boss && !(c.boss === 'sluppen' && /^(sluppen|eksamen)/.test(d.trainer || ''))) return false;
    if (c.previousLossesMin && (game.save.stats.sluppenLosses || 0) < c.previousLossesMin) return false;
    if (c.survivors && d.survivors !== c.survivors) return false;
    if (c.remainingHP && d.remainingHP !== c.remainingHP) return false;
    if (c.partySize && game.save.party.length < c.partySize) return false;
    if (c.participants && d.participants.length !== c.participants) return false;
    if (c.maxFriendshipDamage && !d.maxFriendshipHit) return false;
    if (c.wild && !d.wild) return false;
    if (c.trainer && !d.trainer) return false;
    if (c.weather && d.weather !== c.weather) return false;
    if (c.activeType && !d.activeTypes.includes(c.activeType)) return false;
    if (c.consecutive) { const S = st().stats; if ((S.weatherStreak || {})[c.weather] < c.consecutive) return false; }
    if (c.survivedTypeMultiplier && !d.survived4x) return false;
    if (c.minDamageMoves && (d.stabHits < c.minDamageMoves || (c.allDamagingMovesStab && d.nonStabHits > 0))) return false;
    if (c.distinctDamagingTypes && d.dmgTypes.length < c.distinctDamagingTypes) return false;
    if (c.bothUsedKok || c.bothUsedHeldItem === 'kok') { if (!d.kokBoth) return false; }
    return true;
  }
  const monLine = id => { let sp = SPECIES[id]; const seen = new Set(); while (sp && !seen.has(sp.id)) { seen.add(sp.id); const pre = Object.values(SPECIES).find(x => x.evo && x.evo.to === sp.id); if (!pre) break; sp = pre; } return sp ? sp.id : id; };
  function emit(event, d = {}) { try { check(event, d); } catch (e) { console.warn('V8D-prestasjon', e); } }

  // Etter hver kamp: oppsummering fra battle.js (info.v8) → prestasjoner, værrekke og bossbeseiring
  const baseAfter = achievementsAfterBattle;
  achievementsAfterBattle = function (opts, result, info) {
    baseAfter(opts, result, info);
    const s = game.save, v = st(), S = v.stats, b = info.v8 || {};
    const w = currentWeather().kind;
    if (opts.wild) { S.weatherStreak ||= {}; for (const k of Object.keys(S.weatherStreak)) if (k !== w) S.weatherStreak[k] = 0; if (result === 'win') S.weatherStreak[w] = (S.weatherStreak[w] || 0) + 1; else if (result === 'lose') S.weatherStreak[w] = 0; }
    if (result === 'caught') {
      const m = curMap(), ch = tileAt(m, s.x, s.y);
      const method = V8D_RT.fishing ? 'fish' : opts.static ? 'static' : WATER.has(ch) ? 'water' : m.dark ? 'cave' : [';', 'm'].includes(ch) ? 'dark' : ch === ',' ? 'tall' : 'grass';
      S.methods ||= []; if (!S.methods.includes(method)) S.methods.push(method);
      const caught = opts.team && opts.team[0], period = currentWeather().period;
      if (caught) { S.periods ||= {}; const p = S.periods[caught.species] ||= []; if (!p.includes(period)) p.push(period); }
      emit('catch', {});
    }
    if (opts.wild && result === 'win' && opts.team && opts.team[0] && opts.team[0].species === ID['Kantinemåke']) S.maaker = (S.maaker || 0) + 1;
    if (opts.trainer === 'liga_rektor' && result === 'win') emit('rector', {});
    if (opts.trainer === 'eksamen' && result === 'win') emit('exam', { participants: b.participants || [] });
    const left = alive(s.party);
    const d = { result, wild: !!opts.wild, trainer: opts.trainer, boss: !!(opts.trainer && TRAINERS[opts.trainer] && (TRAINERS[opts.trainer].boss || TRAINERS[opts.trainer].medal)),
      weather: w, activeTypes: b.activeTypes || [], survived4x: !!b.survived4x, stabHits: b.stabHits || 0, nonStabHits: b.nonStabHits || 0,
      dmgTypes: b.dmgTypes || [], kokBoth: !!b.kokBoth, participants: b.participants || [], survivors: left.length, remainingHP: left.length === 1 ? left[0].hp : null,
      maxFriendshipHit: !!b.maxFriendshipHit };
    emit('battle', d); emit('battle_win', d);
    if (b.vestSaved) emit('damage_resolved', { vestSaved: true });
    game.autosave();
  };

  // Jevnlige kontroller: steg, besøkte områder, penger, vennskap, drakter (billig; aldri hver frame)
  let lastPos = null;
  setInterval(() => {
    const s = game.save; if (!s || !s.party) return;
    const v = st(), S = v.stats;
    const pos = s.map + ',' + s.x + ',' + s.y;
    if (lastPos && lastPos !== pos) S.steps = (S.steps || 0) + 1;
    lastPos = pos;
    const m = typeof curMap === 'function' ? curMap() : null;
    if (m) {
      const r = m.id === OW ? regionAt(m, s.x, s.y) : m.region, key = r === 'tyholt' ? 'tyholttarnet' : r;
      S.visited ||= []; if (key && !S.visited.includes(key)) { S.visited.push(key); emit('map_enter', {}); }
      if (m.id === 'munkholmen' && !S.visited.includes('munkholmen')) { S.visited.push('munkholmen'); emit('map_enter', {}); }
      if (m.id === 'v9_bymarka' && !S.visited.includes('bymarka')) { S.visited.push('bymarka'); emit('map_enter', {}); }
    }
    if (S.skin0 === undefined) S.skin0 = s.skin || 'standard'; else if ((s.skin || 'standard') !== S.skin0) S.skinChanged = true;
    if (s.money > 0) S.hadMoney = true;
    if (s.money === 0 && S.hadMoney) emit('money', {});   // «0 kr» teller bare når du har brukt opp penger du hadde
    emit('steps', {}); emit('walk_total', {}); emit('friendship', {}); emit('party', {}); emit('skin_unlock', {});
    if (typeof checkV8F === 'function') checkV8F();
  }, 2000);

  // ---------- dekor på hybelen ----------
  // Faste plasser langs veggene i hybelen; bare kosmetikk. Plasser blokkerer aldri døra, sengen eller PC-en.
  const DECOR_SLOTS = [[3, 1], [4, 1], [6, 1], [7, 1], [7, 2], [7, 4], [1, 4], [1, 3]];
  const slotKey = (x, y) => x + ',' + y;
  (MAP_DEFS.hybel.after ||= []).push(m => {
    for (const [x, y] of DECOR_SLOTS) {
      if (m.objects[slotKey(x, y)] || m.tiles[y][x] !== 'f') continue;
      m.objects[slotKey(x, y)] = { x, y, type: 'thing', talk: 'v8d_decor', v8dDecor: true };
    }
  });
  const baseSolid = objSolid;
  objSolid = function (m, o) { if (o.v8dDecor) return !!(game.save && st().decor.placed[slotKey(o.x, o.y)]); return baseSolid(m, o); };
  const baseDraw = drawObject;
  drawObject = function (ctx, m, o, px, py, ms, t) {
    if (o.v8dDecor) {
      const id = game.save && st().decor.placed[slotKey(o.x, o.y)];
      if (id && V8D.decor[id]) { const im = wimg(V8D.decor[id].img); if (im.complete && im.naturalWidth) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, px, py, TILE, TILE); } }
      else if (id === undefined && st().decor.owned.length) { ctx.strokeStyle = 'rgba(253,224,71,.35)'; ctx.setLineDash([3, 3]); ctx.strokeRect(px + 4, py + 4, TILE - 8, TILE - 8); ctx.setLineDash([]); }
      return;
    }
    if (o.v8dAnchor && A[o.v8dAnchor] && A[o.v8dAnchor].kind === 'station') {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 5, py + 4, 22, 18); ctx.fillStyle = '#38bdf8'; ctx.fillRect(px + 8, py + 7, 16, 11);
      ctx.fillStyle = '#475569'; ctx.fillRect(px + 13, py + 22, 6, 7); ctx.fillStyle = '#fde047'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center'; ctx.fillText('✦', px + 16, py + 16); return;
    }
    return baseDraw(ctx, m, o, px, py, ms, t);
  };
  EVENTS.v8d_decor = async (G0, o) => {
    const v = st(), key = slotKey(o.x, o.y), cur = v.decor.placed[key];
    const free = v.decor.owned.filter(id => !Object.values(v.decor.placed).includes(id));
    if (cur) {
      const i = await UI.choose(`${V8D.decor[cur].name}. Hva vil du gjøre?`, ['Ta den ned', ...(free.length ? ['Bytt'] : []), 'La den stå']);
      if (i === 0) { delete v.decor.placed[key]; sfx('cancel'); game.autosave(); }
      if (i === 1 && free.length) { const j = await UI.choose('Hva skal stå her?', [...free.map(id => V8D.decor[id].name), 'Avbryt']); if (j >= 0 && j < free.length) { v.decor.placed[key] = free[j]; sfx('confirm'); game.autosave(); } }
      return;
    }
    if (!free.length) return UI.say(v.decor.owned.length ? 'All pynten din står allerede fremme.' : 'En tom plass på hybelen. Her kan du sette opp pynt du får fra oppdrag.');
    const j = await UI.choose('Hva vil du sette her?', [...free.map(id => V8D.decor[id].name), 'Ingenting']);
    if (j >= 0 && j < free.length) { v.decor.placed[key] = free[j]; sfx('confirm'); await UI.say(`Du setter opp ${V8D.decor[free[j]].name.toLowerCase()}.`); game.autosave(); }
  };

  // ---------- postgame-bosser (F) ----------
  const BOSS = Object.fromEntries(V8D.bosses.map(b => [b.id, b]));
  function bossOpen(id) {
    const s = game.save, S = st().stats;
    switch (id) {
      case 'v7_sensor2': return !!s.flags.league_cleared && (s.stats.sluppenLosses || 0) >= 1;   // klage etter tapt eksamensforsøk
      case 'v7_maakekonge': return (S.maaker || 0) >= 5;                                        // fem måkehendelser
      case 'v7_nth': return !!s.flags.league_cleared;
      case 'v7_master': return !!s.flags.sluppen_cleared;
    }
    return false;
  }
  for (const b of V8D.bosses) {
    TRAINERS[b.id] = { name: b.name, boss: true, optional: true, team: b.team.map(([sp, lv]) => [speciesName(sp), lv]), before: b.intro, after: b.lose, money: 3000 };
  }
  async function bossTalk(id) {
    const b = BOSS[id], s = game.save;
    if (s.beaten.includes(id)) return UI.say(`${b.name}: «${b.lose[b.lose.length - 1]}»`);
    if (id === 'v7_sensor2') await UI.say('Sensor 2: «Du har levert en klage. Klagen gir ny vurdering, ikke en bedre karakter. Er du sikker?»');
    if (id === 'v7_master') {
      await UI.say('Masteroppgaven har noen kommentarer fra veilederen:');
      for (const c of ['«Kan du skrive litt mer om metoden?»', '«Figur 3 mangler aksetitler.»', '«Hva er egentlig forskningsspørsmålet?»']) await UI.say(c);
    }
    const r = await G.battle(id, { ask: true });
    if (r === 'win') {
      emit('boss', { id, won: true });
      if (BOSS_ACH[id]) unlock(BOSS_ACH[id][0]);
    }
  }
  // Trenere fra Kreativt tillegg som ikke allerede står i verden (Bakklandet, Munkholmen, Offshore)
  for (const [id, t] of Object.entries(V8D.trainers)) {
    TRAINERS[id] = { name: t.name, optional: true, team: t.team.map(([sp, lv]) => [speciesName(sp), lv]), before: t.pre, after: t.win, money: Math.max(...t.team.map(x => x[1])) * 40 };
    (typeof DIALOGUE !== 'undefined' ? DIALOGUE : D)[id] = { pre_battle: t.pre, win: t.win, loss: t.loss, repeat: t.repeat };
  }

  // ---------- kartobjekter ----------
  const byMap = {};
  for (const [id, p] of Object.entries(V8D_PLACES)) if (p && A[id]) (byMap[p[0]] ||= []).push([id, p[1], p[2]]);
  for (const [mapId, list] of Object.entries(byMap)) {
    if (!MAP_DEFS[mapId]) { console.warn('V8D: ukjent kart', mapId); continue; }
    if (typeof MAP_CACHE !== 'undefined' && MAP_CACHE[mapId]) console.warn('V8D: kartet var allerede bygget', mapId);
    (MAP_DEFS[mapId].after ||= []).push(m => {
      for (const [id, x, y] of list) {
        if (m.objects[x + ',' + y]) { console.warn('V8D: plassen er opptatt', id, x, y); continue; }
        const a = A[id], cond = () => anchorVisible(id), talk = 'v8d:' + id;
        EVENTS[talk] = () => interact(id);
        if (a.kind === 'door') {   // V14: inngang til en grotte. Synlig hele tiden, men låst til du har feltangrepet og medaljene.
          const fm = FIELD[a.field] || { name: a.field };
          m.warp(x, y, { to: a.dungeon, at: 'entry', v8dAnchor: id, need: () => WORLD_STATE.abilities.has(a.field) && game.save.medals.length >= a.medals,
            locked: `${a.name}: inngangen er sperret. Her trengs ${fm.name} og minst ${a.medals} medalje${a.medals > 1 ? 'r' : ''}.` });
          m.anchor(a.dungeon, x, y + 1); continue;
        }
        if (a.kind === 'npc') m.npc(x, y, Object.assign({ talk, dir: 'down', walker: a.sheet, color: '#0f766e', v8dAnchor: id, cond }, a.trainer && !Q.some(q => q.steps.some(s2 => s2.at === id)) ? {} : {}));
        else m.thing(x, y, { talk, color: a.color, glyph: a.glyph, v8dAnchor: id, cond });
      }
    });
  }
  // Talk-ID-en må ikke se ut som en trener-ID i walkerFor; ankeret har egen walker satt over.

  // ---------- oppdragslogg ----------
  const baseLog = questLog;
  questLog = function () {
    const out = baseLog();
    for (const q of Q) {
      const status = questStatus(q);
      if (status === 'done') out.finished.push({ title: q.title });
      else if (status === 'active') {
        const r = questState(q), step = q.steps[r.step];
        out.active.push({ title: q.title, text: stepText(q, step, r) });
      }
    }
    return out;
  };
  function stepText(q, step, r) {
    const area = (V8D.areas[q.area] || {}).name || q.area;
    if (!step) return 'Snakk med oppdragsgiveren.';
    switch (step.action) {
      case 'talk': return `Snakk med ${who(step.at)} (${area}).`;
      case 'inspect': return `Undersøk ${who(step.at).toLowerCase()} (${area}).`;
      case 'collect': return `Finn ${step.set.length - (r.got || []).length} til av ${who(step.set[0]).toLowerCase()} (${area}).`;
      case 'minigame': return `Løs «${GAMES[step.game].title}» ved ${step.at && A[step.at].kind === 'station' ? 'oppgaveterminalen' : who(step.at)} (${area}).`;
      case 'battle': return `Slå ${TRAINERS[step.trainer] ? TRAINERS[step.trainer].name : 'treneren'} (${area}).`;
      case 'field': return `Bruk et feltangrep ved ${who(step.at).toLowerCase()} (${area}).`;
      case 'catch_count': return `Fang ${step.n} ulike ${TYPES[step.type] ? TYPES[step.type].name : step.type}-arter. Du har ${Object.values(SPECIES).filter(sp => sp.types.includes(step.type) && game.save.dex.caught.includes(sp.id)).length}.`;
      case 'weather': return 'Vent på klart vær på dagtid, og snakk med værforskeren.';
      case 'achievement': return 'Noen ting må man finne ut av selv.';
    }
    return '';
  }
  const basePanel = questPanel;
  questPanel = function () {
    const p = basePanel(), v = st();
    setTimeout(() => {
      const body = document.querySelector('#panel .panel-body');
      if (!body || (!v.guilds.length && !v.titles.length && !v.decor.owned.length)) return;
      const div = document.createElement('div');
      div.innerHTML = `${v.guilds.length ? `<h3>Undergrupper (${v.guilds.length})</h3><p class="small">${v.guilds.map(id => esc2((V8D.guilds.find(g => g.id === id) || {}).name || id)).join(' · ')}</p>` : ''}
        ${v.titles.length ? `<h3>Titler</h3><p class="small">${v.titles.map(esc2).join(' · ')}</p>` : ''}
        ${v.decor.owned.length ? `<p class="small muted">Du har ${v.decor.owned.length} pyntegjenstander. Sett dem opp på hybelen.</p>` : ''}`;
      body.appendChild(div);
    }, 0);
    return p;
  };

  // Fisking markeres så fangstmetoden blir riktig
  const baseFish = fish;
  fish = async function (fromBag) { V8D_RT.fishing = true; try { return await baseFish(fromBag); } finally { V8D_RT.fishing = false; } };

  const api = { interact, play, playGame, questStatus, anchorVisible, gateOk, emit, unlock, st, bossOpen, DECOR_SLOTS };
  return api;
})();
