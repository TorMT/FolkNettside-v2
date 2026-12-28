import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync,existsSync} from "node:fs";
import {guidesFor,guideHTML,textOf,pageHTML} from "../src/dykking/service.js";
import {MK25_SCENES as S,MK25_REPLACED,MAT,TRAVEL} from "../src/dykking/service-mk25-scener.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const json=name=>{const data=readFileSync(file(name));return JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString("utf8"))};
const partsOf=model=>new Set(model.split("+").flatMap(name=>json(name).nodes.map(node=>node.name)));
const guides=guidesFor("mk25"),steps=guides.flatMap(guide=>guide.steps);
const words=step=>Object.values(step.text||textOf(step.id)).filter(v=>typeof v==="string").join(" ");
const stepOf=id=>steps.find(step=>step.id===id);

test("the model stays small and every part a scene names is in its model",()=>{
  assert.ok(statSync(file("dykking-service-mk25")).size<900_000);
  for(const [id,scene] of Object.entries(S)){
    const has=partsOf(scene.model);
    const named=[...scene.have||[],...Object.keys(scene.place||{}),...Object.keys(scene.off||{}),...["in","spin","path","morph"].flatMap(key=>(scene[key]||[]).map(item=>item.part)),
      ...(scene.tools||[]).flatMap(tool=>tool.parts),...scene.red||[],...scene.green||[],...scene.cut||[],...(scene.layout||[]).flatMap(item=>item.parts)];
    for(const name of named)assert.ok(has.has(name),`${id}: ${name}`);
  }
});

test("no step of the MK25 first stage shows the diaphragm model, its parts or its numbers",()=>{
  for(const step of steps){
    if(step.model)assert.doesNotMatch(step.model,/forstetrinn|tek3|ds4/,step.id);
    if(step.id!=="V4")assert.doesNotMatch(words(step),/AP5\d{3}|TX40|\bDST\b|membrantrinn(?!, der)|løftepinne|kronebolt/i,step.id);
  }
  for(const guide of guides){
    const html=guideHTML(guide);
    assert.doesNotMatch(html,/undefined|NaN|\[object|AP5824|AP5317|TX40|AP0241|49 °C/,guide.id);
  }
  assert.doesNotMatch(pageHTML(),/undefined|NaN/);
});

test("the page says which edition, and what the guide does not have",()=>{
  const sammen=guideHTML(guides.find(guide=>guide.id==="sammen"));
  assert.match(sammen,/ingen feiltabell/);assert.match(sammen,/del=vask/);assert.match(sammen,/2003/);
  assert.match(guideHTML(guides.find(guide=>guide.id==="vask")),/ingen vaskeoppskrift/);
  for(const step of steps)if(/\d\s*(bar|Nm)\b/.test(words(step))&&!/^(D|B3)/.test(step.id))assert.match(words(step),/2003|manual|veiledning|EN ?144/i,step.id);
});

test("the adjusting screw goes the other way: clockwise out, anticlockwise in",()=>{
  for(const [id,dir] of [["C6",-1],["M10",1]]){
    const arrow=S[id].arrow.find(item=>item.around==="Justeringsskrue");
    assert.equal(arrow.dir,dir,id);
    assert.equal(Math.sign(S[id].spin.find(item=>item.part==="Justeringsskrue").turns),dir,id);
  }
  assert.match(words(stepOf("C6")),/MED klokka/);assert.match(words(stepOf("M10")),/MOT klokka/);
  assert.equal(S.M15.arrow.length,0,"the guide does not say which way raises the pressure");
  /* every other thread is an ordinary right hand one */
  for(const [id,scene] of Object.entries(S))for(const arrow of scene.arrow||[])if(arrow.around&&arrow.around!=="Justeringsskrue")
    assert.equal(arrow.dir,/^C/.test(id)?1:-1,`${id}: ${arrow.around}`);
});

test("the piston closes, stays clear of the tool and its edge is red",()=>{
  for(const id of ["V2","V3"]){
    assert.equal(S[id].path.find(item=>item.part==="Stempel").points.at(-1)[0],TRAVEL);
    assert.equal(S[id].morph[0].part,"Hovedfjær");
  }
  for(const id of ["V1","V2","V3","C8","M5","M6"])assert.ok(S[id].red.includes("Knivegg"),id);
  assert.ok(S.M6.have.includes("Styreverktøy"),"the tool is held in the body while the piston goes in");
  for(const id of ["M7","M8"])assert.ok(S[id].have.includes("Styreverktøy"),id);
  for(const name of MK25_REPLACED)assert.ok(S.Deler.red.includes(name)&&MAT[name],name);
});

test("the order along the axis is that of the figures",()=>{
  const nodes=json("dykking-service-mk25"),mid=name=>{
    const node=nodes.nodes.find(item=>item.name===name),position=nodes.accessors[nodes.meshes[node.mesh].primitives[0].attributes.POSITION];
    const scale=node.scale?.[0]??1,shift=node.translation?.[0]??0,unit=position.normalized?1/32767:1;
    return shift+scale*unit*(position.min[0]+position.max[0])/2;
  };
  const rising=names=>names.forEach((name,i)=>i&&assert.ok(mid(names[i-1])<mid(name),`${names[i-1]} before ${name}`));
  rising(["O-ring stempel","O-ring fôring","Stammefôring","Hylse"]);
  rising(["Skive","O-ring stamme","Skive med kant","Setefjær","O-ring HP-sete","Avstandsskive","Justeringsskrue"]);
  rising(["Setefjær","Høytrykkssete","Avstandsskive"]);
});
