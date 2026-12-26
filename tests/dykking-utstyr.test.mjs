import test from "node:test";
import assert from "node:assert/strict";
import {airPlace,valveWorks,twinset,smbState,courseError,gaugeAfter,VALVES,LEAKS} from "../src/dykking/utstyr-logic.js";
import {VEST_PARTS,VEST_BOX,VALVE_TEXT,AIR_TEXT,vestPoint} from "../src/dykking/utstyr-data.js";
import {LIBRARY} from "../src/dykking/utstyr-gear.js";
import {pageHTML} from "../src/dykking/utstyr.js";

test("every vest point is complete, drawn and apart from the others in both vest types",()=>{
  assert.deepEqual(VEST_PARTS.map(part=>part.id),["inflate","deflate","mouth","shoulder","bottom","hose","dring","crotch","weight"]);
  const html=pageHTML();
  for(const type of ["wing","jacket"]){
    const points=VEST_PARTS.map(part=>vestPoint(part,type));
    for(const point of points){
      assert.ok(point.name&&point.text.length>60,point.id);
      assert.ok(point.x>3&&point.x<97&&point.y>3&&point.y<97,point.id);
      assert.match(html,new RegExp(`data-part="${point.id}"`));
    }
    for(const [i,a] of points.entries())for(const b of points.slice(i+1))
      assert.ok(Math.hypot((a.x-b.x)/100*VEST_BOX.width,(a.y-b.y)/100*VEST_BOX.height)>75,`${type}: ${a.id} ${b.id}`);
  }
});

test("only the valves that reach the gas let it out",()=>{
  for(let angle=-60;angle<=90;angle+=1){
    const place=airPlace(angle);
    assert.ok(AIR_TEXT[place]);
    assert.equal(place,angle>15?"top":angle< -15?"bottom":"back");
    assert.equal(valveWorks("inflator",angle),angle>15);
    assert.equal(valveWorks("shoulder",angle),angle>15);
    assert.equal(valveWorks("bottom",angle),angle<=15);
    assert.ok(VALVES.some(valve=>valveWorks(valve,angle)));
  }
  for(const valve of VALVES)assert.ok(VALVE_TEXT[valve].yes&&VALVE_TEXT[valve].no);
});

test("the twin set in every combination of valves and leaks",()=>{
  for(const leak of LEAKS)for(const left of [true,false])for(const iso of [true,false])for(const right of [true,false]){
    const {draining,gas}=twinset({left,iso,right},leak),label=`${leak} ${left} ${iso} ${right}`;
    const leftSource=leak==="neck-left"||(leak==="post-left"&&left),rightSource=leak==="post-right"&&right;
    assert.equal(draining.left,leftSource||(iso&&rightSource),label);
    assert.equal(draining.right,rightSource||(iso&&leftSource),label);
    assert.equal(gas.left,left&&!draining.left,label);
    assert.equal(gas.right,right&&!draining.right,label);
  }
  assert.deepEqual(twinset({left:false,iso:false,right:true}).gas,{left:false,right:true});
  assert.deepEqual(twinset({left:true,iso:true,right:true},"post-right").gas,{left:false,right:false});
  assert.deepEqual(twinset({left:true,iso:false,right:true},"post-right").gas,{left:true,right:false});
  assert.deepEqual(twinset({left:true,iso:true,right:false},"post-right").gas,{left:true,right:false});
});

test("every library entry leads to a part of the page",()=>{
  const html=pageHTML();
  assert.equal(LIBRARY.length,9);
  for(const item of LIBRARY){
    assert.match(html,new RegExp(`id="dy-utstyr-${item.to}"`));
    assert.match(html,new RegExp(`data-dy-jump="${item.to}"`));
  }
});

test("buoy, compass and gauge follow the rules they show",()=>{
  let last=smbState(0);
  assert.equal(last.size,0);
  for(let i=1;i<=100;i++){
    const next=smbState(i/100);
    assert.ok(next.size>=last.size&&next.depth<=last.depth&&next.step>=last.step&&next.size<=2);
    last=next;
  }
  assert.deepEqual([last.depth,last.gas,last.upright,last.step],[0,2.5,1,3]);
  assert.equal(courseError(10,350),20);
  assert.equal(courseError(350,10),-20);
  assert.equal(courseError(90,90),0);
  assert.equal(Math.round(gaugeAfter({start:200,cylinder:12,rate:20,depth:30,minutes:10})),133);
  assert.equal(gaugeAfter({start:200,cylinder:12,rate:20,depth:30,minutes:100}),0);
});
