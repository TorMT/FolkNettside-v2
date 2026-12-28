import test from "node:test";
import assert from "node:assert/strict";
import {guideHTML} from "../src/dykking/service.js";
import {CYKLON} from "../src/dykking/service-cyklon-scener.js";
import {shared,turned} from "./service-andre.mjs";

const {scenes,tab}=shared(CYKLON);

test("only the valve seat is given a direction: out against the clock, in and back with it",()=>{
  assert.deepEqual(turned(scenes),["D9 Ventilsete 1","D19 Ventilsete -1","D32 Ventilsete -1","D32 Ventilsete 1"]);
});

test("the Cyklon's own numbers and its warning are shown",()=>{
  assert.match(guideHTML(tab("demonter2")),/3551/);
  assert.match(CYKLON.warn.join(" "),/eget 1\. trinn/);
  assert.match(CYKLON.text().D32.gjor,/1 mm|MED klokka/);
  assert.match(CYKLON.text().D31.se,/11,5–12,0 bar/);
});

test("the diaphragm house comes off and goes on as one piece",()=>{
  for(const id of ["D2","D28"]){
    const moves=scenes[id].in.filter(move=>["Membranhus","Membran","Frontdeksel"].includes(move.part));
    assert.equal(moves.length,3,id);
    assert.equal(new Set(moves.map(move=>JSON.stringify([move.take,move.put,move.at]))).size,1,id);
  }
});
