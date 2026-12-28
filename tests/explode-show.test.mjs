import test from "node:test";
import assert from "node:assert/strict";
import {createShow,basis} from "../src/model/explode-show.js";
import {offsetAt} from "../src/projects/scene-assembly.js";

// A long queue: eight blocks in a row, each pulled further out than the one before, and a screw over each.
const items=[];
for(let i=0;i<8;i++){
  items.push({box:{min:[i,0,0],max:[i+1,1,1]},legs:[{d:[i*2,0,0],a:0,b:.3}]});
  items.push({box:{min:[i+.4,1,.4],max:[i+.6,1.3,.6]},legs:[{d:[i*2,0,0],a:0,b:.3},{d:[0,.5,0],a:.6,b:.7}]});
}
const view={yaw:.4,pitch:.3};
const meet=(a,b)=>[0,1,2].every(k=>a.min[k]<b.max[k]-1e-6&&b.min[k]<a.max[k]-1e-6);
const at=(show,i,v)=>{const d=show.offset(i,v);return {min:items[i].box.min.map((x,k)=>x+d[k]),max:items[i].box.max.map((x,k)=>x+d[k])}};

test("a long queue is laid in rows, larger on screen, and nothing meets on the way",()=>{
  const show=createShow(items,{view,aspect:1.3});
  assert.ok(show.fold&&show.rows>1);
  const [w]=show.size(1),[long]=createShow(items,{view,aspect:1.3,still:true}).size(1);
  assert.ok(w<long*.6,`${w} against ${long}`);
  for(let n=0;n<=400;n++){
    const placed=items.map((_,i)=>at(show,i,n/400));
    for(let i=0;i<items.length;i++)for(let j=0;j<i;j++)assert.ok(!meet(placed[i],placed[j]),`${j} and ${i} at ${n/400}`);
  }
});

test("the slider starts at the assembled model, and the last move ends at 1",()=>{
  for(const still of [false,true]){
    const show=createShow(items,{view,aspect:1.3,still});
    assert.deepEqual(show.offset(3,0),[0,0,0]);
    assert.ok(items.some((_,i)=>Math.hypot(...show.offset(i,.95).map((x,k)=>x-show.offset(i,1)[k]))>1e-9));
  }
});

test("surroundings are left as planned",()=>{
  const show=createShow(items,{view,still:true});
  assert.equal(show.fold,false);
  items.forEach((item,i)=>assert.deepEqual(show.offset(i,1),offsetAt(item.legs,1)));
});

test("the screen's directions are square to one another",()=>{
  const rows=basis(1.1,.4,-.2);
  rows.forEach((a,i)=>rows.forEach((b,j)=>assert.ok(Math.abs(a.reduce((s,x,k)=>s+x*b[k],0)-(i===j))<1e-9)));
});
