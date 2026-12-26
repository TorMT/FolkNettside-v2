import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DRILLS} from "../src/dykking/driller.js";
import {stateAt} from "../src/dykking/driller-core.js";
import {DRILLS_3D,compile3d,createCast,HOSE} from "../src/dykking/driller3d.js";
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
    if(d.id!=="maske")assert.ok(held>40,d.id);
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

test("hoses keep their length and reach their ends",()=>{
  for(const d of drills)walk(d,(state,i,u)=>{
    for(const h of casts[d.id].apply(state,u).hoses){
      const length=h.points.reduce((s,p,n)=>n?s+p.distanceTo(h.points[n-1]):0,0);
      assert.ok(Math.abs(length-h.length)<.03,`${d.id} step ${i+1} u=${u}: hose ${length.toFixed(2)} of ${h.length}`);
      assert.ok(h.points[0].distanceTo(h.start)<.001&&h.points.at(-1).distanceTo(h.end)<.001);
    }
  },12);
  assert.ok(HOSE.long>HOSE.short);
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

test("the water in the mask has a level surface and grows with the level",()=>{
  const parts=maskSpace();
  assert.equal(waterUnder(parts,0).faces.length,0);
  const half=waterUnder(parts,.092);
  assert.ok(half.tops.length>=1);
  for(const f of half.faces)for(const p of f)assert.ok(p[1]<=.092+1e-9);
  for(const f of half.tops)for(const p of f)assert.equal(p[1],.092);
});
