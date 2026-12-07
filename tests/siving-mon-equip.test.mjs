import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Bytte/lære angrep utenfor kamp: et monster med færre enn fire angrep får det nye lagt til, ikke en feilmelding.
const G = f => readFileSync(new URL("../games/siving-mon/js/" + f, import.meta.url), "utf8");
const ctx = { console };
vm.createContext(ctx);
for (const f of ["data/pack.js", "rules.js"]) vm.runInContext(G(f), ctx, { filename: f });
vm.runInContext("this.R = RULES; this.S = SPECIES; this.M = MOVES;", ctx);
const { R, S, M } = ctx;
const progress = { badges: [], manuals: [] };
const sp = Object.values(S).find(s => s.learn.filter(([l, id]) => l <= 40 && M[id]).length >= 6);
const learned = [...new Set(sp.learn.filter(([l, id]) => l <= 40 && M[id]).map(([, id]) => id))];

test("equipKnown appends when a mon has a free move slot", () => {
  const mon = { species: sp.id, level: 40, moves: learned.slice(0, 2) };
  const r = R.equipKnown(mon, sp, M, {}, progress, 2, learned[2]);
  assert.equal(r.old, undefined);
  assert.deepEqual([...mon.moves], learned.slice(0, 3));
  assert.throws(() => R.equipKnown(mon, sp, M, {}, progress, 4, learned[3]), /Ugyldig angrepsplass/);
});

test("equipKnown still swaps a slot when all four are filled", () => {
  const mon = { species: sp.id, level: 40, moves: learned.slice(0, 4) };
  const r = R.equipKnown(mon, sp, M, {}, progress, 1, learned[4]);
  assert.equal(r.old, learned[1]);
  assert.equal(mon.moves[1], learned[4]);
  assert.equal(mon.moves.length, 4);
});

test("choice dialogs show a visible back button and sit above open panels", () => {
  assert.match(G("ui.js"), /dlg-back[\s\S]*finish\(-1\)/);
  const css = readFileSync(new URL("../games/siving-mon/css/style.css", import.meta.url), "utf8");
  assert.match(css, /body:has\(#panel:not\(\[hidden\]\)\) #dialog:not\(\[hidden\]\) \{ z-index: 30; \}/);
});
