import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DRILLS} from "../src/dykking/driller.js";
import {stateAt} from "../src/dykking/driller-core.js";
import {DRILLS_3D,compile3d,createCast,cameraPosition,HOSE} from "../src/dykking/driller3d.js";
import {maskSpace,waterUnder} from "../src/dykking/driller3d-maske.js";
import * as T from "../src/vendor/three/three-full.min.js";

const file=readFileSync(new URL("../assets/models/dykking-dykker-rigg.glb",import.meta.url));
const data=file.buffer.slice(file.byteOffset,file.byteOffset+file.length);
const drills=Object.values(DRILLS_3D);
const casts=Object.fromEntries(await Promise.all(drills.map(async d=>[d.id,await createCast(T,d,{data})])));
const stepsOf=d=>compile3d(d,DRILLS.find(x=>x.id===d.id).variants[0].steps);
/** Every state in play order, and the jump back into the first step. */
function walk(d,visit,samples=40){
  const steps=stepsOf(d);let from=steps[0].end;
  steps.forEach((step,i)=>{for(let k=0;k<=samples;k++)visit(stateAt(step,k/samples,from),i,k/samples);from=step.end});
}
const palm=(cast,h)=>cast.divers[h.diver].at(`Feste handflate ${h.side}`);

test("every 3D drill has the same steps as the drawing",()=>{
  for(const d of drills){
    const drawn=DRILLS.find(x=>x.id===d.id).variants[0].steps,steps=stepsOf(d);
    assert.equal(steps.length,drawn.length,d.id);
    steps.forEach((s,i)=>assert.deepEqual([s.name,s.gjor,s.skjer],[drawn[i].name,drawn[i].gjor,drawn[i].skjer]));
  }
});

test("a hand that holds a second stage is on it within 1 cm, and a mouthpiece in use is in the mouth",()=>{
  for(const d of drills){
    let held=0,mouths=0;
    walk(d,(state,i,u)=>{
      const pose=casts[d.id].apply(state,i*1.7+u*3);
      for(const h of pose.held){
        held++;
        const off=palm(casts[d.id],h).distanceTo(h.target);
        assert.ok(off<.01,`${d.id} step ${i+1} u=${u} diver ${h.diver} ${h.side}: ${(off*100).toFixed(1)} cm from the grip`);
        assert.ok(h.target.distanceTo(h.valve.position)<.08,`${d.id} step ${i+1}: the grip is on the valve`);
      }
      ["a","b"].slice(0,pose.divers.length).forEach((p,n)=>["Main","Back"].forEach((which,k)=>{
        const w=state[p+which];
        for(const [place,diver] of [["mouth",n],["other",1-n]])if(w[place]>.999){
          mouths++;
          const off=pose.valves[n][k].position.distanceTo(pose.divers[diver].at("Feste munn"));
          assert.ok(off<.01,`${d.id} step ${i+1} ${p}${which}: ${(off*100).toFixed(1)} cm from the mouth`);
        }
      }));
    });
    assert.ok(mouths>20,d.id);
    if(d.id==="gassdeling"||d.id==="ventil")assert.ok(held>40,d.id);
  }
});

test("gas sharing: the donor's long hose ends in the receiver's mouth and both breathe",()=>{
  const cast=casts.gassdeling,steps=stepsOf(DRILLS_3D.gassdeling);
  for(const step of steps.slice(3)){
    const pose=cast.apply(step.end,1);
    assert.ok(pose.valves[0][0].position.distanceTo(pose.divers[1].at("Feste munn"))<.01,step.name);
  }
  for(const step of steps.slice(4))assert.deepEqual(cast.apply(step.end,1).breathing,[true,true],step.name);
});

test("nobody holds their breath: a valve in the mouth or bubbles from the lips",()=>{
  for(const d of drills)walk(d,(state,i,u)=>{
    const pose=casts[d.id].apply(state,u);
    pose.breathing.forEach((on,n)=>{if(!on)assert.ok(pose.emit.some(e=>e.id===`lips${n}`&&e.rate>0),`${d.id} ${i}`)});
  },12);
});

