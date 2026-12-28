import test from "node:test";
import assert from "node:assert/strict";
import {guideHTML} from "../src/dykking/service.js";
import {selectorHTML} from "../src/dykking/service-modeller.js";
import {JETSTREAM} from "../src/dykking/service-jetstream-scener.js";
import {shared,turned} from "./service-andre.mjs";

const {scenes,tab}=shared(JETSTREAM);
const text=JETSTREAM.text();

test("the upstream warning and the hose with the safety valve cannot be missed",()=>{
  assert.match(JETSTREAM.warn.join(" "),/oppstrøms.*sikkerhetsventil.*R/);
  for(const id of ["Virker","D21","D23","D29"])assert.match(`${text[id].gjor} ${text[id].merk}`,/sikkerhetsventil/,id);
  assert.match(guideHTML(tab("demonter2")),/sikkerhetsventil/);
});

test("no direction is claimed, since the manual gives none",()=>{
  assert.deepEqual(turned(scenes),[]);
});

test("the Jetstream's own numbers are shown",()=>{
  assert.match(guideHTML(tab("demonter2")),/3424/);
  assert.match(text.D31.se,/35–40 mm/);
  assert.match(text.D30.se,/8,5–9 bar/);
});
