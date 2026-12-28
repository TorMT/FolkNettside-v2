import test from "node:test";
import assert from "node:assert/strict";
import {MODEL,scenes,RED} from "../src/dykking/service-fsr-scener.js";
import {TEXT} from "../src/dykking/service-fsr-tekst.js";
import {checkModel} from "./service-rega.mjs";

test("the FSR guide is whole and its scenes name parts of its models",()=>checkModel("fsr",MODEL.own,scenes(),TEXT,RED));

test("the FSR comes apart in the order of AP5825, the seat last",()=>{
  const made=scenes();
  ["Plugger","Balanseplugg","Endekappe","Membranklemme","Membran","Løftepinne","DIN-kobling","HP-sete"]
    .forEach((part,i)=>assert.ok(made[`C${i+1}`].in.some(item=>item.part===part&&item.take),`C${i+1} takes off ${part}`));
  /* The seat tool goes in from the diaphragm side to take the seat out, and from the plug side to press it in. */
  assert.deepEqual(made.C8.tools.find(tool=>tool.parts.includes("Seteverktøy")).axis,[-1,0,0]);
  assert.deepEqual(made.M1.tools.find(tool=>tool.parts.includes("Seteverktøy")).axis,[1,0,0]);
  assert.match(TEXT.M1.gjor,/setekanten mot verktøyet/);
});
