import test from "node:test";
import assert from "node:assert/strict";
import {MODEL,scenes,RED} from "../src/dykking/service-mk17-scener.js";
import {TEXT} from "../src/dykking/service-mk17-tekst.js";
import {checkModel} from "./service-rega.mjs";

test("the MK17 guide is whole and its scenes name parts of its models",()=>checkModel("mk17",MODEL.own,scenes(),TEXT,RED));

test("the MK17 comes apart in the manual's order, is seal tested before the diaphragm and closed under pressure",()=>{
  const made=scenes(),ids=MODEL.own.tabs.sammen.ids;
  [[1,"Plugger"],[2,"Støtfanger membranside"],[3,"DIN-kobling"],[4,"Låsering"],[5,"Justeringsskrue"],[6,"Tørrkammer"],[7,"Membran"],[8,"Balansekammer"],[9,"Dyse"]]
    .forEach(([i,part])=>assert.ok(made[`C${i}`].in.some(item=>item.part===part&&item.take),`C${i} takes off ${part}`));
  assert.ok(ids.indexOf("M8")<ids.indexOf("M9"));
  assert.ok(!made.M8.have.includes("Membran"),"no diaphragm in the seal test");
  assert.ok(ids.indexOf("J2")<ids.indexOf("J4"));
  assert.ok(made.J4.tools.some(tool=>tool.parts.includes("Manometer skive")));
  assert.match(TEXT.J3.gjor,/uten trykk/);
  assert.match(TEXT.M9.gjor,/uten fett/);
});
