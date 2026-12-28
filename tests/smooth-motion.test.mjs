import test from "node:test";
import assert from "node:assert/strict";
import {timeline} from "../src/model/explode-show.js";
import {readFileSync} from "node:fs";

// The engine needs three.js from src/vendor, which Node cannot resolve; the follower is read on its own.
const source=readFileSync(new URL("../src/projects/scene-engine.js",import.meta.url),"utf8");
const code=/export function follower[\s\S]*?\n}\n/.exec(source)[0].replace("export ","");
const follower=new Function(code+"return follower;")();

test("a follower arrives without passing the goal and without jumps in speed, however uneven the pictures",()=>{
  for(const steps of [[1/60],[1/144],[.01,.03,.012,.05]]){
    const one=follower(0);let last=0,speed=0,seconds=0;
    for(let i=0;seconds<3;i++){
      const step=steps[i%steps.length],value=one.to(1,7,step),now=(value-last)/step;
      assert.ok(value>=last-1e-12&&value<=1+1e-9);
      assert.ok(Math.abs(now-speed)<=7*7*.055,"the speed changes gradually");
      last=value;speed=now;seconds+=step;
    }
    assert.ok(Math.abs(last-1)<1e-4);
  }
  const fine=follower(0),coarse=follower(0);
  for(let i=0;i<30;i++)fine.to(1,7,.01);
  for(let i=0;i<3;i++)coarse.to(1,7,.1);
  assert.ok(Math.abs(fine.value-coarse.value)<1e-9,"the same at any frame rate");
});

test("the slider's time starts at 0, ends at 1 and changes pace gradually",()=>{
  const box={min:[0,0,0],max:[1,1,1]};
  const time=timeline([{box,legs:[{d:[1,0,0],a:0,b:.1},{d:[0,40,0],a:.5,b:.54}]},{box,legs:[{d:[0,0,5],a:.54,b:1}]}]);
  assert.equal(time(0),0);assert.equal(time(1),1);
  let last=0,pace=null;
  for(let i=1;i<=400;i++){
    const value=time(i/400),now=value-last;
    assert.ok(now>=-1e-12);
    if(pace!==null)assert.ok(Math.abs(now-pace)<.004);
    last=value;pace=now;
  }
});
