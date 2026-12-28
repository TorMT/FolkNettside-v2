// Nothing laid on the mat may reach into it, in any step, turned and placed as the page does it.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {progress,partStateAt,alongPoints} from "../src/dykking/montering.js";
import {S600} from "../src/dykking/service-s600-scener.js";
import {CYKLON} from "../src/dykking/service-cyklon-scener.js";
import {JETSTREAM} from "../src/dykking/service-jetstream-scener.js";

const T=await import("../src/vendor/three/three-full.min.js");
const cache=new Map();
/** The corners of every vertex of each part of a model, by the part's name. */
async function load(name){
  if(!cache.has(name))cache.set(name,(async()=>{
    const bytes=readFileSync(new URL(`../assets/models/${name}.glb`,import.meta.url)),loader=new T.GLTFLoader();
    loader.setMeshoptDecoder(T.MeshoptDecoder);
    const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),""),parts=new Map();
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(mesh=>{
      if(!mesh.isMesh)return;
      let node=mesh;
      while(node&&!(node.userData?.body||node.userData?.name))node=node.parent;
      const key=node?node.userData.body||node.userData.name:mesh.name,position=mesh.geometry.attributes.position;
      const list=parts.get(key)||parts.set(key,[]).get(key);
      for(let i=0;i<position.count;i++)list.push(new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld));
    });
    return parts;
  })());
  return cache.get(name);
}
const list=a=>new T.Vector3(...a);

/** Where a part is at u, as apply() in montering.js has it. */
function pose(step,name,centre,u){
  const state=partStateAt(step,name,u),move=step.in?.find(item=>item.part===name),at=centre.clone(),turned=new T.Quaternion();
  const away=step.place?.[name]?list(step.place[name]).sub(centre):step.off?.[name]?list(step.off[name]):null;
  if(move?.take||move?.put){
    const home=move.start?list(move.start):list([0,0,0]),out=home.clone().add(list(move.take||move.put));
    const stops=move.take?[home,out,away||list([0,0,0])]:[away||list([0,0,0]),out,home],leg=state.p<.5?0:1;
    at.add(stops[leg].lerp(stops[leg+1],state.p*2-leg));
  }else if(away)at.add(away);
  for(const spin of step.spin||[])if(spin.part===name)
    turned.multiply(new T.Quaternion().setFromAxisAngle(list(spin.axis).normalize(),-spin.turns*Math.PI*2*(1-progress(u,spin.at||[.55,1]))));
  const path=step.path?.find(item=>item.part===name);
  if(path)at.add(list(alongPoints(path.points,progress(u,path.at||[0,1]))));
  return {visible:state.visible,at,turned};
}

for(const pack of [S600,CYKLON,JETSTREAM])test(`${pack.name}: no part cuts into the mat in any step`,async()=>{
  const bad=new Map();
  for(const [id,step] of Object.entries(pack.scenes())){
    if(!step.place?.Matte)continue;
    const parts=new Map();
    for(const model of step.model.split("+"))for(const [name,points] of await load(model))parts.set(name,points);
    const box=points=>new T.Box3().setFromPoints(points),mat=box(parts.get("Matte"));
    const top=step.place.Matte[1]+mat.getSize(new T.Vector3()).y/2;
    const tools=new Set((step.tools||[]).flatMap(tool=>tool.parts));
    for(const name of new Set([...step.have,...(step.in||[]).map(item=>item.part)])){
      if(name==="Matte"||tools.has(name)||!parts.has(name))continue;
      const centre=box(parts.get(name)).getCenter(new T.Vector3()),local=parts.get(name).map(p=>p.clone().sub(centre));
      for(let i=0;i<=20;i++){
        const {visible,at,turned}=pose(step,name,centre,i/20);
        if(!visible)continue;
        let low=Infinity;
        for(const point of local)low=Math.min(low,point.clone().applyQuaternion(turned).y+at.y);
        // The mat is soft: a millimetre is resting on it, not cutting into it.
        if(top-low>.0012){const key=`${id} ${name}`;bad.set(key,Math.max(bad.get(key)||0,+((top-low)*1000).toFixed(1)))}
      }
    }
  }
  assert.deepEqual(Object.fromEntries(bad),{});
});
