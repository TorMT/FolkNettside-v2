import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {GUIDES,pageHTML,guideHTML} from "../src/dykking/drakt.js";
import {SOURCES} from "../src/dykking/drakt-kilder.js";

const root=new URL("../",import.meta.url);
const file=name=>new URL(`assets/models/${name}.glb`,root);
const seen=new Map();
function nodes(name){
  if(!seen.has(name)){
    const data=readFileSync(file(name)),length=data.readUInt32LE(12),json=JSON.parse(data.subarray(20,20+length).toString("utf8"));
    seen.set(name,new Map(json.nodes.map(node=>[node.name,json.meshes[node.mesh]?.primitives[0].targets?.length||0])));
  }
  return seen.get(name);
}
const steps=()=>GUIDES.flatMap(guide=>guide.steps.map(step=>({guide,step,parts:nodes(step.model||guide.model)})));

test("every part a step names is in its model, and only parts with shapes change shape",()=>{
  for(const {step,parts} of steps()){
    const moved=["in","out","spin","path","morph","wipe"].flatMap(key=>(step[key]||[]).map(item=>item.part));
    for(const name of [...step.have||[],...moved,...step.glow||[],...step.cut||[],...step.ghost||[],...(step.tag||[]).map(tag=>tag.part)])assert.ok(parts.has(name),`${step.id}: ${name}`);
    for(const name of moved)assert.ok((step.have||[]).includes(name),`${step.id}: ${name} moves but is not there`);
    for(const item of step.morph||[])assert.ok(parts.get(item.part)>0,`${step.id}: ${item.part} has one shape`);
  }
});

test("every step says what to do, has a parts key and names sources that are listed",()=>{
  const ids=new Set();
  for(const {step} of steps()){
    assert.ok(!ids.has(step.id),step.id);ids.add(step.id);
    assert.ok(step.name&&step.gjor&&step.hvorfor,step.id);
    assert.match(step.parts||"",/^[a-z][a-z0-9-]*$/,step.id);
    for(const code of (step.kilde||"").split(" ").filter(Boolean))assert.ok(SOURCES[code],`${step.id}: ${code}`);
  }
});

test("the page renders without holes, and the models and pictures are there and small",()=>{
  for(const html of [pageHTML(),...GUIDES.map(guideHTML)])assert.doesNotMatch(html,/undefined|NaN|\[object|!/);
  assert.match(pageHTML(),/brannfarlige/);
  for(const {guide,step} of steps()){
    assert.ok(statSync(file(step.model||guide.model)).size<1_500_000,step.id);
    assert.ok(statSync(new URL(`assets/scenes/${guide.poster}.webp`,root)).size,guide.id);
  }
});

test("the repair log shows what was typed as text, and says when it is empty",async()=>{
  const {rows}=await import("../src/dykking/drakt-logg.js");
  assert.match(rows([]),/Ingen reparasjoner/);
  const html=rows([{sted:"<img src=x>",gjort:"Lapp"}]);
  assert.doesNotMatch(html,/<img/);
  assert.match(html,/data-remove="0"/);
});
