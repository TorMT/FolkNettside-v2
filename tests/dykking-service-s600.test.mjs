import test from "node:test";
import assert from "node:assert/strict";
import {guideHTML} from "../src/dykking/service.js";
import {S600} from "../src/dykking/service-s600-scener.js";
import {shared,turned} from "./service-andre.mjs";

const {scenes,tab}=shared(S600);
const text=S600.text();

test("the knob and the balance screw turn the way the guide says, and nothing else is given a direction",()=>{
  assert.deepEqual(turned(scenes),["D9 Pustratt -1","D24 Pustratt 1","D24 Pustratt -1"]);
  assert.match(text.D24.gjor,/MOT klokka gir lettere.*MED klokka tyngre/);
});

test("the S600 has its own effort and none of the G260's numbers",()=>{
  assert.match(text.D26.se,/2,5–3,5 mbar/);
  for(const guide of [tab("demonter2"),tab("sammen")])assert.doesNotMatch(guideHTML(guide),/2,5–3,0 mbar|11\.261/,guide.id);
});
