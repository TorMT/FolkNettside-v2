import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {planExplode,placeAt} from "../src/model/explode-plan.js";
import {inputHash,sceneModels} from "../scripts/plan_explode.mjs";
import {box,boxes,tube} from "./explode-plan-shapes.mjs";

const end=(plan,id)=>placeAt(plan,id,1);
const moves=(plan,id)=>plan.legs[id];
/** Which way the last leg goes, as "+x" and so on. */
const way=(plan,id,leg=moves(plan,id).length-1)=>{
  const {offset}=moves(plan,id)[leg],k=offset.map(Math.abs).indexOf(Math.max(...offset.map(Math.abs)));
  return (offset[k]<0?"-":"+")+"xyz"[k];
};
/** Do the bounding boxes of two parts share room at this place on the slider? */
function meet(parts,plan,a,b,value,slack=1e-6){
  const range=id=>{
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],at=placeAt(plan,id,value);
    for(const part of parts.filter(p=>p.id===id))for(let i=0;i<part.positions.length;i++){
      const k=i%3,v=part.positions[i]+at[k];lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);
    }
    return [lo,hi];
  };
  const [al,ah]=range(a),[bl,bh]=range(b);
  return [0,1,2].every(k=>al[k]<bh[k]-slack&&bl[k]<ah[k]-slack);
}
const steps=Array.from({length:101},(_,i)=>i/100);

test("a tube with end caps: the caps and what is inside leave along the tube",()=>{
  const plan=planExplode([tube("tube",18,20,0,100),tube("capA",0,22,-5,0),tube("capB",0,22,100,105),tube("inner",0,10,10,80)]);
  assert.deepEqual(plan.stuck,[]);
  assert.equal(moves(plan,"tube").length,0);
  assert.equal(way(plan,"capA"),"-z");
  assert.equal(way(plan,"capB"),"+z");
  assert.ok(Math.abs(end(plan,"inner")[2])>80,"all the way out of the tube");
  assert.deepEqual(end(plan,"inner").slice(0,2),[0,0]);
  const cap=end(plan,"inner")[2]<0?"capA":"capB";
  assert.ok(moves(plan,cap)[0].from<moves(plan,"inner")[0].from,"the cap starts first");
});

test("a box with a lid: screws from both sides leave their own way, the lid follows",()=>{
  const at=(x,y)=>({centre:[x,y,0]});
  const parts=[...boxes("box",[[[0,0,0],[100,60,5]],[[0,0,5],[5,60,30]],[[95,0,5],[100,60,30]],[[5,0,5],[95,5,30]],[[5,55,5],[95,60,30]]]),
    box("lid",[0,0,30],[100,60,34]),
    ...[["screw1",2.5,2.5],["screw2",97.5,57.5]].flatMap(([id,x,y])=>[tube(id,0,1.5,24,34,at(x,y)),tube(id,0,2.4,34,36,at(x,y))]),
    ...[["screw3",2.5,57.5],["screw4",97.5,2.5]].flatMap(([id,x,y])=>[tube(id,0,1.5,0,10,at(x,y)),tube(id,0,2.4,-2,0,at(x,y))])];
  const plan=planExplode(parts);
  assert.deepEqual(plan.stuck,[]);
  for(const id of ["lid","screw1","screw2"])assert.equal(way(plan,id),"+z",id);
  for(const id of ["screw3","screw4"])assert.equal(way(plan,id),"-z",id);
  assert.ok(end(plan,"screw1")[2]>end(plan,"lid")[2]+10,"a screw goes past the lid it held");
  for(const id of ["screw1","screw2"])assert.equal(meet(parts,plan,id,"lid",1),false);
  assert.equal(plan.stats.directions,2);
});

test("a stack comes apart in order, one way, and nothing ever meets",()=>{
  const parts=[box("p0",[0,0,0],[50,50,5]),box("p1",[5,5,5],[45,45,10]),box("p2",[10,10,10],[40,40,15]),box("p3",[15,15,15],[35,35,20])];
  const plan=planExplode(parts);
  assert.equal(plan.stats.directions,1);
  assert.ok(end(plan,"p3")[2]>end(plan,"p2")[2]&&end(plan,"p2")[2]>end(plan,"p1")[2]&&end(plan,"p1")[2]>0);
  for(const value of steps)for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert.equal(meet(parts,plan,"p"+i,"p"+j,value),false,`p${i} p${j} at ${value}`);
});

test("a slider in a rail leaves sideways",()=>{
  const plan=planExplode([...boxes("rail",[[[0,0,0],[100,30,4]],[[0,0,4],[100,4,16]],[[0,26,4],[100,30,16]],[[0,4,12],[100,11,16]],[[0,19,12],[100,26,16]]]),
    ...boxes("slider",[[[40,4,4],[60,26,12]],[[40,11,12],[60,19,20]]])]);
  assert.match(way(plan,"slider"),/x/);
  assert.equal(moves(plan,"slider").length,1);
});

