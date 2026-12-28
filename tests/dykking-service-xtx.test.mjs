import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML} from "../src/dykking/service.js";
import {XTX200,XTX40} from "../src/dykking/service-xtx-scener.js";
import {TEXT} from "../src/dykking/service-tekst.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
const nodes=name=>{const data=readFileSync(file(name)),length=data.readUInt32LE(12);return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name)};
const named=step=>[...(step.have==="all"?[]:step.have||[]),...Object.keys(step.place||{}),...Object.keys(step.off||{}),
  ...["in","spin","path"].flatMap(key=>(step[key]||[]).map(item=>item.part)),...(step.tools||[]).flatMap(tool=>tool.parts),
  ...(step.red||[]),...(step.green||[]),...(step.cut||[]),...(step.glow||[]),...(step.layout||[]).flatMap(item=>item.parts)];

for(const pack of [XTX200,XTX40]){
  const guides=guidesFor("dst",pack.id),scenes=pack.scenes(),text=pack.text();
  test(`${pack.name}: every step has a text and a scene, and every part it names is in its models`,()=>{
    for(const id of [...pack.steps.demonter2,...pack.steps.montere,"B3","F3"]){assert.ok(text[id],`text ${id}`);assert.ok(scenes[id],`scene ${id}`)}
    for(const guide of guides)for(const step of guide.steps){
      if(step.art)continue;
      const has=new Set((step.model||guide.model).split("+").flatMap(nodes));
      for(const name of named(step))assert.ok(has.has(name),`${guide.id} ${step.id}: ${name}`);
    }
  });
  test(`${pack.name}: the tabs follow the choice and the arrows the spin`,()=>{
    assert.equal(guides.find(guide=>guide.id==="demonter2").title,`Demontere 2. trinn (${pack.name})`);
    for(const guide of guides)assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object/,guide.id);
    assert.match(guideHTML(guides.find(guide=>guide.id==="demonter2")),/AP0219/);
    for(const [id,scene] of Object.entries(scenes))for(const arrow of scene.arrow||[])if(arrow.around)
      assert.ok(scene.spin.some(item=>item.part===arrow.around),`${id}: ${arrow.around}`);
  });
  test(`${pack.name}: small models, a poster, a dark venturi lever and no name twice`,()=>{
    assert.ok(statSync(file(pack.model)).size<900_000);
    assert.ok(statSync(new URL(`../assets/scenes/${pack.model}.webp`,import.meta.url)).size>2000);
    for(const [id,scene] of Object.entries(scenes)){
      assert.ok(!named(scene).includes("Venturispak")||id==="Virker",`${id}: the orange lever`);
      const all=scene.model.split("+").flatMap(nodes);
      assert.deepEqual(all.filter((name,i)=>all.indexOf(name)!==i),[],id);
    }
  });
}

test("XTX40 / XTX20 has no knob and no spring adjuster; XTX200 / XTX100 keeps them",()=>{
  // The section of the valve is the ATX's, with its ring names.
  for(const [id,scene] of Object.entries(XTX40.scenes()))if(id!=="Virker")for(const gone of ["Justerratt","Fjærjustering","Eksosdeksel","O-ring ratt"])assert.ok(!(scene.have||[]).includes(gone),gone);
  assert.doesNotMatch(Object.values(XTX40.text()).map(step=>step.gjor).join(" "),/fjærjusteringen|\(38\)/);
  assert.match(XTX40.text().D16.gjor,/unbrako, se manualen/);
  assert.equal(XTX200.text().D5.gjor,TEXT.D5.gjor);
  assert.ok(XTX200.scenes().D14.have.includes("Dekselinnlegg"));
});
