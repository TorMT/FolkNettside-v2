import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {pageHTML,guideHTML,GUIDES,guideOf} from "../src/dykking/oppsett.js";
import {resolveSteps,partStateAt} from "../src/dykking/montering.js";
import {SETUPS,stepsFor} from "../src/dykking/oppsett-slanger.js";
import {BRUK_IDS} from "../src/dykking/oppsett-bruk.js";
import {hasScene} from "../src/dykking/bruk3d.js";

const partsOf=model=>{
  const data=readFileSync(new URL(`../assets/models/${model}.glb`,import.meta.url)),json=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
  return new Set(json.nodes.filter(node=>node.mesh!==undefined).map(node=>node.extras?.body||node.name));
};
const named=step=>[
  ...(Array.isArray(step.have)?step.have:[]),...(step.glow||[]),...Object.keys(step.off||{}),...(step.cam?.fit||[]),
  ...["in","grow","out","spin","flow"].flatMap(key=>(step[key]||[]).flatMap(item=>[item.part,item.carry])),
  ...(step.layout||[]).flatMap(item=>item.parts),...[step.arrow].flat().map(arrow=>arrow?.around),
  ...(step.tag||[]).filter(tag=>!tag.pos&&!step.props?.some(prop=>prop.name===tag.part)).map(tag=>tag.part)].filter(Boolean);

test("every part a step names is in the model it is shown on",()=>{
  const guides=[...GUIDES,...SETUPS.map(setup=>({id:`slanger ${setup.id}`,model:setup.model,steps:resolveSteps(stepsFor(setup))}))];
  // The hose guide fades every hose there is, so a faded name only has to be in some model.
  const any=new Set(["dykking-enkel","dykking-dobbel","dykking-sidemount"].flatMap(model=>[...partsOf(model)]));
  for(const guide of guides)for(const step of guide.steps){
    if(step.art||step.bruk!==undefined)continue;
    const parts=partsOf(step.model||guide.model);
    for(const name of step.ghost||[])assert.ok(any.has(name),`${guide.id} / ${step.id}: ${name}`);
    for(const name of named(step))assert.ok(parts.has(name),`${guide.id} / ${step.id}: ${name}`);
  }
});

test("the parts list of an assembly guide holds everything that is mounted",()=>{
  for(const id of ["enkel","dobbel","sidemount"]){
    const guide=guideOf(id),listed=new Set(guide.steps[0].layout.flatMap(item=>item.parts));
    for(const step of guide.steps)for(const item of [...step.in||[],...step.grow||[]])assert.ok(listed.has(item.part),`${id} / ${step.id}: ${item.part}`);
  }
});

test("a step knows what is in place without the steps before it",()=>{
  const steps=resolveSteps([{have:[],in:[{part:"a"}]},{grow:[{part:"b"}]},{aside:true,have:[],in:[{part:"x"}]},{have:["prev","c"],out:[{part:"a"}]},{}]);
  assert.deepEqual(steps[1].have,["a"]);
  assert.deepEqual(steps[3].have,["a","b","c"]);
  assert.deepEqual(steps[4].have,["b","c"]);
});

test("parts glide in, hoses grow and what is taken off goes away",()=>{
  const step={have:["a"],in:[{part:"b",at:[0,.5]}],grow:[{part:"c",at:[.5,1]}],out:[{part:"d",at:[0,1]}]};
  assert.equal(partStateAt(step,"b",0).p,0);assert.equal(partStateAt(step,"b",.5).p,1);
  assert.equal(partStateAt(step,"c",.4).visible,false);assert.equal(partStateAt(step,"c",1).drawn,1);
  assert.equal(partStateAt(step,"d",1).visible,false);assert.equal(partStateAt(step,"e",1).visible,false);
});

test("the guides are written out, and the dry suit check never gives a verdict of its own",()=>{
  assert.deepEqual(GUIDES.map(guide=>guide.id),["enkel","dobbel","sidemount","slanger","plassering","drakt","virker"]);
  const html=pageHTML()+GUIDES.map(guideHTML).join("");
  assert.doesNotMatch(html,/undefined|NaN|\[object/);
  for(const id of BRUK_IDS){assert.ok(hasScene(id),id);assert.ok(guideOf("drakt").steps.some(step=>step.bruk===id),id)}
  assert.match(guideHTML(guideOf("drakt")),/data-done hidden>Prøv drakten i grunt vann/);
});

test("wheels turn the right way: anticlockwise opens, seen from the hand on the wheel",()=>{
  // A turn about an axis is anticlockwise seen from the end the axis points to. The right wheel faces -X.
  const facing={"Kranratt":-1,"Kran H":-1,"Kran V":1,"Isolasjonskran":1};
  const check=(id,titles,sign)=>{const steps=guideOf(id).steps.filter(item=>titles.test(item.title||item.name||item.navn||""));assert.ok(steps.length,`${id} ${titles}`);for(const step of steps)
    for(const arrow of [step.arrow].flat().filter(item=>item?.around in facing))assert.equal(Math.sign(arrow.dir),sign*facing[arrow.around],`${id} / ${step.id} / ${arrow.around}`)};
  check("enkel",/^(Blås ut kranen|Åpne luften)/,1);check("dobbel",/^Åpne alle tre/,1);check("dobbel",/stenger$/,-1);
  // The part itself turns the way its arrow points.
  let seen=0;
  for(const id of ["enkel","dobbel","sidemount"])for(const step of guideOf(id).steps)for(const spin of step.spin||[])
    for(const arrow of [step.arrow].flat().filter(item=>item?.around===spin.part)){seen++;assert.equal(Math.sign(spin.turns),Math.sign(arrow.dir),`${id} / ${step.id}`)}
  assert.ok(seen>=3);
});

test("the guides are tabs of the shared first screen, and only the chosen one is written out",()=>{
  const html=pageHTML("dobbel");
  assert.equal((html.match(/role="tab" /g)||[]).length,GUIDES.length);
  assert.match(html,/aria-selected="true" tabindex="0" data-dy-tab="dobbel"/);
  assert.equal((html.match(/class="dy-oppsett-intro"/g)||[]).length,1);
  // The four short lines under the heading are one paragraph.
  assert.equal((html.match(/class="dy-oppsett-notes"/g)||[]).length,1);
  for(const text of ["gjøres av et verksted","olje eller fett","Åpne kraner sakte","følger du den"])assert.match(html,new RegExp(text));
  assert.equal((html.match(/<canvas/g)||[]).length,1);
});