test("two links through each other leave together",()=>{
  const flat=boxes("a",[[[-10,-6,-1],[10,-4,1]],[[-10,4,-1],[10,6,1]],[[-10,-4,-1],[-8,4,1]],[[8,-4,-1],[10,4,1]]]);
  const upright=boxes("b",[[[2,-1,-6],[22,1,-4]],[[2,-1,4],[22,1,6]],[[2,-1,-4],[4,1,4]],[[20,-1,-4],[22,1,4]]]);
  const plan=planExplode([box("plate",[-30,-30,-12],[40,30,-6]),...flat,...upright]);
  assert.deepEqual(plan.groups.map(group=>[...group].sort()),[["a","b"]]);
  assert.deepEqual(end(plan,"a"),end(plan,"b"));
  assert.ok(end(plan,"a")[2]>0);
});

test("open clips come off a shaft sideways before the shaft leaves its wheel",()=>{
  const plan=planExplode([tube("shaft",0,5,0,5),tube("shaft",0,3.5,5,6),tube("shaft",0,5,6,20),tube("shaft",0,3.5,20,21),tube("shaft",0,5,21,26),tube("shaft",0,9,-4,0),
    tube("wheel",5.05,15,6,20),tube("clip1",3.6,7,5,6,{gap:3.4}),tube("clip2",3.6,7,20,21,{gap:3.4,gapAt:Math.PI})]);
  assert.deepEqual(plan.stuck,[]);
  assert.equal(way(plan,"clip1"),"-x");
  assert.equal(way(plan,"clip2"),"+x");
  assert.equal(way(plan,"shaft"),"-z");
  assert.ok(moves(plan,"shaft")[0].from>=moves(plan,"clip2")[0].to-1e-6,"the shaft waits for the clip");
});

test("a key under a ledge needs two moves: out from under it, then up",()=>{
  const plan=planExplode([...boxes("case",[[[-5,-5,-5],[35,15,0]],[[-5,-5,0],[0,15,14]],[[30,-5,0],[35,15,14]],[[0,-5,0],[30,0,14]],[[0,10,0],[30,15,14]],[[0,0,10],[8,10,14]]]),
    box("key",[0,0,0],[20,10,10])]);
  assert.equal(moves(plan,"key").length,2);
  assert.equal(way(plan,"key",0),"+x");
  assert.ok(moves(plan,"key")[0].offset[0]>=8&&moves(plan,"key")[0].offset[0]<=10.01,"clear of the ledge, short of the wall");
  assert.equal(way(plan,"key",1),"+z");
  assert.ok(moves(plan,"key")[0].to<=moves(plan,"key")[1].from+1e-6);
});

test("an overlap that is there when assembled does not hold a press fit",()=>{
  const plan=planExplode([tube("plate",4.9,20,0,8),tube("pin",0,5,-2,15)]);
  assert.deepEqual(plan.stuck,[]);
  assert.match(way(plan,"pin"),/z/);
});

test("rings on a pipe leave past the end that is open",()=>{
  const parts=[tube("pipe",8,10,0,100),tube("flange",10,20,0,5),tube("ring",10,14,30,40),tube("endring",10,13,100,104)];
  const plan=planExplode(parts);
  assert.deepEqual(plan.stuck,[]);
  for(const id of ["flange","ring","endring"])assert.match(way(plan,id),/z/,id);
});

test("hundreds of small parts are planned quickly",()=>{
  const parts=[box("tray",[0,0,0],[210,210,3])];
  for(let i=0;i<20;i++)for(let j=0;j<20;j++)parts.push(tube(`c${i}-${j}`,0,4,3,9,{centre:[10+i*10,10+j*10,0],n:16}));
  const started=Date.now(),plan=planExplode(parts);
  assert.ok(Date.now()-started<8000);
  assert.equal(plan.stats.moved,400);
  assert.equal(plan.stats.directions,1);
});

test("a plan ends where it began at 0 and is the same both ways",()=>{
  const plan=planExplode([box("a",[0,0,0],[10,10,2]),box("b",[0,0,2],[10,10,4])]);
  assert.deepEqual(placeAt(plan,"b",0),[0,0,0]);
  assert.deepEqual(placeAt(plan,"missing",.5),[0,0,0]);
  assert.ok(placeAt(plan,"b",.5)[2]>0&&placeAt(plan,"b",.5)[2]<placeAt(plan,"b",1)[2]);
});

test("no time budget left still gives a plan, and a stopped one stops",()=>{
  const parts=[box("a",[0,0,0],[10,10,2]),box("b",[0,0,2],[10,10,4])];
  assert.ok(placeAt(planExplode(parts,{budget:0}),"b",1)[2]>0);
  assert.throws(()=>planExplode(parts,{signal:{aborted:true}}));
});

test("every model of a scene or a build has a plan made from the file as it is now",()=>{
  const models=sceneModels();
  assert.ok(models.length>=15);
  for(const item of models){
    let stored;
    try{stored=JSON.parse(readFileSync(new URL("../"+item.plan,import.meta.url),"utf8"))}catch{assert.fail(`${item.plan} is missing: node scripts/plan_explode.mjs`)}
    assert.equal(stored.hash,inputHash(item),`${item.model} has changed: node scripts/plan_explode.mjs`);
  }
});
