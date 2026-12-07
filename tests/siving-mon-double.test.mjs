import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V17 dobbeltkamp: utvalgte trenere kjemper to og to; Gruppekontrakt gir partneren 10 % mer skade.
const G = f => readFileSync(new URL("../games/siving-mon/" + f, import.meta.url), "utf8");
const ctx = { console, performance: { now: () => 0 } };
vm.createContext(ctx);
for (const f of ["data/pack.js", "data/campaign.js", "rules.js", "data/items.js", "data/trainers.js", "double.js"]) vm.runInContext(G("js/" + f), ctx, { filename: f });

test("Siving-Mon double battles: chosen trainers have at least two monsters and are flagged", () => {
  const r = JSON.parse(vm.runInContext(`JSON.stringify(DOUBLE_TRAINERS.map(id => ({ id, ok: !!TRAINERS[id], double: TRAINERS[id]?.double, n: (TRAINERS[id]?.team || []).length })))`, ctx));
  assert.ok(r.length >= 6);
  for (const t of r) { assert.ok(t.ok, t.id); assert.equal(t.double, true, t.id); assert.ok(t.n >= 2, t.id); }
});

test("Siving-Mon Gruppekontrakt boosts damage by 10 % only when the double battle sets it", () => {
  const out = JSON.parse(vm.runInContext(`(() => {
    const sp = Object.values(SPECIES)[0], mv = Object.entries(MOVES).find(([, m]) => m.power >= 40 && m.category === 'physical');
    const move = { id: mv[0], ...mv[1] };
    const a = RULES.createCombatant(sp, 50, [move], ABILITIES, { uid: 'a' }), d = RULES.createCombatant(sp, 50, [move], ABILITIES, { uid: 'd' });
    const rng = () => 0.5, base = RULES.HOOKS.damageFactor(a, d, move, 1);
    a.dblBoost = 1.1; const boosted = RULES.HOOKS.damageFactor(a, d, move, 1);
    return JSON.stringify({ base, boosted });
  })()`, ctx));
  assert.equal(out.base, 1);
  assert.ok(Math.abs(out.boosted - 1.1) < 1e-9);
});

test("Siving-Mon routes trainer battles to the double engine (2 v 1 when you have only one fighter)", () => {
  const battle = G("js/battle.js"), game = G("js/game.js"), html = G("index.html");
  assert.match(battle, /opts\.double && !opts\.pvp && !opts\.wild && typeof runDoubleBattle === 'function' && alive\(opts\.party \|\| game\.save\.party\)\.length >= 1 && alive\(opts\.team\)\.length >= 2/);
  assert.match(game, /double: !!tr\.double/);
  assert.ok(html.indexOf('src="js/double.js"') > html.indexOf('src="js/battle.js"') && html.indexOf('src="js/double.js"') < html.indexOf('src="js/game.js"'));
  assert.match(G("js/data/items.js") + G("js/v9/content-data.js"), /v9_gruppekontrakt[\s\S]*doubleOnly/);
});
