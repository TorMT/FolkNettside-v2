import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V18: håndlagde prøverom, ett per gym med egen gimmick. Gåtene løses her med spillets egne funksjoner
// (walkable, gymForce, beltDir, kartobjektene), ikke med en kopi av reglene.
const G = f => readFileSync(new URL("../games/siving-mon/" + f, import.meta.url), "utf8");
const files = ["data/pack.js", "data/campaign.js", "rules.js", "data/items.js", "data/trainers.js", "data/dialogue.js", "data/sprites.js", "world.js", "data/maps.js", "data/gym-master.js", "data/gym-maps.js", "data/long-routes.js", "data/world-dress.js", "data/story.js", "data/gym-puzzles.js", "data/gym-rooms.js", "data/gym-rooms-draw.js"];
const ctx = { performance: { now: () => 0 }, game: { save: { medals: [], flags: {}, party: [], bag: {}, beaten: [] } } }; vm.createContext(ctx);
for (const f of files) vm.runInContext(G("js/" + f), ctx, { filename: f });
const run = code => JSON.parse(vm.runInContext(code, ctx));
const GYMS = ["havbasseng", "hc_lab", "smor_gym", "omega_gym", "berg_gym", "aar_gym", "nabla_gym", "abakus_gym"];

vm.runInContext(`
  var fresh = id => (WORLD_STATE.maps[id] = { sw: {}, slots: {}, crates: {}, seq: {}, cleared: {} });
  var leaderOf = m => Object.values(m.objects).find(o => o.trainer === GYM_INFO[m.id].gym);
  var nearLeader = (m, x, y) => { const l = leaderOf(m); return Math.abs(x - l.x) + Math.abs(y - l.y) === 1; };
  var DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  // ett tastetrykk som i game.step: gå, så tvungen bevegelse (is, bånd, piler) til den stopper
  var press = (m, x, y, d) => { let moved = false;
    for (let k = 0; k < 80; k++) { const nx = x + DV[d][0], ny = y + DV[d][1];
      if (!walkable(m, nx, ny) || objAt(m, nx, ny)?.type === 'warp') return moved ? [x, y] : null;
      const bt = m.objects[nx + ',' + ny]; if (bt && bt.uniq === 'conveyor' && beltDir(mapState(m.id), bt) === BELT_FLIP[d]) return moved ? [x, y] : null;
      x = nx; y = ny; moved = true; let f = gymForce(m, x, y, d); if (f && f === BELT_FLIP[d]) f = null; if (!f) return [x, y]; d = f; }
    return [x, y]; };
  // BFS over (posisjon, revers-spak) med ekte tvungen bevegelse; returnerer antall trekk til prøvelederen
  var solveSlide = id => { const m = getMap(id), ms = fresh(id), a = m.anchors.entry, key = (x, y, r) => x + ',' + y + ',' + r;
    const seen = new Map([[key(a.x, a.y, 0), 0]]), q = [[a.x, a.y, 0]];
    while (q.length) { const [x, y, r] = q.shift(), d0 = seen.get(key(x, y, r)); if (nearLeader(m, x, y)) return d0;
      ms.sw.rev = !!r;
      for (const d of Object.keys(DV)) { const p = press(m, x, y, d); if (p && !seen.has(key(p[0], p[1], r))) { seen.set(key(p[0], p[1], r), d0 + 1); q.push([p[0], p[1], r]); } }
      if (Object.values(DV).some(([dx, dy]) => objAt(m, x + dx, y + dy)?.uniq === 'revers') && !seen.has(key(x, y, 1 - r))) { seen.set(key(x, y, 1 - r), d0 + 1); q.push([x, y, 1 - r]); } }
    return -1; };
  // vanlig gange (ingen glid), med teleportplater og malmvogner
  var walkReach = id => { const m = getMap(id), a = m.anchors.entry, seen = new Set([a.x + ',' + a.y]), q = [[a.x, a.y]], R = GYM_ROOMS[id];
    while (q.length) { const [x, y] = q.shift(); if (nearLeader(m, x, y)) return true;
      const add = (nx, ny) => { if (!seen.has(nx + ',' + ny)) { seen.add(nx + ',' + ny); q.push([nx, ny]); } };
      for (const [dx, dy] of Object.values(DV)) { const nx = x + dx, ny = y + dy, o = objAt(m, nx, ny);
        if (o && o.uniq === 'cart') { const c = R.carts[o.cart], r = c.routes[c.sw ? (mapState(id).sw[c.sw] ? 1 : 0) : 0]; add(r.exit[0], r.exit[1]); continue; }
        if (!walkable(m, nx, ny) || o?.type === 'warp') continue;
        if (o && o.type === 'tpad') { const p = Object.values(m.objects).find(t => t.type === 'tpad' && t.pair === o.pair && t !== o); add(p.x, p.y); continue; }
        add(nx, ny); } }
    return false; };
`, ctx);

