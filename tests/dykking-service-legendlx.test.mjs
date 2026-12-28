import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML} from "../src/dykking/service.js";
import {LEGENDLX} from "../src/dykking/service-legendlx-scener.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};
const guides=guidesFor("dst","legend2"),scenes=LEGENDLX.scenes(),text=LEGENDLX.text();
const tab=id=>guides.find(guide=>guide.id===id);

test("every step has a text and a scene, and every part it names is in its models",()=>{
  for(const id of [...LEGENDLX.steps.demonter2,...LEGENDLX.steps.montere]){assert.ok(text[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
  for(const guide of guides)for(const step of guide.steps){
    if(step.art)continue;
    const has=new Set((step.model||guide.model).split("+").flatMap(nodes));
    const named=[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
      ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
      ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
  }
});

test("the numbers are the manual's, with both versions of the screw and the opening effort",()=>{
  const words=Object.values(text).map(step=>Object.values(step).join(" ")).join(" ");
  for(const value of ["45 ±2 in-lb","40 ±2 in-lb","135 ±5 psi","2,0–3,5 mbar","2,7–4,2 mbar","LX 2 hele omdreininger","LX Supreme 1 1/4","6–7 omdreininger","129001","100190","52 °C"])assert.ok(words.includes(value),value);
  assert.match(text.D30.gjor,/inn, med klokka/);assert.match(text.D7.gjor,/ÉN omdreining med klokka/);
  for(const [id,step] of Object.entries(text))assert.match(step.kilde,/^\[LEG2\]/,id);
  for(const [id,scene] of Object.entries(scenes))for(const arrow of scene.arrow||[]){
    if(!arrow.around)continue;
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    // The knob is turned on the spot in D5, whose moves are written out by hand.
    if(!spin){assert.equal(id,"D5");continue}
    assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
  }
});

test("the tabs follow the choice, with the Legend kit and nothing from Apeks in the second stage",()=>{
  assert.equal(tab("demonter2").title,"Demontere 2. trinn (Legend LX)");
  for(const guide of guides)assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP6209/,guide.id);
  assert.match(guideHTML(tab("demonter2")),/900012/);
  assert.doesNotMatch(guideHTML(tab("demonter2")),/AP0219|Apeks/);
  assert.deepEqual(tab("sammen").steps.map(step=>step.id).filter(id=>/^D/.test(id)),LEGENDLX.steps.montere);
});

test("the models stay small and the poster is there",()=>{
  for(const name of [LEGENDLX.model,LEGENDLX.toolModel])assert.ok(statSync(file(name)).size<900_000,name);
  assert.ok(statSync(new URL(`../assets/scenes/${LEGENDLX.model}.webp`,import.meta.url)).size>2000);
});

test("no two parts of a step's models share a name",()=>{
  for(const [id,scene] of Object.entries(scenes)){
    const all=scene.model.split("+").flatMap(nodes);
    assert.deepEqual(all.filter((name,i)=>all.indexOf(name)!==i),[],id);
  }
});
