import test from "node:test";
import assert from "node:assert/strict";
import {CHOICES,judge,COURSE,CURRENT,GOAL,START,LANES,RINGS,SIGHT,circleObject,lineObject,heading,lag,ROLES} from "../src/dykking/driller-ledelse.js";

test("dive leader: only the next right action moves on, the others explain why",()=>{
  let done=0;
  for(const id of ["sjekk","113","dykker","o2","oversikt"]){
    for(const c of CHOICES.filter(c=>c.step!==done+1&&!(c.step<=done))){
      const wrong=judge(done,c.id);
      assert.equal(wrong.step,done);assert.ok(wrong.text.length>20,c.id);
    }
    done=judge(done,id).step;
  }
  assert.equal(done,5);
});

test("compass: the square closes, straight across the current misses and 20 degrees into it hits",()=>{
  assert.deepEqual(COURSE.at(COURSE.total),START);
  assert.deepEqual(CURRENT.at(CURRENT.legs[0].length).map(v=>Math.round(v*100)/100),[2.18,-3]);
  assert.deepEqual(CURRENT.at(CURRENT.total),GOAL);
  assert.equal(heading(180),0);assert.equal(heading(200),340);assert.equal(heading(-90),270);
});

test("search: the third round leaves a gap, and the object is in it",()=>{
  const covers=(r,ring)=>Math.abs(r-ring)<=SIGHT,at=Math.hypot(...circleObject);
  assert.ok(RINGS.slice(0,3).every(ring=>!covers(at,ring)));
  assert.ok(covers(at,RINGS[3]));
  assert.ok([2,1,-1].every(z=>Math.abs(lineObject[1]-z)>SIGHT));
  assert.deepEqual(LANES.at(LANES.total),[-3,0]);
});

test("team: every diver does a task once, and no two have the same role",()=>{
  const roles=lag.steps.flatMap(s=>s.keys.map(k=>k.roles).filter(Boolean));
  for(const r of roles)assert.equal(new Set(r).size,ROLES.length);
  assert.deepEqual([...new Set(roles.map(r=>r.indexOf("0")))].sort(),[0,1,2]);
});
