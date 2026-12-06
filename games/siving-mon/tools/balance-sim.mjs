// V8 E: balansemåling uten nettleser. Kjører kampmotoren (RULES) direkte med seedet tilfeldighet:
// spillerlag (tre profiler) mot hver fagmester, med enkel AI og med strategi-AI (js/ai.js), N kamper hver.
// Bruk: node tools/balance-sim.mjs [kamper=100]. Skriver vinnerandel, turer og bytter per fagmester. Ikke en gjennomspilling.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const N = +(process.argv[2] || 100);
const G = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const ctx = { console, Math: Object.create(Math) };
vm.createContext(ctx);
for (const f of ['data/pack.js', 'rules.js', 'v11/status-state.js', 'v11/status.js', 'data/trainers.js', 'ai.js']) {
  try { vm.runInContext(G(f), ctx, { filename: f }); } catch (e) { if (f !== 'data/trainers.js') throw e; }
}
vm.runInContext(`
for (const [k, m] of Object.entries(MOVES)) m.id = m.id || k;
var moveObj = id => id === RULES.STRUGGLE.id ? RULES.STRUGGLE : MOVES[id];

function seeded(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function mk(species, level, moves) { const sp = SPECIES[species]; const m = { uid: 'u' + species + '_' + level + Math.random(), species, level, moves: (moves && moves.length ? moves.filter(id => MOVES[id]) : RULES.chooseMoves(sp, level, MOVES)).slice(0, 4) }; return m; }
function side(mon) { const c = RULES.createCombatant(SPECIES[mon.species], mon.level, mon.moves.map(moveObj), ABILITIES, mon); return { mon, c }; }
function fight(pTeam, eTeam, trainerId, smart, rng) {
  const ps = pTeam.map(side), es = eTeam.map(side); let pi = 0, ei = 0, turns = 0, switches = 0; const st = { turn: 0, lastSwitch: -99 };
  const team = es.map(s => s.mon); for (const s of es) s.mon.hp = s.c.hp;
  while (turns < 200) {
    turns++; st.turn++;
    const P = ps[pi], E = es[ei];
    for (const s of es) s.mon.hp = s.c.hp;
    if (smart) { const sw = bossWantsSwitch(E, P, team, trainerId, st); if (sw >= 0) { ei = sw; st.lastSwitch = st.turn; switches++; const E2 = es[ei]; RULES.executeMove(P.c, E2.c, RULES.aiPickMove(P.c, E2.c, P.mon.moves, MOVES, TYPE_CHART, rng), TYPE_CHART, rng); } }
    const E2 = es[ei];
    if (E2 === E || !smart) {
      const pm = RULES.aiPickMove(P.c, E.c, P.mon.moves, MOVES, TYPE_CHART, rng);
      const em = smart ? bossPickMove(E, P, trainerId, rng) : RULES.aiPickMove(E.c, P.c, E.mon.moves, MOVES, TYPE_CHART, rng);
      for (const k of RULES.turnOrder(P.c, pm, E.c, em, rng)) { if (P.c.hp <= 0 || E.c.hp <= 0) break; if (k === 0) RULES.executeMove(P.c, E.c, pm, TYPE_CHART, rng); else RULES.executeMove(E.c, P.c, em, TYPE_CHART, rng); }
    }
    RULES.endTurn(ps[pi].c, es[ei].c); if (RULES.beginTurn) { RULES.beginTurn(ps[pi].c); RULES.beginTurn(es[ei].c); }
    ps[pi].c.acted = false; es[ei].c.acted = false;
    if (ps[pi].c.hp <= 0) { pi = ps.findIndex(s => s.c.hp > 0); if (pi < 0) return { win: false, turns, switches }; }
    if (es[ei].c.hp <= 0) { ei = es.findIndex(s => s.c.hp > 0); if (ei < 0) return { win: true, turns, switches }; }
  }
  return { win: false, turns, switches, draw: true };
}
this.sim = (n) => {
  const rows = [];
  // Starter + to vanlige fangster (ikke tre av samme linje, det er ikke et lag en spiller kan ha).
  const profiles = { 'Hav-starter': [101, 401, 206], 'Stål-starter': [301, 401, 605], 'Blandet': [101, 405, 605], 'Allsidig': [101, 201, 401] };
  for (const g of ['gym1','gym2','gym3','gym4','gym5','gym6','gym7','gym8']) {
    const tr = TRAINERS[g]; if (!tr) continue;
    const top = Math.max(...tr.team.map(t => t[1]));
    for (const [pname, fam] of Object.entries(profiles)) {
      const res = { gym: g, profile: pname, simple: 0, smart: 0, turns: 0, switches: 0 };
      for (let i = 0; i < n; i++) for (const smart of [false, true]) {
        const rng = seeded(1000 + i * 7 + (smart ? 1 : 0)); Math.random = rng;
        const pTeam = fam.map(id => { let sid = id; for (let sp = SPECIES[sid]; sp && sp.evo && top >= sp.evo[0]; sp = SPECIES[sid]) sid = sp.evo[1]; return mk(sid, top, null); });
        const eTeam = tr.team.map(([name, lvl, , mv]) => mk(ID[name], lvl, mv));
        const r = fight(pTeam, eTeam, g, smart, rng);
        if (r.win) res[smart ? 'smart' : 'simple']++;
        if (smart) { res.turns += r.turns; res.switches += r.switches; }
      }
      rows.push({ gym: g, profile: pname, level: top, 'vinn % (enkel AI)': Math.round(res.simple / n * 100), 'vinn % (strategi-AI)': Math.round(res.smart / n * 100), 'turer (snitt)': +(res.turns / n).toFixed(1), 'bossbytter (snitt)': +(res.switches / n).toFixed(2) });
    }
  }
  return rows;
};
`, ctx);
const rows = ctx.sim(N);
console.table(rows);
// Snitt over profilene per fagmester (strategi-AI). Mål: 55–80 %.
const avg = {};
for (const r of rows) (avg[r.gym] = avg[r.gym] || []).push(r['vinn % (strategi-AI)']);
console.table(Object.entries(avg).map(([gym, v]) => ({ gym, 'snitt %': Math.round(v.reduce((a, b) => a + b, 0) / v.length), 'lavest %': Math.min(...v), 'innenfor 55–80': (a => a >= 55 && a <= 80)(v.reduce((a, b) => a + b, 0) / v.length) ? 'ja' : 'nei' })));
