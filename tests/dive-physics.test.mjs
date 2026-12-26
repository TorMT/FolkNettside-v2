import test from "node:test";
import assert from "node:assert/strict";
import * as p from "../src/dykking/dive-physics.js";

test("pressure, volume and gas use",()=>{
  assert.equal(p.pressureAt(30),4);assert.equal(p.volumeAt(1,30),.25);assert.equal(p.gasIn(200,12),2400);
  assert.equal(p.surfaceRate({start:200,end:80,cylinder:10,minutes:20,depth:20}),20);
  assert.ok(Math.abs(p.minutesFor({bar:45,cylinder:12,rate:20,depth:25})-7.714)<.001);
});
test("minimum pressure is for two, at least 50 bar and rounded up",()=>{
  assert.deepEqual(p.minimumPressure({rate:20,averageDepth:15,minutes:10,cylinder:12}),{litres:1000,bar:83.333333333,use:85});
  assert.equal(p.minimumPressure({rate:15,averageDepth:5,minutes:4,cylinder:15}).use,50);
});
test("turn pressure is rounded the safe way",()=>{
  assert.deepEqual(p.turnPressure({start:220,minimum:85,share:2}),{usable:135,part:67.5,turn:155});
  assert.equal(p.turnPressure({start:220,minimum:85,share:3}).turn,175);
});
test("oxygen limits and equivalent air depth",()=>{
  assert.equal(p.maxDepth(.32),33);assert.equal(p.maxDepth(.36),28);assert.equal(p.maxDepth(.21),56);
  assert.equal(p.oxygenPressure(.32,30),1.28);
  assert.ok(Math.abs(p.equivalentAirDepth(.32,30)-24.43)<.01);
});
test("blending agrees with the rules of thumb and with the mix it gives",()=>{
  assert.ok(Math.abs(p.blend({target:.32,end:200}).oxygen/200-.14)<.002);
  assert.ok(Math.abs(p.blend({target:.5,end:200}).oxygen/200-.37)<.004);
  const {oxygen,air}=p.blend({target:.32,end:200,start:80,startO2:.28});
  assert.ok(Math.abs((80*.28+oxygen+air*.21)/200-.32)<1e-6);
  assert.equal(p.blend({target:.25,end:200,start:150,startO2:.5}).possible,false);
  assert.equal(p.topWithAir({start:80,o2:.32,end:200}),.254);
});
