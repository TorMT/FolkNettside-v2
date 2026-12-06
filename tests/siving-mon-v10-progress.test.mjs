// V10 progresjon: oppgraderte oppdrag, kjeder og spillsystemer har data og er lastet i riktig rekkefølge.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const root = new URL("../games/siving-mon/", import.meta.url);
const load = f => { const c = {}; vm.createContext(c); vm.runInContext(readFileSync(new URL(f, root), "utf8").replace(/^const (\w+) =/gm, "var $1 ="), c); return c; };
test("V10: oppdrag, kjeder og systemer", () => {
  const C = load("js/v10/content-data.js").V10_CONTENT, C9 = load("js/v9/content-data.js").V9_CONTENT;
  const html = readFileSync(new URL("index.html", root), "utf8"), pos = f => html.indexOf(`src="${f}"`);
  assert.equal(C.quest_upgrades.length, 20); assert.equal(C.quest_chains.length, 6);
  for (const u of C.quest_upgrades) {
    assert.ok(C9.quests.some(q => q.id === u.id), u.id);
    if (u.steps.includes("quiz")) assert.ok(C.quizzes[u.area], "quiz " + u.area);
  }
  for (const ch of C.quest_chains) {
    assert.ok(C.world_sites.some(s => s.id === ch.giver), ch.giver);
    for (const r of ch.requiredQuests) assert.ok(C9.quests.some(q => q.id === r), r);
  }
  for (const f of ["js/quests.js", "js/v9/maps-v9.js", "js/v10/map-qol.js", "js/v9/systems-rt.js"]) assert.ok(pos(f) > 0 && pos(f) < pos("js/v10/progress.js"), f);
  assert.ok(pos("js/v10/progress.js") < pos("js/v10/quests-v10.js"));
  const battle = readFileSync(new URL("js/battle.js", root), "utf8");
  assert.match(battle, /medals\.length >= 1 && Settings\.cfg\.xpShare !== false/);
  const prog = readFileSync(new URL("js/v10/progress.js", root), "utf8");
  assert.match(prog, /noBlackout: true/); assert.match(prog, /backupPush\('før Nytt spill\+'/);
});
