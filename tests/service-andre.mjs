// What the tests of the second-stage packs added after the G260 share.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML,textOf} from "../src/dykking/service.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};

export function shared(pack){
  const guides=guidesFor("dst",pack.id),scenes=pack.scenes(),tab=id=>guides.find(guide=>guide.id===id);

  test("every step has its text and scene, and every part it names is in its models",()=>{
    for(const id of ["B3","F3",...pack.steps.demonter2,...pack.steps.montere]){assert.ok(pack.text()[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
    for(const guide of guides)for(const step of guide.steps){
      if(step.art)continue;
      const has=new Set((step.model||guide.model).split("+").flatMap(nodes));
      const named=[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
        ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
        ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.ghost||[]),...(step.layout||[]).flatMap(item=>item.parts)];
      for(const name of named)assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
      assert.doesNotMatch(JSON.stringify(step,(key,value)=>Number.isNaN(value)?"NaN!":value),/NaN!/,`${guide.id} ${step.id}`);
    }
  });

  test("the steps come in the order of the text and the pages are whole",()=>{
    assert.equal(tab("demonter2").title,pack.title);
    assert.deepEqual(tab("demonter2").steps.map(step=>step.id),pack.steps.demonter2);
    assert.deepEqual(tab("sammen").steps.map(step=>step.id).filter(id=>pack.steps.montere.includes(id)),pack.steps.montere);
    for(const guide of guides){
      const words=guide.steps.map(step=>Object.values(step.text||textOf(step.id)).join(" ")).join(" ");
      assert.doesNotMatch(words,/XTX|AP6209|11\.261\.045/,guide.id);
      assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP6209|AP0219|11\.261\.045/,guide.id);
    }
  });

  test("the models stay small and the poster is there",()=>{
    for(const name of [pack.model,pack.toolModel])assert.ok(statSync(file(name)).size<900_000,name);
    assert.ok(statSync(new URL(`../assets/scenes/${pack.model}.webp`,import.meta.url)).size>2000);
  });
  return {guides,scenes,tab};
}
/** The parts and the ways of the arrows that go round a part, per step. */
export const turned=scenes=>Object.entries(scenes).flatMap(([id,scene])=>(scene.arrow||[]).filter(arrow=>arrow.around).map(arrow=>`${id} ${arrow.around} ${arrow.dir}`));
