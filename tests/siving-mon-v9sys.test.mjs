// V9-systemene: referansefunksjonene i js/v9/systems.mjs, og at runtime-modulen er lastet i spillet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../games/siving-mon/js/v9/systems.mjs";
const html = readFileSync(new URL("../games/siving-mon/index.html", import.meta.url), "utf8");
test("V9: feltevner, møtevekter, holdegjenstander og vennskapsrest", () => {
  const defs = [{ id: "v9_magnetic", species: [304], params: { weightType: "STAL", factor: 2 } }, { id: "v9_social", species: [1101], params: { friendFactor: 1.25 } }];
  assert.equal(S.fieldAbilityFor(304, defs).id, "v9_magnetic");
  assert.equal(S.encounterRate(0.1, { params: { encounterFactor: 0.7 } }).toFixed(2), "0.07");
  assert.equal(S.fishMiss(0.3, { params: { fishMiss: 0.2 } }), 0.2);
  const mon = { friendship: 50 }, ab = defs[1];
  for (let i = 0; i < 4; i++) S.gainFriendship(mon, 1, ab);
  assert.equal(mon.friendship, 55);
  assert.equal(S.heldDamageFactor({ effect: { specialDamageFactor: 1.15, physicalDamageFactor: 0.9 } }, "special"), 1.15);
  assert.equal(S.heldDamageFactor({ effect: { incomingCriticalFactor: 0.7 } }, "physical", "HAV", true, true), 0.7);
  const c = { heldItem: "v9_semesterplan" };
  assert.equal(S.consumeStatDropBlock(c, [{ id: "v9_semesterplan", effect: { preventStatDrop: 1 } }], -1), true);
  assert.equal(c.heldItem, null);
  assert.match(html, /js\/v9\/systems-rt\.js/);
  const rules = readFileSync(new URL("../games/siving-mon/js/rules.js", import.meta.url), "utf8");
  assert.match(rules, /critFactor/);
  const rt = readFileSync(new URL("../games/siving-mon/js/v9/systems-rt.js", import.meta.url), "utf8"), v8d = readFileSync(new URL("../games/siving-mon/js/v8d.js", import.meta.url), "utf8");
  assert.match(rt, /function hintSources/); assert.match(rt, /function cameraShot/); assert.match(v8d, /V9SYS\.hintSources\(g\)/); assert.match(rules, /blockDrop/);
});
