import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V8 B1: én utviklingsdispatcher (games/siving-mon/js/evolution.js) med alle 52 regler
const G = f => readFileSync(new URL("../games/siving-mon/js/" + f, import.meta.url), "utf8");
const ctx = { console, game: { save: { bag: {} } } };
vm.createContext(ctx);
for (const f of ["data/pack.js", "evolution.js"]) vm.runInContext(G(f), ctx, { filename: f });
const run = code => vm.runInContext(code, ctx);
const mon = (species, level, extra = {}) => ({ uid: "u" + species, species, level, hp: 10, ...extra });

test("Siving-Mon evolution rules cover 52 species and only trigger on their own event", () => {
  assert.equal(run("EVO_RULES.length"), 52);
  assert.equal(run("EVO_RULES.every(r => SPECIES[r.species] && SPECIES[r.target])"), true);
  const ev = (m, e, c = {}) => { ctx.M = m; ctx.E = e; ctx.C = c; return run("evaluateEvolution(M, E, C)"); };
  assert.equal(ev(mon(1101, 30), "level", { levelIncreased: true }), null, "Luris utvikles ikke bare av level");
  assert.ok(ev(mon(1101, 18), "tisk_lap", { validLap: true, skin: "tisk", followerUid: "u1101", sameFollower: true }));
  assert.equal(ev(mon(1103, 16, { friendship: 199 }), "friendship"), null);
  assert.ok(ev(mon(1103, 16, { friendship: 200 }), "friendship"));
  assert.equal(ev(mon(701, 16), "check"), null);
  assert.ok(ev(mon(701, 16), "trade", { confirmed: true, receivedUid: "u701", tradeId: 3 }));
  assert.equal(ev(mon(701, 16), "trade", { confirmed: true, receivedUid: "annen", tradeId: 3 }), null);
  assert.ok(ev(mon(109, 25), "level", { levelIncreased: true, weather: "fog", period: "night" }), "Dypglo i nattåke");
  assert.equal(ev(mon(109, 25), "level", { levelIncreased: true, weather: "fog", period: "day" }), null);
  assert.equal(ev(mon(101, 15), "check"), null);
  assert.ok(ev(mon(101, 16), "check"), "vanlig level-regel kvalifiserer også uten nytt level-opp");
  assert.equal(ev(mon(101, 16, { hp: 0 }), "check"), null, "besvimt monster utvikles ikke");
});

test("Siving-Mon weather filters wild species and never falls back to a forbidden one", () => {
  const c = { console, Intl, localStorage: { getItem: () => null, setItem() {} }, osloNow: () => ({ night: false }) };
  vm.createContext(c);
  for (const f of ["data/pack.js", "weather.js"]) vm.runInContext(G(f), c, { filename: f });
  vm.runInContext("this.ENCOUNTERS = { t: [['Dypglo', 5, 8, 10], ['Fotonis', 5, 8, 10]], tom: [['Dypglo', 5, 8, 10]] };", c);
  const ids = (w, p, t = "t") => JSON.parse(vm.runInContext(`JSON.stringify(encounterRows('${t}', { kind: '${w}', period: '${p}' }).map(r => r.species))`, c));
  assert.deepEqual(ids("rain", "night"), [109]);
  assert.deepEqual(ids("rain", "day"), []);
  assert.deepEqual(ids("clear", "day"), [1205]);
  assert.deepEqual(ids("clear", "day", "tom"), [], "tom liste betyr intet møte");
  const w = vm.runInContext("simulatedWeather(new Date('2026-01-10T12:00:00Z'))", c);
  assert.equal(w, vm.runInContext("simulatedWeather(new Date('2026-01-10T12:10:00Z'))", c), "samme halvtime gir samme vær");
});
