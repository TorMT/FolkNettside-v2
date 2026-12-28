import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML} from "../src/dykking/service.js";
import {ATX} from "../src/dykking/service-atx-scener.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};
const guides=guidesFor("dst","atx"),scenes=ATX.scenes(),text=ATX.text();
const tab=id=>guides.find(guide=>guide.id===id);

test("every step has a text and a scene, and every part it names is in its models",()=>{
  for(const id of [...ATX.steps.demonter2,...ATX.steps.montere]){assert.ok(text[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
  for(const guide of guides)for(const step of guide.steps){
    if(step.art)continue;
    const has=new Set((step.model||guide.model).split("+").flatMap(nodes));
    const named=[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
      ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
      ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
  }
});

test("the crown goes in clockwise and the settings are the manual's",()=>{
  const words=Object.values(text).map(step=>Object.values(step).join(" ")).join(" ");
  for(const value of ["45 ±2 in-lb","40 ±2 in-lb","135 ±5 psi","ca. 4 mm","ca. 6 mm","6–7 omdreininger","Høyst 2 mm","AT31","AT45","100190","109436"])assert.ok(words.includes(value),value);
  assert.match(text.D27.gjor,/inn, med klokka/);assert.match(text.D13.gjor,/mot klokka/);
  for(const [id,step] of Object.entries(text))assert.match(step.kilde,/^\[ATX\]/,id);
  for(const [id,scene] of Object.entries(scenes))for(const arrow of scene.arrow||[]){
    if(!arrow.around)continue;
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    // The knob is turned on the spot in D6, whose moves are written out by hand.
    if(!spin){assert.equal(id,"D6");continue}
    assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
  }
});

test("the tabs follow the choice, with the Apeks kit and without XTX numbers",()=>{
  assert.equal(tab("demonter2").title,"Demontere 2. trinn (ATX200 / ATX50)");
  for(const guide of guides)assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP6209/,guide.id);
  assert.match(guideHTML(tab("demonter2")),/AP0219\/AA/);
  assert.match(guideHTML(tab("sammen")),/2,0–3,5 mbar/);
  assert.deepEqual(tab("sammen").steps.map(step=>step.id).filter(id=>/^D/.test(id)),ATX.steps.montere);
});

test("the models stay small and the poster is there",()=>{
  for(const name of [ATX.model,ATX.toolModel])assert.ok(statSync(file(name)).size<900_000,name);
  assert.ok(statSync(new URL(`../assets/scenes/${ATX.model}.webp`,import.meta.url)).size>2000);
});

test("no two parts of a step's models share a name",()=>{
  for(const [id,scene] of Object.entries(scenes)){
    const all=scene.model.split("+").flatMap(nodes);
    assert.deepEqual(all.filter((name,i)=>all.indexOf(name)!==i),[],id);
  }
});
