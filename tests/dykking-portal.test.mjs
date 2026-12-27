import test from "node:test";
import assert from "node:assert/strict";
import {readPortal,noteVisit,noteGear,notePlan,progressOf,resume,PORTAL_KEY} from "../src/dykking/portal-progress.js";
import {dykkingPageHTML} from "../src/dykking/dykking-page.js";
import {NEXT,nextHTML} from "../src/dykking/portal-links.js";
import {DIVE_PARTS} from "../src/dykking/dykking-sections.js";
import {railHTML} from "../src/dykking/dive-part.js";

const memory=(start={})=>{const data={...start};return {data,getItem:key=>data[key]??null,setItem:(key,value)=>{data[key]=String(value)}}};
const blocked={getItem(){throw new Error("blocked")},setItem(){throw new Error("blocked")}};

test("progress reads what the pages already store",()=>{
  const storage=memory({"folknettside.dykking-ovelser":'{"pust":"2026-12-01","trim":"2026-12-02","x":"2026-01-01"}',
    "folknet:dykking:eksamen:v1":'{"p2":{"right":{"a":1,"b":0},"sums":[1,2]},"gass":{"right":{"c":1}}}'});
  noteGear("vest",storage);noteGear("vest",storage);noteGear("nope",storage);notePlan(storage);
  const progress=progressOf(storage);
  assert.equal(progress.ovelser.text,"2 av 8 økter øvd på");
  assert.equal(progress.eksamen.text,"2 spørsmål riktige");
  assert.equal(progress.utstyr.text,"1 av 7 deler åpnet");
  assert.ok(progress.planlegging.done&&!progress.teknikk.done);
});

test("continue where you left off",()=>{
  const storage=memory();
  assert.equal(resume(storage),null);
  noteVisit("utstyr","suit","Tørrdrakt",storage);noteVisit("utstyr","","",storage);
  assert.deepEqual(resume(storage),{href:"#/dykking/utstyr?del=suit",text:"Utstyret: Tørrdrakt"});
  noteVisit("teknikk","","",storage);
  assert.deepEqual(resume(storage),{href:"#/dykking/teknikk",text:"Teknikk"});
});

test("blocked and broken storage never stops a page",()=>{
  for(const storage of [blocked,null,memory({[PORTAL_KEY]:"{",["folknet:dykking:eksamen:v1"]:"[1]","folknettside.dykking-ovelser":"null"})]){
    noteVisit("gass","","",storage);noteGear("vest",storage);notePlan(storage);
    assert.ok(progressOf(storage).utstyr);assert.ok(readPortal(storage));
  }
  assert.doesNotMatch(dykkingPageHTML()+railHTML("utstyr")+railHTML(),/undefined|NaN/);
  assert.doesNotMatch(railHTML(),/aria-current/);
});

test("every page has a next step, in the order to learn in",()=>{
  let part="utstyr";const seen=[];
  while(NEXT[part]){seen.push(part);assert.match(nextHTML(part),/Neste: /);part=NEXT[part].part}
  assert.deepEqual(seen,["utstyr","teknikk","ovelser","planlegg","eksamen","gass"]);
  assert.deepEqual([...DIVE_PARTS].sort(),[...seen].sort());
});
