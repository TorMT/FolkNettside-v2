import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V11-statusregler: søvn som ny primærstatus, frost og søvn blokkerer to handlingsmuligheter og går så over.
const G = f => readFileSync(new URL("../games/siving-mon/js/" + f, import.meta.url), "utf8");
const ctx = { console };
vm.createContext(ctx);
for (const f of ["data/pack.js", "rules.js", "v11/status-state.js", "v11/status.js"]) vm.runInContext(G(f), ctx, { filename: f });
vm.runInContext("this.R = RULES; this.S = SPECIES; this.M = MOVES; this.ST = STATUS;", ctx);
const { R, S, M, ST, V11Status } = ctx;
const moveObj = id => ({ id, ...M[id] });
const fighter = (sp, lvl, moves) => R.createCombatant(S[sp], lvl, moves.map(moveObj), vm.runInContext("ABILITIES", ctx), { uid: "t" + sp });
const tackle = Object.keys(M).find(id => M[id].category === "physical" && M[id].power >= 40 && M[id].acc === 100 && !M[id].effect);

test("Siving-Mon V11 sleep and frost block exactly two actions, then wear off", () => {
  for (const st of ["sleep", "frost"]) {
    const a = fighter(901, 30, [tackle]), d = fighter(101, 30, [tackle]);
    a.status = st; a.statusTurns = 2;
    const e1 = R.executeMove(a, d, moveObj(tackle), vm.runInContext("TYPE_CHART", ctx), () => 0.5);
    assert.equal(e1[st === "sleep" ? "asleep" : "frozen"], true);
    assert.equal(e1.expiredStatus, null);
    a.acted = false;   // ny runde
    const hpBefore = d.hp;
    const e2 = R.executeMove(a, d, moveObj(tackle), vm.runInContext("TYPE_CHART", ctx), () => 0.5);
    assert.equal(e2.expiredStatus, st, "våkner/tiner etter andre blokkerte handling");
    assert.equal(a.status, null);
    assert.equal(d.hp, hpBefore, "ingen skade mens blokkert");
    a.acted = false;
    const e3 = R.executeMove(a, d, moveObj(tackle), vm.runInContext("TYPE_CHART", ctx), () => 0.5);
    assert.ok(!e3.asleep && !e3.frozen, "handler igjen");
  }
  // Ingen evig lås: rett etter oppvåkning kan samme status ikke legges på igjen før monsteret har handlet
  const a = fighter(901, 30, [tackle]), d = fighter(101, 30, ["v11_nattforelesning"]);
  a.status = "sleep"; a.statusTurns = 1;
  R.executeMove(a, d, moveObj(tackle), vm.runInContext("TYPE_CHART", ctx), () => 0.5);
  assert.equal(a.statusImmune, "sleep");
  R.executeMove(d, a, moveObj("v11_nattforelesning"), vm.runInContext("TYPE_CHART", ctx), () => 0.1);
  assert.equal(a.status, null, "immun rett etter oppvåkning");
  a.acted = false; d.acted = false;
  R.executeMove(a, d, moveObj(tackle), vm.runInContext("TYPE_CHART", ctx), () => 0.5);
  R.executeMove(d, a, moveObj("v11_nattforelesning"), vm.runInContext("TYPE_CHART", ctx), () => 0.1);
  assert.equal(a.status, "sleep", "kan sovne igjen etter å ha handlet");
  {
  }
});

test("Siving-Mon V11 registers Nattforelesning and sleep without touching existing ids", () => {
  assert.equal(ST.sleep.short, "SØV");
  assert.equal(M.v11_nattforelesning.effect.value, "sleep");
  assert.equal(Object.keys(M).length, 263);
  for (const id of [901, 903, 905, 1201]) {
    const l = S[id].learn;
    assert.ok(l.some(([, mv]) => mv === "v11_nattforelesning"));
    const lv = JSON.stringify(l.map(x => x[0])); assert.equal(lv, JSON.stringify(l.map(x => x[0]).sort((a, b) => a - b)));
  }
  // Gamle lagringer: frost uten teller får 2, ugyldig status forsvinner, besvimt monster har ingen status
  assert.equal(V11Status.normalize({ hp: 5, status: "frost" }).statusTurns, 2);
  assert.equal(V11Status.normalize({ hp: 5, status: "sovn" }).status, "sleep");
  assert.equal(V11Status.normalize({ hp: 0, status: "burn" }).status, null);
});
