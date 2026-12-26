import test from "node:test";
import assert from "node:assert/strict";
import {plan,sample,ownRate,START_PLAN} from "../src/dykking/planlegg-model.js";
import {pageHTML} from "../src/dykking/planlegg.js";

const deep={...START_PLAN,start:220,depth:30,ascentDepth:15};

test("minimum and turn pressure for a 30 m dive with 12 l",()=>{
  const half=plan(deep),third=plan({...deep,share:3});
  assert.equal(half.minimum.litres,1000);assert.equal(half.minimum.use,85);
  assert.equal(half.turn,155);assert.equal(half.out,65);assert.equal(half.back,70);assert.equal(half.extra,0);
  assert.equal(third.turn,175);assert.equal(third.out,45);assert.equal(third.back,45);assert.equal(third.extra,45);
  for(const result of [half,third])assert.equal(result.out+result.back+result.extra+result.minimum.use,220);
});

test("the drawn dive follows the gauge",()=>{
  const result=plan(deep);
  assert.equal(sample(result,0).bar,220);
  assert.ok(Math.abs(sample(result,result.turnTime).bar-155)<1e-6);
  assert.ok(sample(result,result.leaveTime).bar>=result.minimum.use);
  assert.equal(sample(result,result.total).depth,0);
  assert.ok(result.endBar>0&&result.endBar<result.minimum.use);
});

test("too little air gives a plain explanation",()=>{
  for(const start of [40,85]){
    const result=plan({...deep,start});
    assert.equal(result.legs,null);assert.match(result.problem,/minimumstrykket på 85 bar/);
  }
  const barely=plan({...deep,start:90});
  assert.equal(barely.legs,null);assert.match(barely.problem,/nedstigningen/);
});

test("minimum pressure is never under 50 bar",()=>{
  assert.equal(plan({...START_PLAN,depth:6,ascentDepth:3,divers:1,minutes:4,cylinder:24}).minimum.use,50);
});

test("own use from a dive",()=>{
  assert.equal(ownRate({start:200,end:120,cylinder:12,minutes:20,depth:10}).rate,24);
  assert.match(ownRate({start:100,end:100,cylinder:12,minutes:20,depth:10}).problem,/lavere/);
});

test("the page has its frame and lists",()=>{
  const html=pageHTML();
  assert.match(html,/Planlegg dykket/);assert.match(html,/Sjekk av makker/);assert.doesNotMatch(html,/undefined|NaN/);
});
