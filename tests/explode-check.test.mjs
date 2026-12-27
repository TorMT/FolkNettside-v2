import test from "node:test";
import assert from "node:assert/strict";
import {checkExplode,pairDepth} from "../src/model/explode-check.js";

/** A closed box with outward faces, as triangle soup with an index. */
function box(id,[x0,y0,z0],[x1,y1,z1],flip=false){
  const p=[x0,y0,z0,x1,y0,z0,x1,y1,z0,x0,y1,z0,x0,y0,z1,x1,y0,z1,x1,y1,z1,x0,y1,z1];
  const q=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,4,7,3]];
  const index=q.flatMap(([a,b,c,d])=>flip?[a,c,b,a,d,c]:[a,b,c,a,c,d]);
  return {id,name:id,positions:Float32Array.from(p),index:Uint32Array.from(index)};
}
/** A ring of n faces from radius "inner" to "outer" (inner 0: a solid round bar), along z. */
function tube(id,inner,outer,z0,z1,n=32,turn=0){
  const p=[],index=[];
  const radii=[outer,inner];
  for(const r of radii)for(const z of [z0,z1])for(let i=0;i<n;i++){const a=turn+i/n*2*Math.PI;p.push(r*Math.cos(a),r*Math.sin(a),z)}
  const at=(ring,end,i)=>ring*2*n+end*n+i%n;
  const quad=(a,b,c,d)=>index.push(a,b,c,a,c,d);
  for(let i=0;i<n;i++){
    quad(at(0,0,i),at(0,0,i+1),at(0,1,i+1),at(0,1,i));
    quad(at(1,0,i+1),at(1,0,i),at(1,1,i),at(1,1,i+1));
    quad(at(0,1,i),at(0,1,i+1),at(1,1,i+1),at(1,1,i));
    quad(at(0,0,i+1),at(0,0,i),at(1,0,i),at(1,0,i+1));
  }
  return {id,name:id,positions:Float32Array.from(p),index:Uint32Array.from(index)};
}
const leg=(offset,from=0,to=1)=>({offset,from,to});
const plan=legs=>({version:1,legs});
const hit=(result,a,b)=>result.collisions.find(c=>[c.a,c.b].sort().join()===[a,b].sort().join());
const close=(value,wanted,slack)=>assert.ok(Math.abs(value-wanted)<=slack,value+" is not within "+slack+" of "+wanted);

test("penetration depth of a known overlap",()=>{
  const a=box("a",[0,0,0],[10,10,10]);
  for(const d of [.2,1,3.5]){
    close(pairDepth(a,box("b",[10-d,0,0],[20-d,10,10])),d,.05);
    close(pairDepth(a,box("b",[10,0,0],[20,10,10]),[-d,0,0]),d,.05);
    // The other order gives the same.
    close(pairDepth(box("b",[10-d,0,0],[20-d,10,10]),a),d,.05);
  }
});

test("touching faces, edges and corners are not in each other",()=>{
  const a=box("a",[0,0,0],[10,10,10]);
  for(const at of [[10,0,0],[10,10,0],[10,10,10],[10,3,4]])
    assert.ok(pairDepth(a,box("b",at,at.map(v=>v+10)))<1e-4,String(at));
});

test("a part slid along the face it lies on does not collide",()=>{
  const result=checkExplode([box("a",[0,0,0],[10,10,2]),box("b",[0,0,2],[4,4,4])],plan({b:[leg([30,0,0])]}));
  assert.equal(result.collisions.length,0);
  assert.equal(result.apartAtEnd.overlaps.length,0);
});

test("a part driven into its neighbour is caught with the depth it reaches",()=>{
  const parts=[box("a",[0,0,0],[10,10,10]),box("b",[12,0,0],[22,10,10])];
  const result=checkExplode(parts,plan({b:[leg([-5,0,0],0,.5),leg([5,0,0],.5,1)]}));
  assert.equal(result.collisions.length,1);
  close(result.worst,3,.1);
  close(hit(result,"a","b").value,.5,.1);
});

