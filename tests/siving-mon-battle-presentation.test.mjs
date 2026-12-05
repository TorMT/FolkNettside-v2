import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V11: HP-baren følger treffet i animasjonen, ikke resultatet fra RULES (games/siving-mon/js/v11/battle-presentation.js)
const ctx = {};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("../games/siving-mon/js/v11/battle-presentation.js", import.meta.url), "utf8"), ctx);
const P = ctx.V11Presentation;
const snap = (hp, max = 100, status = null) => ({ hp, maxHp: max, status, confusion: 0, stages: {} });

test("Siving-Mon battle HP stays until the hit marker and splits multi-hits", () => {
  const tl = P.timeline(snap(100), snap(100), snap(100), snap(40), { hits: [30, 30], damage: 60 }, { durationMs: 600, hitAt: [200, 400] }, 1);
  assert.equal(P.sample(tl, 0).d.hp, 100);
  assert.equal(P.sample(tl, 199).d.hp, 100);
  assert.equal(P.sample(tl, 200).d.hp, 70);
  assert.equal(P.sample(tl, 400).d.hp, 40);
  const fast = P.timeline(snap(100), snap(100), snap(100), snap(40), { hits: [60] }, { durationMs: 600, hitAt: [300] }, 3);
  assert.equal(fast.duration, 200);
  const miss = P.timeline(snap(100), snap(100), snap(100), snap(100), { miss: true, hits: [] }, { durationMs: 400, hitAt: [200] }, 1);
  assert.ok(!miss.points.some(p => p.kind === "hit"), "ingen falske treff ved bom");
  const status = P.timeline(snap(100), snap(100), snap(100), snap(80, 100, "burn"), { hits: [20] }, { durationMs: 400, hitAt: [250] }, 1);
  assert.equal(P.sample(status, 100).d.status, null, "status vises først ved treffet");
  assert.equal(P.sample(status, 260).d.status, "burn");
});