const lengthOf=points=>points.reduce((s,p,n)=>n?s+p.distanceTo(points[n-1]):0,0);
test("hoses keep their length, reach their ends, bend softly and stay outside the divers",()=>{
  for(const d of drills)walk(d,(state,i,u)=>{
    casts[d.id].apply(state,u).hoses.forEach((h,n)=>{
      const where=`${d.id} step ${i+1} u=${u.toFixed(2)} hose ${n}`;
      assert.ok(Math.abs(lengthOf(h.points)-h.length)<.055,`${where}: ${lengthOf(h.points).toFixed(2)} of ${h.length}`);
      assert.ok(h.points[0].distanceTo(h.start)<.001&&h.points.at(-1).distanceTo(h.end)<.001,where);
      for(let k=4;k<h.points.length-4;k++){
        // No kinks: from one short piece to the next the hose turns only a little.
        const turn=h.points[k].clone().sub(h.points[k-1]).angleTo(h.points[k+1].clone().sub(h.points[k]));
        const radius=h.points[k].distanceTo(h.points[k-1])/(turn||1e-9);
        assert.ok(radius>(h.length<.8?.008:.027),`${where}: bends with radius ${(radius*100).toFixed(1)} cm at ${k}`);
        for(const [from,to,r] of h.solids){
          const deep=r-new T.Line3(from,to).closestPointToPoint(h.points[k],true,new T.Vector3()).distanceTo(h.points[k]);
          assert.ok(deep<(h.length<.8?.056:.047),`${where}: ${(deep*100).toFixed(1)} cm inside at ${k}`);
        }
      }
    });
  },10);
  assert.ok(HOSE.long>HOSE.main&&HOSE.main>HOSE.short);
});

/** Meshes between the camera and what the step is about, other than that thing and the hand on it. */
function blockers(cast,pose,what,aspect){
  const [kind,n,sub]=what.split(":"),diver=pose.divers[n||0];
  const point=kind==="valve"?new T.Vector3(0,0,.05).applyQuaternion(pose.valves[n][sub].quaternion).add(pose.valves[n][sub].position)
    :kind==="hand"?diver.at(`Feste handflate ${sub==="R"?"H":"V"}`)
    :kind==="mouth"||kind==="face"?diver.at("Feste munn"):diver.at("Feste maske topp").add(new T.Vector3(0,-.035,0).applyQuaternion(diver.quat("Hode")));
  const eye=cameraPosition(T,pose.camera,aspect),direction=point.clone().sub(eye),far=direction.length();
  const ray=new T.Raycaster(eye,direction.normalize(),0,far-(kind==="mask"?.05:.07));
  const own=/^(Hovedventil|Reserve|Maske|Ansikt|Lepper|Oyne|Iris)/,hits=[];
  for(const root of [...pose.divers.map(d=>d.group),...pose.valves.flat()])root.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent)return;
    let name="",hand="";
    for(let o=mesh;o&&o!==root.parent;o=o.parent){const at=String(o.userData?.body||o.userData?.name||o.name).replace(/_/g," ");name||=own.test(at)?at:"";hand||=/^Hand /.test(at)?at:""}
    if(kind==="valve"&&(/^(Hovedventil|Reserve)/.test(name)||hand))return;
    if(kind==="hand"&&hand)return;
    // A face may be turned away a little, but no hand may cover it.
    if(kind==="face"&&!hand)return;
    if(kind!=="hand"&&/^(Hovedventil|Reserve)/.test(name))return;
    if(kind==="mask"&&/^(Maske|Ansikt|Lepper|Oyne|Iris)/.test(name))return;
    if(mesh.isSkinnedMesh){mesh.boundingSphere=null;mesh.boundingBox=null}
    if(ray.intersectObject(mesh,false).length)hits.push(mesh.userData.body||mesh.name);
  });
  pose.hoses.forEach((h,i)=>{
    if(h.points.some(p=>ray.ray.distanceSqToPoint(p)<.012**2&&p.distanceTo(eye)<far-.09))hits.push(`slange ${i}`);
  });
  return hits;
}
test("nothing comes between the camera and what the step is about",()=>{
  for(const d of drills){
    const steps=stepsOf(d),bad=[];
    steps.forEach((step,i)=>{
      const pose=casts[d.id].apply(step.end,1.6);
      pose.divers.forEach(x=>x.group.updateMatrixWorld(true));
      for(const what of d.steps[i].see)for(const aspect of [1.6,1]){
        const hits=blockers(casts[d.id],pose,what,aspect);
        if(hits.length)bad.push(`step ${i+1} ${what} ${aspect}: ${[...new Set(hits)].join(", ")}`);
      }
    });
    assert.deepEqual(bad,[],d.id);
  }
});