test("overlap that is there from the start does not count until it grows",()=>{
  // A pin modelled 0.4 fatter than its hole: a press fit.
  const parts=[tube("plate",2,10,0,4),tube("pin",0,2.4,0,8)];
  const out=checkExplode(parts,plan({pin:[leg([0,0,20])]}));
  assert.equal(out.collisions.length,0,JSON.stringify(out.collisions));
  assert.equal(out.apartAtEnd.overlaps.length,0);
  // Pushed sideways it goes deeper than it was.
  const sideways=checkExplode(parts,plan({pin:[leg([1.5,0,0])]}));
  close(sideways.worst,1.5,.2);
  close(hit(sideways,"plate","pin").assembled,.4,.05);
});

test("a pin leaves a hole of its own size, however the two are cut into triangles",()=>{
  const parts=[tube("plate",2,10,0,4,48),tube("pin",0,2,0,8,31,.05)];
  const out=checkExplode(parts,plan({pin:[leg([0,0,20])]}),{tolerance:.05});
  assert.equal(out.collisions.length,0,JSON.stringify(out.collisions));
});

test("parts that pass close beside each other do not collide",()=>{
  const parts=[box("a",[0,0,0],[10,10,10]),box("b",[-20,10.1,0],[-10,20,10])];
  const result=checkExplode(parts,plan({b:[leg([60,0,0])]}));
  assert.equal(result.collisions.length,0);
});

test("a pass far shorter than the sampling of the slider is still seen",()=>{
  // A thin plate goes through another thin plate between 0.50003 and 0.50006 of the slider.
  const parts=[box("wall",[0,0,0],[.5,20,20]),box("card",[-100,5,5],[-99.5,15,15])];
  const result=checkExplode(parts,plan({card:[leg([200,0,0],.50003,.50006)]}),{grid:100});
  assert.equal(result.collisions.length,1);
  close(result.worst,.25,.1);
  close(result.collisions[0].value,.500045,.001);
  // Out and back again between two places of the grid.
  const back=checkExplode(parts,plan({card:[leg([200,0,0],.50002,.50004),leg([-200,0,0],.50005,.50007)]}),{grid:100});
  assert.equal(back.collisions.length,1);
});

test("a long travel with a small thing in the way",()=>{
  const parts=[box("post",[500,0,0],[502,2,2]),box("rod",[0,.5,.5],[1,1.5,1.5])];
  const result=checkExplode(parts,plan({rod:[leg([1000,0,0],.2,.9)]}),{tolerance:.05});
  assert.equal(result.collisions.length,1);
  assert.ok(result.worst>.4);
});

test("inside the cavity of a hollow part is free, through its wall is not",()=>{
  const parts=[tube("shell",8,10,0,30),tube("core",0,5,5,15)];
  assert.equal(checkExplode(parts,plan({core:[leg([0,0,50])]})).collisions.length,0);
  const through=checkExplode(parts,plan({core:[leg([50,0,0])]}));
  assert.equal(through.collisions.length,1);
  // The wall goes on into the solid core, so the depth is more than half the wall.
  assert.ok(through.worst>.9);
});

test("a part moved into the middle of a solid one is seen though their surfaces are apart",()=>{
  const parts=[box("block",[0,0,0],[40,40,40]),box("chip",[50,20,20],[52,22,22])];
  const result=checkExplode(parts,plan({chip:[leg([-31,0,0])]}));
  assert.equal(result.collisions.length,1);
  assert.ok(result.worst>.9);
  assert.equal(result.apartAtEnd.overlaps.length,1);
});

test("parts that leave together are not followed against each other, and are told of at the end",()=>{
  const parts=[box("a",[0,0,0],[10,10,2]),box("b",[0,0,2],[10,10,4]),box("c",[0,0,4],[10,10,6])];
  const result=checkExplode(parts,plan({a:[leg([0,0,-5])],b:[],c:[]}));
  assert.equal(result.collisions.length,0);
  assert.deepEqual(result.apartAtEnd.together.map(t=>[t.a,t.b].sort().join()),["b,c"]);
  assert.ok(result.travel.growth>1);
});

test("the positions can come from the caller",()=>{
  const parts=[box("a",[0,0,0],[10,10,10]),box("b",[10,0,0],[20,10,10])];
  const result=checkExplode(parts,null,{place:(id,v,out)=>{out[0]=id==="b"?-2*v:0;out[1]=out[2]=0;return out}});
  close(result.worst,2,.1);
  close(result.collisions[0].value,1,.02);
});
