// V8 C4: mat gir vennskap med dagsgrenser, favorittmaten avsløres først etter mating, og maten koster penger.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const root = new URL("../games/siving-mon/", import.meta.url);
test("C4: mat, dagsgrenser og favorittmat", async () => {
  const ctx = { console, toasts: [], Intl, Math, Date, performance: { now: () => 0 }, esc: s => String(s) };
  vm.createContext(ctx);
  for (const f of ["js/data/pack.js", "js/data/items.js", "js/data/v7.js"]) vm.runInContext(readFileSync(new URL(f, root), "utf8").replace(/^const (\w+) =/gm, "var $1 ="), ctx);
  vm.runInContext(`var game = { save: { bag: {}, friendLedger: {}, friendOnce: {}, party: [] }, autosave() {} };
    var toast = t => toasts.push(t), Sound = { cry() {} }, monName = m => 'M', alive = p => p, tileAt = () => '.', curMap = () => ({});
    var pickTarget = async (t, f) => game.save.party.find(f) || null;`, ctx);
  for (const f of ["js/companions.js", "js/food.js"]) { try { vm.runInContext(readFileSync(new URL(f, root), "utf8"), ctx, { filename: f }); } catch (e) { if (!/CREATIVE_EVENTS|RANDOM_EVENTS/.test(e.message)) throw e; } }
  await vm.runInContext(`(async () => {
    for (const t of TYPE_ORDER) if (!FOOD[FOOD_BY_TYPE[t]]) throw new Error('mangler favoritt for ' + t);
    for (const k of Object.keys(FOOD)) { if (ITEMS[k].kind !== 'food' || !(ITEMS[k].price > 0)) throw new Error('mat må koste penger: ' + k); }
    const m = { uid: 'a', species: 101, hp: 10, friendship: 50 }; game.save.party = [m];
    const fav = favoriteFood(101), other = Object.keys(FOOD).find(k => k !== fav);
    game.save.bag[fav] = 5; game.save.bag[other] = 9;
    if (knownFavorite(101)) throw new Error('favoritt skal være skjult');
    globalThis.res = [];
    for (let i = 0; i < 3; i++) res.push(await feedMon(fav));
    for (let i = 0; i < 6; i++) res.push(await feedMon(other));
    globalThis.left = [game.save.bag[fav], game.save.bag[other]]; globalThis.known = knownFavorite(101); globalThis.fr = m.friendship;
  })()`, ctx);
  assert.deepEqual([...ctx.res], [5, 5, 0, 1, 1, 1, 1, 1, 0]);
  assert.deepEqual([...ctx.left], [3, 4]);
  assert.equal(ctx.fr, 65);
  assert.ok(ctx.known);
});
