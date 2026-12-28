import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML,textOf} from "../src/dykking/service.js";
import {PRESTIGE} from "../src/dykking/service-prestige-scener.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};
const guides=guidesFor("dst","prestige"),scenes=PRESTIGE.scenes();
const tab=id=>guides.find(guide=>guide.id===id);

test("every step has a text and a scene, and every part it names is in its models",()=>{
  for(const id of [...PRESTIGE.steps.demonter2,...PRESTIGE.steps.montere,"B3","F3"]){assert.ok(PRESTIGE.text()[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
  for(const guide of guides)for(const step of guide.steps){
    if(step.art)continue;
    const has=new Set((step.model||guide.model).split("+").flatMap(nodes));
    const named=[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
      ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
      ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
  }
});

test("what comes off is turned anticlockwise and what goes on clockwise",()=>{
  for(const [id,scene] of Object.entries(scenes))for(const arrow of scene.arrow||[]){
    if(!arrow.around)continue;
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    assert.ok(spin,`${id}: ${arrow.around}`);assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
    const move=(scene.in||[]).find(item=>item.part===arrow.around);
    if(move)assert.equal(arrow.dir,move.take?1:-1,`${id}: ${arrow.around}`);
  }
});

test("the unbalanced valve: the stem is drawn away from the seat, and only one spring shows at a time",()=>{
  const points=name=>scenes.Virker.path.find(item=>item.part===name).points;
  assert.ok(Math.max(...points("Stamme").map(p=>p[0]))>.001,"the lever draws the stem downstream");
  assert.ok(points("Fjær").every((p,i)=>(p[1]<-1)!==(points("Fjær trykket")[i][1]<-1)));
  assert.match(PRESTIGE.text().Virker.gjor,/Fjæra skyver.*Mellomtrykket fra slangen skyver den andre veien.*Armen drar/);
});

test("the numbers of the Prestige manual, and its yearly parts in red",()=>{
  const all=guides.map(guideHTML).join("");
  for(const value of ["46200296","46200297","2,8–3,5 cm","3–3,8 cm","9,8–10,2 bar","8,7–9,4 bar","5 omdreininger UT","4 1/2","4 3/4","7–8","8,2 mm","8 Nm","4–4,5 Nm","1/4"])assert.ok(all.includes(value),value);
  assert.deepEqual(scenes.Deler.red,["Pinnedeksel","Gummipute","Låsemutter","O-ring slange","O-ring kobling","O-ring sete","O-ring ring","O-ring plugg","Strips","Eksosventil"]);
  assert.doesNotMatch(all,/46200912|3,3–3,5 cm/);
});

test("the second stage tabs, names and sources follow the choice",()=>{
  assert.equal(tab("demonter2").title,"Demontere 2. trinn (Prestige)");
  assert.deepEqual(tab("sammen").steps.map(step=>step.id).filter(id=>/^D\d/.test(id)),PRESTIGE.steps.montere);
  for(const guide of guides){
    assert.doesNotMatch(guide.steps.map(step=>Object.values(step.text||textOf(step.id)).join(" ")).join(" "),/XTX|AP6209|G260/,guide.id);
    assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP6209|AP0219|11\.261\.045/,guide.id);
  }
});

test("the models stay small and the poster is there",()=>{
  for(const name of [PRESTIGE.model,PRESTIGE.toolModel])assert.ok(statSync(file(name)).size<900_000,name);
  assert.ok(statSync(new URL(`../assets/scenes/${PRESTIGE.model}.webp`,import.meta.url)).size>2000);
});
