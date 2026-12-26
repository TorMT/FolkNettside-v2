import test from "node:test";
import assert from "node:assert/strict";
import {fill,depthSums} from "../src/dykking/gass-model.js";
import {pageHTML} from "../src/dykking/gass.js";

const near=(value,expected)=>assert.ok(Math.abs(value-expected)<.05,`${value} is not ${expected}`);

test("depth limits and equivalent air depth",()=>{
  assert.equal(depthSums({o2:32,limit:1.4,depth:30}).max,33);
  assert.equal(depthSums({o2:36,limit:1.4,depth:0}).max,28);
  assert.equal(depthSums({o2:50,limit:1.6,depth:0}).max,22);
  assert.equal(depthSums({o2:100,limit:1.6,depth:0}).max,6);
  near(depthSums({o2:32,limit:1.4,depth:30}).air,24.4);
  near(depthSums({o2:32,limit:1.4,depth:30}).oxygen,1.28);
});

test("fills from empty match the rules of thumb",()=>{
  const nitrox32=fill({target:32,end:200,rest:0,restO2:21}),nitrox50=fill({target:50,end:200,rest:0,restO2:21});
  near(nitrox32.oxygen,27.8);near(nitrox32.air,172.2);near(nitrox32.result,32);assert.equal(nitrox32.rule.bar,28);
  near(nitrox50.oxygen,73.4);assert.equal(nitrox50.rule.bar,74);
});

test("fills with a rest",()=>{
  const same=fill({target:32,end:200,rest:100,restO2:32});
  near(same.oxygen,13.9);assert.equal(same.rule.bar,14);
  const other=fill({target:32,end:220,rest:60,restO2:28});
  near(other.result,32);assert.equal(other.rule,null);
  near(fill({target:21,end:200,rest:0,restO2:21}).oxygen,0);
});

test("a mix that cannot be made says why",()=>{
  const rich=fill({target:25,end:200,rest:100,restO2:50});
  assert.equal(rich.kind,"rich");assert.equal(rich.most,27);
  const lean=fill({target:80,end:200,rest:150,restO2:21});
  assert.equal(lean.kind,"lean");assert.equal(lean.most,50);
  assert.equal(fill({target:32,end:200,rest:200,restO2:32}).kind,"full");
});

test("the page starts with the warning",()=>{
  const html=pageHTML();
  assert.ok(html.indexOf("ikke en framgangsmåte")<html.indexOf("Gassene"));
  assert.doesNotMatch(html,/undefined|NaN/);
});
