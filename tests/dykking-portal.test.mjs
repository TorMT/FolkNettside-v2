import test from "node:test";
import assert from "node:assert/strict";
import {readPortal,noteVisit,noteGear,notePlan,progressOf,resume,PORTAL_KEY} from "../src/dykking/portal-progress.js";
import {dykkingPageHTML} from "../src/dykking/dykking-page.js";
import {NEXT,nextHTML,FIGURES,EXPLAINS,explainHTML,drillHTML} from "../src/dykking/portal-links.js";
import {DIVE_PARTS} from "../src/dykking/dykking-sections.js";
import {pieceOf} from "../src/dykking/dykking-page.js";
import {GEAR_SCENES} from "../src/dykking/gear-scenes.js";
import {pageHTML as utstyr,DRAWINGS} from "../src/dykking/utstyr.js";
import {pageHTML as oppsett} from "../src/dykking/oppsett.js";
import {pageHTML as vedlikehold} from "../src/dykking/vedlikehold.js";
import {pageHTML as teknikk} from "../src/dykking/teknikk.js";
import {pageHTML as planlegg} from "../src/dykking/planlegg.js";
import {pageHTML as gass} from "../src/dykking/gass.js";
import {readFileSync} from "node:fs";
import {railHTML} from "../src/dykking/dive-part.js";
import {DRILL_HOME} from "../src/dykking/ovelser.js";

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
  assert.deepEqual(seen,["utstyr","oppsett","vedlikehold","teknikk","ovelser","planlegg","eksamen","forstehjelp","gass","rebreather"]);
  // The service guide is a side page off Vedlikehold: it is not in the row of steps, but leads back into it.
  assert.deepEqual([...DIVE_PARTS].sort(),[...seen,"service","drakt","reservedeler"].sort());
  assert.equal(NEXT.service.part,"teknikk");
});

test("every link between the pages leads to a piece that is there",()=>{
  const pages={utstyr:utstyr(),oppsett:oppsett(),vedlikehold:vedlikehold(),teknikk:teknikk(),planlegg:planlegg(),gass:gass()};
  const there=(part,del)=>part==="ovelser"?Object.hasOwn(DRILL_HOME,del):new RegExp(`id="dy-(${part}|t)-${del}"|data-dg-gear="${del}"`).test(pages[part]);
  for(const list of Object.values(FIGURES))for(const [part,del] of list)assert.ok(there(part,del),`${part} ${del}`);
  const questions=["p2","gass"].flatMap(set=>JSON.parse(readFileSync(new URL(`../data/dykking/eksamen-${set}.json`,import.meta.url))).questions);
  const ids=new Set(questions.map(q=>q.id));
  for(const id of Object.keys(EXPLAINS)){
    assert.ok(ids.has(id),id);
    const [,part,del]=/#\/dykking\/([a-z]+)\?del=([a-z]+)/.exec(explainHTML(id));assert.ok(there(part,del),`${id}: ${part} ${del}`);
  }
  for(const sum of ["calc-snu-4","calc-blanding-9"])assert.match(explainHTML(sum),/href=/);
  for(const scene of GEAR_SCENES)for(const item of scene.parts)if(item.drill)assert.match(drillHTML(item.drill),/href=/,item.drill);
  assert.equal(pieceOf("#/dykking/utstyr?del=vest"),"vest");assert.equal(pieceOf("#/dykking/utstyr?del=\"x"),"");
});

test("every drawing on the equipment page is closed and can be opened from a 3D scene",()=>{
  const html=utstyr();
  assert.equal((html.match(/data-dy-panel="[a-z]+"[^>]*hidden>/g)||[]).length,DRAWINGS.length);
  for(const [id,,scenes] of DRAWINGS){
    assert.match(html,new RegExp(`data-dy-panel="${id}"`));
    for(const scene of scenes)assert.ok(GEAR_SCENES.some(item=>item.id===scene),scene);
  }
  for(const scene of GEAR_SCENES)assert.ok(scene.drill3d||DRAWINGS.some(([,,scenes])=>scenes.includes(scene.id)),scene.id);
});
