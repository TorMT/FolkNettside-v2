// Checks the FSR, Legend and MK17 guides share.
import assert from "node:assert/strict";
import {readFileSync,statSync} from "node:fs";
import {guidesFor,guideHTML,pageHTML} from "../src/dykking/service.js";
import {MODELS} from "../src/dykking/service-modeller.js";

const file=name=>new URL(`../assets/models/${name}.glb`,import.meta.url);
function nodes(name){
  const data=readFileSync(file(name)),length=data.readUInt32LE(12);
  return JSON.parse(data.subarray(20,20+length).toString("utf8")).nodes.map(node=>node.name);
}
export function checkModel(id,own,scenes,text,red){
  for(const [key,scene] of Object.entries(scenes)){
    const has=new Set(scene.model.split("+").flatMap(nodes));
    const named=[...scene.have||[],...Object.keys(scene.place||{}),...Object.keys(scene.off||{}),...(scene.in||[]).map(i=>i.part),...(scene.spin||[]).map(i=>i.part),
      ...(scene.tools||[]).flatMap(t=>t.parts),...(scene.red||[]),...(scene.green||[]),...(scene.cut||[]),...(scene.glow||[]),...(scene.layout||[]).flatMap(i=>i.parts),...(scene.keys||[]).flatMap(k=>k.home)];
    for(const name of named)assert.ok(has.has(name),`${key}: ${name}`);
    for(const arrow of scene.arrow||[]){
      const loosens=scene.in.some(i=>i.part===arrow.around&&i.take),mounts=scene.in.some(i=>i.part===arrow.around&&!i.take);
      if(loosens)assert.equal(arrow.dir,1,`${key}: ${arrow.around} comes off anticlockwise`);
      if(mounts)assert.equal(arrow.dir,-1,`${key}: ${arrow.around} goes on clockwise`);
    }
    for(const name of scene.model.split("+"))assert.ok(statSync(file(name)).size<900_000,name);
  }
  for(const name of red)assert.ok(scenes.Deler.red.includes(name)&&scenes.Deler.place[name],`${name} lies on the mat`);
  const ids=Object.values(own.tabs).flatMap(tab=>tab.ids);
  assert.deepEqual(ids.filter(key=>!text[key]||!scenes[key]),[],"every step has text and 3D");
  assert.deepEqual(Object.keys(text).filter(key=>!ids.includes(key)),[],"no text is left out");
  for(const [key,value] of Object.entries(text)){
    const words=Object.values(value).join(" ");
    if(/\d\s*(bar|Nm)\b/.test(words))assert.match(words,/AP\d{4}|utg\.|utgave|manual/i,key);
  }
  assert.ok(MODELS[id]);
  for(const guide of guidesFor(id))assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object|AP5824|TX40/,guide.id);
  assert.doesNotMatch(pageHTML(),/undefined|NaN|\[object/);
}
