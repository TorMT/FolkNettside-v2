import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {SCENES} from "../src/dykking/service-scener.js";
import {GUIDES,pageHTML,guideHTML,textOf,guidesFor} from "../src/dykking/service.js";
import {MODELS} from "../src/dykking/service-modeller.js";
import {tekScenes,REPLACED} from "../src/dykking/service-scener-flere.js";

const root=new URL("../",import.meta.url);
const file=name=>new URL(`assets/models/${name}.glb`,root);
function nodes(name){
  const data=readFileSync(file(name)),length=data.readUInt32LE(12);
  return new Set(JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name));
}
const partsOf=model=>new Set(model.split("+").flatMap(name=>[...nodes(name)]));

<<<<<<< HEAD
const OTHER=Object.keys(MODELS).filter(model=>model!=="dst"&&!MODELS[model].own); // models with their own guide have their own test
=======
const OTHER=Object.keys(REPLACED);
>>>>>>> feat/dykking-regB
const ALL=[...Object.entries(SCENES),...OTHER.flatMap(model=>Object.entries(tekScenes(model)).map(([id,scene])=>[`${model} ${id}`,scene]))];

test("every part a scene names is in its model",()=>{
  for(const [id,scene] of ALL){
    const has=partsOf(scene.model);
    const named=[...(scene.have==="all"?[]:scene.have||[]),...Object.keys(scene.place||{}),...Object.keys(scene.off||{}),
      ...(scene.in||[]).map(item=>item.part),...(scene.spin||[]).map(item=>item.part),...(scene.tools||[]).flatMap(tool=>tool.parts),
      ...(scene.red||[]),...(scene.green||[]),...(scene.cut||[]),...(scene.glow||[]),...(scene.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${id}: ${name}`);
  }
});

/* D5 starts by screwing the adjuster one turn in, to free the pin. */
const EXCEPTION=new Set(["D5"]);
test("loosening turns anticlockwise seen from the tool, tightening clockwise",()=>{
  for(const [id,scene] of ALL)for(const arrow of scene.arrow||[]){
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    assert.ok(spin,`${id}: ${arrow.around} has an arrow but does not turn`);
    assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
    const loosens=(scene.in||[]).some(item=>item.part===arrow.around&&item.take);
    const mounts=(scene.in||[]).some(item=>item.part===arrow.around&&!item.take);
    if(!EXCEPTION.has(id.split(" ").at(-1))&&loosens)assert.equal(arrow.dir,1,`${id}: ${arrow.around} comes off`);
    if(!EXCEPTION.has(id.split(" ").at(-1))&&mounts)assert.equal(arrow.dir,-1,`${id}: ${arrow.around} goes on`);
  }
});

test("the first stage comes apart in the order of AP5824",()=>{
  const first=["Plugger","Kronebolt","Krone","Endekappe","Justeringsskrue","Membran","DIN-kobling"];
  first.forEach((part,i)=>{
    const scene=SCENES[`C${i+1}`];
    assert.ok(scene.in.some(item=>item.part===part&&item.take),`C${i+1} takes off ${part}`);
  });
});

test("the TEK3 and the DS4 come apart in the order of AP5317 and go together the other way",()=>{
  const order=["Plugger","Balanseplugg","Endekappe","Membranklemme","Membran","Løftepinne","DIN-kobling"];
  const back={C8:["DIN-kobling"],C9:["Løftepinne","Membran","Membranklemme"],C10:["Ventil","Balanseplugg"],C11:["Plugger"]};
  for(const model of OTHER){
    const scenes=tekScenes(model);
    order.forEach((part,i)=>assert.ok(scenes[`C${i+1}`].in.some(item=>item.part===part&&item.take),`${model} C${i+1} takes off ${part}`));
    for(const [id,parts] of Object.entries(back)){
      const at=parts.map(part=>scenes[id].in.find(item=>item.part===part&&!item.take)?.at[0]);
      assert.ok(at.every((value,i)=>value!==undefined&&(!i||value>at[i-1])),`${model} ${id}: ${parts.join(", ")}`);
    }
    for(const name of REPLACED[model])assert.ok(scenes.Deler.red.includes(name)&&scenes.Deler.place[name],`${model}: ${name} lies on the mat`);
  }
  assert.ok(tekScenes("tek3").C4.in.some(item=>item.part==="Støpt ring"),"the ring comes off");
  assert.ok(!tekScenes("ds4").C4.in.some(item=>item.part==="Støpt ring"));
});

test("another model shows no text or source from the DST manuals",()=>{
  for(const model of OTHER)for(const guide of guidesFor(model)){
    for(const step of guide.steps){
      const words=Object.values(step.text||textOf(step.id)).join(" ");
      assert.doesNotMatch(words,/AP5824|\[DST\]|TX40/,`${model} ${step.id}`);
    }
    assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP5824|TX40/,`${model} ${guide.id}`);
  }
});

test("every bar and Nm has the manual edition beside it",()=>{
  const edition=/(AP\d{4}|utg\.|utgave|manual|DST|TX40|XTX|EN ?250|EN ?144|BSAC|PADI|CGA)/i;
  const texts=Object.keys(MODELS).flatMap(guidesFor).flatMap(guide=>(guide.steps||[]).map(step=>[step.id,Object.values(step.text||textOf(step.id)).filter(v=>typeof v==="string").join(" ")]));
  for(const [id,text] of texts)if(/\d\s*(bar|Nm)\b/.test(text))assert.match(text,edition,id);
});

test("the pages render without holes and the models stay small",()=>{
  for(const html of [pageHTML(),...Object.keys(MODELS).flatMap(guidesFor).map(guideHTML)])assert.doesNotMatch(html,/undefined|NaN|\[object/);
  const files=new Set(ALL.flatMap(([,scene])=>scene.model.split("+")));
  for(const name of files)assert.ok(statSync(file(name)).size<900_000,name);
});
