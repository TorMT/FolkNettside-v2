import test from "node:test";
import assert from "node:assert/strict";
import {MODEL,scenes,RED} from "../src/dykking/service-legend-scener.js";
import {TEXT} from "../src/dykking/service-legend-tekst.js";
import {checkModel} from "./service-rega.mjs";

test("the Legend guide is whole and its scenes name parts of its models",()=>checkModel("legend",MODEL.own,scenes(),TEXT,RED));

test("the Legend comes apart in the order of the French manual",()=>{
  const made=scenes();
  [[2,"Hette"],[3,"Stempel"],[4,"Justeringsskrue"],[5,"Tørrkammer"],[6,"Membran"],[7,"Plugg"],[9,"Sete"],[10,"DIN-kobling"],[11,"Plugger"]]
    .forEach(([i,part])=>assert.ok(made[`C${i}`].in.some(item=>item.part===part&&item.take),`C${i} takes off ${part}`));
  assert.ok(made.C8.off.Stoppskive&&made.C8.off["O-ring i plugg"],"C8 draws the washer out of the plug");
  /* The dry chamber is tightened before the spring goes in, and the washer is shown cut, apart from its O-ring. */
  assert.ok(MODEL.own.tabs.sammen.ids.indexOf("M7")<MODEL.own.tabs.sammen.ids.indexOf("M8"));
  assert.ok(!made.M7.in.some(item=>item.part==="Hovedfjær"));
  assert.ok(made.M3.cut.includes("Stoppskive")&&made.M3.off.Stoppskive);
  assert.match(TEXT.M3.gjor,/hule siden ut, mot O-ringen/);
});
