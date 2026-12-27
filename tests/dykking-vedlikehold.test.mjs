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