test("Siving-Mon gym rooms: all eight gyms are one handcrafted room you enter on solid ground", () => {
  const r = run(`JSON.stringify(${JSON.stringify(GYMS)}.map(id => { const m = getMap(id), a = m.anchors.entry, objs = Object.values(m.objects);
    return { id, entryOk: walkable(m, a.x, a.y) && !['ice', 'belt'].includes(objAt(m, a.x, a.y)?.type), leader: objs.filter(o => o.trainer === GYM_INFO[id].gym).length,
      trainers: objs.filter(o => o.trainer && o.trainer.startsWith(id + '_t')).length, door: objs.some(o => o.type === 'warp' && o.to === 'trondheim'),
      onEnter: MAP_DEFS[id].onEnter, sign: objs.some(o => o.type === 'sign'), gimmick: [...new Set(objs.filter(o => o.uniq && !o.deco && !['deck'].includes(o.uniq)).map(o => o.uniq))].sort() }; }))`);
  const want = { havbasseng: ["hice"], hc_lab: ["quiz"], smor_gym: ["conveyor", "revers"], omega_gym: ["barrier", "cabinet"], berg_gym: ["cart", "pit", "switch"],
    aar_gym: ["reset", "river"], nabla_gym: ["tpad"], abakus_gym: ["arrow", "dfloor"] };
  for (const g of r) {
    assert.ok(g.entryOk, `${g.id}: inngangen står i en vegg eller på et glatt felt`);
    assert.equal(g.leader, 1, g.id); assert.ok(g.trainers >= 3, `${g.id}: ${g.trainers} trenere`); assert.ok(g.door, g.id); assert.ok(g.sign, g.id);
    assert.equal(g.onEnter, "trial_intro", g.id); assert.deepEqual(g.gimmick, want[g.id], g.id);
  }
  // ingen to gymer deler gimmick
  assert.equal(new Set(r.map(g => g.gimmick.join())).size, 8);
});

test("Siving-Mon gliding rooms (ice, conveyors, data floor) are solved with the game's own forced movement", () => {
  const r = run(`JSON.stringify({ hav: solveSlide('havbasseng'), smor: solveSlide('smor_gym'), abak: solveSlide('abakus_gym'), sol: [GYM_ROOMS.havbasseng.sol, GYM_ROOMS.smor_gym.sol, GYM_ROOMS.abakus_gym.sol] })`);
  assert.ok(r.hav > 0 && r.hav >= r.sol[0], `hav ${r.hav}`);
  assert.ok(r.smor > 0 && r.smor >= r.sol[1] - 2, `smør ${r.smor}`);
  assert.ok(r.abak > 0 && r.abak >= r.sol[2], `abakus ${r.abak}`);
  // Smørekoppen krever revers-spaken: uten den kommer du ikke fram
  const noLever = run(`(() => { const m = getMap('smor_gym'), ms = fresh('smor_gym'), a = m.anchors.entry, seen = new Set([a.x + ',' + a.y]), q = [[a.x, a.y]];
    while (q.length) { const [x, y] = q.shift(); if (nearLeader(m, x, y)) return 'true';
      for (const d of Object.keys(DV)) { const p = press(m, x, y, d); if (p && !seen.has(p.join())) { seen.add(p.join()); q.push(p); } } } return 'false'; })()`);
  assert.equal(noLever, false);
});

test("Siving-Mon gate rooms open only when their puzzle is solved (quiz doors, fuses, river, carts, teleports)", () => {
  const r = run(`(() => { const out = {};
    fresh('hc_lab'); out.hcShut = walkReach('hc_lab'); for (const n of [1, 2, 3]) mapState('hc_lab').seq['q' + n] = 1; out.hcOpen = walkReach('hc_lab');
    fresh('omega_gym'); out.omShut = walkReach('omega_gym'); mapState('omega_gym').seq.fuses = 2; out.omOpen = walkReach('omega_gym');
    out.omStart = omegaPower({}).done; out.omSolved = omegaPower({ rot: [2, 1, 1, 3, 1, 2, 0, 0, 0, 0, 3, 0] });
    fresh('aar_gym'); out.aarShut = walkReach('aar_gym'); Object.assign(mapState('aar_gym').seq, { f8_6: 1, f8_7: 1 }); out.aarOpen = walkReach('aar_gym');
    fresh('berg_gym'); out.bergShut = walkReach('berg_gym'); Object.assign(mapState('berg_gym').sw, { S: true, T: true }); out.bergOpen = walkReach('berg_gym');
    out.bergExits = GYM_ROOMS.berg_gym.carts.every(c => c.routes.every(r => walkable(getMap('berg_gym'), r.exit[0], r.exit[1])));
    fresh('nabla_gym'); out.nabla = walkReach('nabla_gym');
    out.pads = Object.values(Object.values(getMap('nabla_gym').objects).filter(o => o.type === 'tpad').reduce((a, o) => (a[o.pair] = (a[o.pair] || 0) + 1, a), {})).every(n => n === 2);
    out.quiz = GYM_QUIZ.every(([q, a]) => q && a.length === 4 && new Set(a).size === 4);
    return JSON.stringify(out); })()`);
  assert.deepEqual(r, { hcShut: false, hcOpen: true, omShut: false, omOpen: true, omStart: false, omSolved: { chain: [8, 4, 5, 9, 10, 6, 2, 3], done: true }, aarShut: false, aarOpen: true,
    bergShut: false, bergOpen: true, bergExits: true, nabla: true, pads: true, quiz: true });
});

test("Siving-Mon gym rooms relocate old saves standing inside a rebuilt gym to its door", () => {
  const r = run(`(() => { const s = { map: 'omega_gym', x: 3, y: 3, flags: {} }; const moved = gymRoomsRelocate(s), a = getMap('omega_gym').anchors.entry;
    const again = gymRoomsRelocate(s); return JSON.stringify({ moved, at: s.x === a.x && s.y === a.y, again, flag: s.flags.gym_rooms_v1 }); })()`);
  assert.deepEqual(r, { moved: true, at: true, again: false, flag: true });
});

test("Siving-Mon rare caves: you never arrive inside a wall", () => {
  vm.runInContext(G('js/data/v14.js'), ctx, { filename: 'data/v14.js' });
  const r = run(`JSON.stringify(['v14_isgrotta', 'v14_skinnegruva', 'v14_reservoar', 'v14_optikklab'].filter(id => MAP_DEFS[id]).map(id => { const m = getMap(id), a = m.anchors.entry; return [id, walkable(m, a.x, a.y)]; }))`);
  for (const [id, ok] of r) assert.ok(ok, id);
  assert.ok(r.length > 0);
});
