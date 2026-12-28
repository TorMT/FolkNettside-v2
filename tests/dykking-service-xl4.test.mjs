import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML,textOf} from "../src/dykking/service.js";
import {XL4} from "../src/dykking/service-xl4-scener.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};
const guides=guidesFor("dst","xl4"),scenes=XL4.scenes();
const tab=id=>guides.find(guide=>guide.id===id);

test("every step has a text and a scene, and every part it names is in its models",()=>{
  for(const id of [...XL4.steps.demonter2,...XL4.steps.montere,"B3","F3"]){assert.ok(XL4.text()[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
  for(const guide of guides)for(const step of guide.steps){
    if(step.art)continue;
    const has=new Set((step.model||guide.model).split("+").flatMap(nodes));
    const named=[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
      ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
      ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
  }
});

test("an arrow round a part turns the way the part turns, and a threaded part comes off anticlockwise",()=>{
  for(const [id,scene] of Object.entries(scenes))for(const arrow of scene.arrow||[]){
    if(!arrow.around)continue;
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    assert.ok(spin,`${id}: ${arrow.around}`);assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
    const move=(scene.in||[]).find(item=>item.part===arrow.around);
    if(move)assert.equal(arrow.dir,move.take?1:-1,`${id}: ${arrow.around}`);
  }
});

test("the seat goes the other way: clockwise out of the fitting, anticlockwise back to the bottom",()=>{
  assert.equal(scenes.D10.arrow[0].dir,-1);assert.equal(scenes.D26.arrow[0].dir,1);assert.equal(scenes.D29.arrow[0].dir,-1);
  assert.match(XL4.text().D10.gjor,/MED klokka/);assert.match(XL4.text().D26.gjor,/MOT klokka/);
});

test("the balanced valve: air in front and behind, and the lever draws the shuttle away",()=>{
  const points=name=>scenes.Virker.path.find(item=>item.part===name).points;
  assert.ok(Math.max(...points("Skyttel").map(p=>p[0]))>.001);
  assert.ok(points("Fjær").every((p,i)=>(p[1]<-1)!==(points("Fjær trykket")[i][1]<-1)));
  assert.ok(scenes.Virker.have.includes("Balanseluft"));
  assert.match(XL4.text().Virker.gjor,/skyver andre veien.*armen drar skyttelen bort/);
});

test("the numbers of the XL4 manual, and its yearly parts in red",()=>{
  const all=guides.map(guideHTML).join("");
  for(const value of ["RS135111","3,5–4,0 mbar","9–10 bar","207 bar","172–207 bar","3 Nm","5 Nm","1/16","RG911161","RG911232","RG911227","RA911123","RA911116"])assert.ok(all.includes(value),value);
  assert.deepEqual(scenes.Deler.red,["O-ring slange","O-ring kobling","O-ring sete","O-ring skyttel","O-ring venturi","MP-sete"]);
  assert.doesNotMatch(all,/AP0219|128004|46200912/);
});

test("the second stage tabs, names and sources follow the choice",()=>{
  assert.equal(tab("demonter2").title,"Demontere 2. trinn (XL4 / XL4+)");
  assert.deepEqual(tab("sammen").steps.map(step=>step.id).filter(id=>/^D\d/.test(id)),XL4.steps.montere);
  for(const guide of guides){
    assert.doesNotMatch(guide.steps.map(step=>Object.values(step.text||textOf(step.id)).join(" ")).join(" "),/XTX|AP6209|G260/,guide.id);
    assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP6209|AP0219|11\.261\.045/,guide.id);
  }
});

test("the models stay small and the poster is there",()=>{
  for(const name of [XL4.model,XL4.toolModel])assert.ok(statSync(file(name)).size<900_000,name);
  assert.ok(statSync(new URL(`../assets/scenes/${XL4.model}.webp`,import.meta.url)).size>2000);
});

test("no part is moved twice",()=>{
  for(const [id,scene] of Object.entries(scenes))for(const item of scene.path||[])assert.ok(!scene.off?.[item.part]?.some(Boolean),`${id}: ${item.part}`);
});
