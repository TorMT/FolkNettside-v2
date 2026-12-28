import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML,textOf} from "../src/dykking/service.js";
import {G260} from "../src/dykking/service-g260-scener.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};
const guides=guidesFor("dst","g260"),scenes=G260.scenes();
const tab=id=>guides.find(guide=>guide.id===id);

test("every step has a scene, and every part it names is in its models",()=>{
  for(const id of [...G260.steps.demonter2,...G260.steps.montere]){assert.ok(G260.text()[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
  for(const guide of guides)for(const step of guide.steps){
    if(step.art)continue;
    const model=step.model||guide.model,has=new Set(model.split("+").flatMap(nodes));
    const named=[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
      ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
      ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.ghost||[]),...(step.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
  }
});

test("what comes off is turned anticlockwise and what goes on clockwise",()=>{
  for(const [id,scene] of Object.entries(scenes))for(const arrow of scene.arrow||[]){
    if(!arrow.around)continue;
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    assert.ok(spin,`${id}: ${arrow.around}`);assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
    // The knob is first turned half a turn in, to free the pin.
    if(["D8","D22"].includes(id))continue;
    const move=(scene.in||[]).find(item=>item.part===arrow.around);
    if(move)assert.equal(arrow.dir,move.take?1:-1,`${id}: ${arrow.around}`);
  }
});

test("the inlet tube is pushed, turned clockwise and back, and only then taken out",()=>{
  const step=scenes.D6,[out,back]=step.arrow.filter(arrow=>arrow.around);
  assert.deepEqual([out.dir,back.dir],[-1,1]);assert.ok(out.show[1]<back.show[0]);
  const points=step.path.find(item=>item.part==="Innløpsrør").points;
  assert.ok(points.some(p=>Math.abs(p[0]-.02)<1e-6&&!p[1]),"about 2 cm before the turn");
  for(const part of ["Innløpsrør","Arm","Justerratt"])assert.ok(step.have.includes(part));
});

test("the second stage tabs, names and sources follow the choice",()=>{
  assert.equal(tab("demonter2").title,"Demontere 2. trinn (G260)");
  for(const guide of guides){
    const words=guide.steps.map(step=>Object.values(step.text||textOf(step.id)).join(" ")).join(" ");
    assert.doesNotMatch(words,/XTX|AP6209/,guide.id);
    assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP6209|AP0219/,guide.id);
  }
  assert.match(guideHTML(tab("demonter2")),/Tabellen over deler som byttes hvert år er tom/);
  assert.deepEqual(tab("sammen").steps.map(step=>step.id).filter(id=>id.startsWith("D")),G260.steps.montere);
  assert.match(guideHTML(tab("sammen")),/2,5–3,0 mbar/);
});

test("the models stay small and the poster is there",()=>{
  for(const name of [G260.model,G260.toolModel])assert.ok(statSync(file(name)).size<900_000,name);
  assert.ok(statSync(new URL(`../assets/scenes/${G260.model}.webp`,import.meta.url)).size>2000);
});
