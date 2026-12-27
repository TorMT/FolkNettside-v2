import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {SCENES} from "../src/dykking/service-scener.js";
import {GUIDES,pageHTML,guideHTML,textOf} from "../src/dykking/service.js";

const root=new URL("../",import.meta.url);
const file=name=>new URL(`assets/models/${name}.glb`,root);
function nodes(name){
  const data=readFileSync(file(name)),length=data.readUInt32LE(12);
  return new Set(JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name));
}
const partsOf=model=>new Set(model.split("+").flatMap(name=>[...nodes(name)]));

test("every part a scene names is in its model",()=>{
  for(const [id,scene] of Object.entries(SCENES)){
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
  for(const [id,scene] of Object.entries(SCENES))for(const arrow of scene.arrow||[]){
    const spin=scene.spin.find(item=>item.part===arrow.around&&item.axis.join()===arrow.axis.join()&&(!arrow.show||item.at.join()===arrow.show.join()));
    assert.ok(spin,`${id}: ${arrow.around} has an arrow but does not turn`);
    assert.equal(Math.sign(spin.turns),arrow.dir,`${id}: ${arrow.around} turns against its arrow`);
    const loosens=(scene.in||[]).some(item=>item.part===arrow.around&&item.take);
    const mounts=(scene.in||[]).some(item=>item.part===arrow.around&&!item.take);
    if(!EXCEPTION.has(id)&&loosens)assert.equal(arrow.dir,1,`${id}: ${arrow.around} comes off`);
    if(!EXCEPTION.has(id)&&mounts)assert.equal(arrow.dir,-1,`${id}: ${arrow.around} goes on`);
  }
});

test("the first stage comes apart in the order of AP5824",()=>{
  const first=["Plugger","Kronebolt","Krone","Endekappe","Justeringsskrue","Membran","DIN-kobling"];
  first.forEach((part,i)=>{
    const scene=SCENES[`C${i+1}`];
    assert.ok(scene.in.some(item=>item.part===part&&item.take),`C${i+1} takes off ${part}`);
  });
});

test("every bar and Nm has the manual edition beside it",()=>{
  const edition=/(AP\d{4}|utg\.|utgave|manual|DST|TX40|XTX|EN ?250|EN ?144|BSAC|PADI|CGA)/i;
  const texts=GUIDES.flatMap(guide=>(guide.steps||[]).map(step=>[step.id,Object.values(textOf(step.id)).filter(v=>typeof v==="string").join(" ")]));
  for(const [id,text] of texts)if(/\d\s*(bar|Nm)\b/.test(text))assert.match(text,edition,id);
});

test("the pages render without holes and the models stay small",()=>{
  for(const html of [pageHTML(),...GUIDES.map(guideHTML)])assert.doesNotMatch(html,/undefined|NaN|\[object/);
  const files=new Set(Object.values(SCENES).flatMap(scene=>scene.model.split("+")));
  for(const name of files)assert.ok(statSync(file(name)).size<900_000,name);
});
