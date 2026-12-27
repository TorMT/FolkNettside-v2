import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {pageHTML,guideHTML,GUIDES} from "../src/dykking/vedlikehold.js";

const partsOf=model=>{
  const data=readFileSync(new URL(`../assets/models/${model}.glb`,import.meta.url)),json=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
  return new Set(json.nodes.filter(node=>node.mesh!==undefined).map(node=>node.extras?.body||node.name));
};
const named=step=>[
  ...(Array.isArray(step.have)?step.have:[]),...(step.glow||[]),...(step.ghost||[]),...Object.keys(step.off||{}),...(step.cam?.fit||[]),
  ...["in","grow","out","spin","flow"].flatMap(key=>(step[key]||[]).flatMap(item=>[item.part,item.carry])),
  ...[step.arrow].flat().map(arrow=>arrow?.around),...(step.tag||[]).filter(tag=>!tag.pos).map(tag=>tag.part)].filter(Boolean);

test("every part a step names is in the model it is shown on",()=>{
  for(const guide of GUIDES)for(const step of guide.steps){
    if(step.art)continue;
    const parts=partsOf(step.model||guide.model);
    for(const name of named(step))assert.ok(parts.has(name),`${guide.id} / ${step.id}: ${name}`);
  }
});

test("each model is small and has a picture for browsers without 3D",()=>{
  for(const guide of GUIDES)for(const step of guide.steps){
    if(step.art)continue;
    const model=step.model||guide.model;
    assert.ok(statSync(new URL(`../assets/models/${model}.glb`,import.meta.url)).size<900*1024,model);
    assert.ok(statSync(new URL(`../assets/scenes/${model}.webp`,import.meta.url)).size>2000,model);
  }
});

test("steps and boxes have their own names, and the text is whole",()=>{
  const html=pageHTML()+GUIDES.map(guideHTML).join("");
  assert.doesNotMatch(html,/undefined|NaN|\[object|!(?!DOCTYPE)/);
  for(const guide of GUIDES){
    const boxes=[...guideHTML(guide).matchAll(/data-check="([^"]+)"/g)].map(found=>found[1]);
    assert.equal(new Set(boxes).size,boxes.length,guide.id);
  }
});

test("every part of the two stages has a text and sits in its model, and the kit parts are replaced",async()=>{
  const {STAGES,CATEGORIES,WARNING}=await import("../src/dykking/vedlikehold-service.js");
  for(const stage of STAGES){
    const inModel=[...partsOf(stage.model)].filter(name=>!name.startsWith("Flate ")),described=new Set(stage.parts.map(item=>item.part));
    assert.deepEqual([...described].sort(),[...inModel].sort(),stage.id);
    for(const item of stage.parts){
      assert.ok(CATEGORIES[item.cat],item.part);
      if(!item.seat)for(const text of [item.gjor,item.hvorfor,item.merker])assert.ok(text.length>10,`${stage.id} / ${item.part}`);
    }
    assert.ok(statSync(new URL(`../assets/models/${stage.model}.glb`,import.meta.url)).size<900*1024);
    assert.ok(statSync(new URL(`../assets/scenes/${stage.model}.webp`,import.meta.url)).size>2000);
  }
  const cat=(id,part)=>STAGES.find(stage=>stage.id===id).parts.find(item=>item.part===part).cat;
  for(const part of ["Høytrykkssete","Membran","Filter","Miljømembran","O-ring DIN"])assert.equal(cat("forstetrinn",part),"byttes",part);
  for(const part of ["Hus","Krone","Hovedfjær","DIN-ratt"])assert.equal(cat("forstetrinn",part),"beholdes",part);
  assert.equal(cat("andretrinn","Lavtrykkssete"),"byttes");
  assert.match(guideHTML(GUIDES.find(guide=>guide.id==="service")),new RegExp(WARNING.slice(0,40).replace(".","\\.")));
});