test("hands and second stages move without jerks",()=>{
  for(const d of drills){
    const steps=stepsOf(d);let from=steps[0].end,last=null;
    for(const [i,step] of steps.entries()){
      const n=Math.ceil(step.move*step.keys.length*60);
      for(let k=0;k<=n;k++){
        const pose=casts[d.id].apply(stateAt(step,k/n,from),1);
        const now=[...pose.divers.flatMap(x=>["V","H"].map(s=>x.at(`Feste handflate ${s}`))),...pose.valves.flat().map(v=>v.position.clone())];
        if(last)now.forEach((p,j)=>assert.ok(p.distanceTo(last[j])<.05,`${d.id} step ${i+1} frame ${k} point ${j}: ${(p.distanceTo(last[j])*100).toFixed(1)} cm in one frame`));
        last=now;
      }
      from=step.end;
    }
  }
});

test("forearm grip: each hand is at the other diver's forearm",()=>{
  const cast=casts.gassdeling,pose=cast.apply(stepsOf(DRILLS_3D.gassdeling)[5].end,1);
  for(const i of [0,1]){
    const other=pose.divers[1-i],line=new T.Line3(other.at("UnderarmH"),other.at("HandH")),p=pose.divers[i].at("Feste handflate H");
    const off=line.closestPointToPoint(p,true,new T.Vector3()).distanceTo(p);
    assert.ok(off<.085,`diver ${i}: ${(off*100).toFixed(1)} cm`);
  }
});

test("mask: the fingertips press on the upper edge of the frame, the wrist lower and out to the side",()=>{
  const cast=casts.maske,steps=stepsOf(DRILLS_3D.maske);
  for(const i of [1,2,3]){
    const d=cast.apply(steps[i].end,1.6).divers[0];d.group.updateMatrixWorld(true);
    const wrist=d.at("HandV"),tip=d.tip.V.clone().applyQuaternion(d.quat("HandV")).add(wrist);
    let near=Infinity;const v=new T.Vector3();
    for(const mesh of d.meshes.Maske){
      const p=mesh.geometry.attributes.position;
      for(let k=0;k<p.count;k++){mesh.getVertexPosition(k,v).applyMatrix4(mesh.matrixWorld);near=Math.min(near,v.distanceTo(tip))}
    }
    assert.ok(near<.01,`step ${i+1}: ${(near*100).toFixed(1)} cm`);
    const q=d.quat("Hode").invert(),a=wrist.clone().applyQuaternion(q),b=tip.clone().applyQuaternion(q);
    assert.ok(a.y<b.y-.03&&a.x>b.x+.08,`step ${i+1}: wrist lower and out`);
  }
});

test("the water in the mask has a level surface and grows with the level",()=>{
  const parts=maskSpace();
  assert.equal(waterUnder(parts,0).faces.length,0);
  const half=waterUnder(parts,.092);
  assert.ok(half.tops.length>=1);
  for(const f of half.faces)for(const p of f)assert.ok(p[1]<=.092+1e-9);
  for(const f of half.tops)for(const p of f)assert.equal(p[1],.092);
});
