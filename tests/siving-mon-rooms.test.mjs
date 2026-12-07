import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V18: håndlagde prøverom. Havbassenget er ett rom med isgulv, trenere på øyer og prøvelederen bak rekkverket.
const G = f => readFileSync(new URL("../games/siving-mon/" + f, import.meta.url), "utf8");
const files = ["data/pack.js", "data/campaign.js", "rules.js", "data/items.js", "data/trainers.js", "data/dialogue.js", "data/sprites.js", "world.js", "data/maps.js", "data/gym-master.js", "data/gym-maps.js", "data/long-routes.js", "data/world-dress.js", "data/story.js", "data/gym-puzzles.js", "data/gym-unique.js", "data/gym-rooms.js"];
const ctx = { performance: { now: () => 0 }, game: { save: { medals: [], flags: {}, party: [], bag: {}, beaten: [] } } }; vm.createContext(ctx);
for (const f of files) vm.runInContext(G("js/" + f), ctx, { filename: f });

test("Siving-Mon Havbassenget is one handcrafted ice room you enter on solid ground", () => {
  const r = JSON.parse(vm.runInContext(`(() => { const m = getMap('havbasseng'), a = m.anchors.entry, objs = Object.values(m.objects);
    return JSON.stringify({ w: m.w, h: m.h, entryOk: walkable(m, a.x, a.y), entryOnIce: objAt(m, a.x, a.y)?.type === 'ice',
      leader: objs.filter(o => o.trainer === 'gym1').length, trainers: objs.filter(o => o.trainer && o.trainer.startsWith('havbasseng_t')).length,
      ice: objs.filter(o => o.type === 'ice').length, bollards: objs.filter(o => o.uniq === 'bollard').length, onEnter: MAP_DEFS.havbasseng.onEnter,
      door: objs.some(o => o.type === 'warp' && o.to === 'trondheim') }); })()`, ctx));
  assert.equal(r.w, 21); assert.equal(r.h, 17);
  assert.ok(r.entryOk, "inngangen står ikke i en vegg"); assert.equal(r.entryOnIce, false);
  assert.equal(r.leader, 1); assert.equal(r.trainers, 4); assert.ok(r.ice > 100); assert.ok(r.bollards >= 8);
  assert.equal(r.onEnter, "trial_intro"); assert.ok(r.door);
});

test("Siving-Mon Havbassenget ice puzzle is solvable with the game's own walkability in the stated number of slides", () => {
  const n = vm.runInContext(`(() => { const m = getMap('havbasseng'), a = m.anchors.entry, lead = Object.values(m.objects).find(o => o.trainer === 'gym1');
    const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, ice = (x, y) => objAt(m, x, y)?.type === 'ice';
    const slide = (x, y, d) => { let moved = false; for (let k = 0; k < 60; k++) { const nx = x + DV[d][0], ny = y + DV[d][1];
      if (!walkable(m, nx, ny) || objAt(m, nx, ny)?.type === 'warp') return moved ? [x, y] : null; x = nx; y = ny; moved = true; if (!ice(x, y)) return [x, y]; } return [x, y]; };
    const seen = new Map([[a.x + ',' + a.y, 0]]), q = [[a.x, a.y]];
    while (q.length) { const [x, y] = q.shift(), d0 = seen.get(x + ',' + y);
      if (Math.abs(x - lead.x) + Math.abs(y - lead.y) === 1) return d0;
      for (const d of Object.keys(DV)) { const r = slide(x, y, d); if (r && !seen.has(r.join())) { seen.set(r.join(), d0 + 1); q.push(r); } } }
    return -1; })()`, ctx);
  assert.ok(n > 0, "prøvelederen kan nås");
  assert.ok(n >= vm.runInContext("GYM_ROOMS.havbasseng.sol", ctx), `løsningen er ${n} trekk`);
});
