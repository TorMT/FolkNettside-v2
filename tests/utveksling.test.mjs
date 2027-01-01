import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {STATUS,courseKey,describePlan,findPlaces,findSubjects,planText,readPlan,togglePlan} from "../src/utveksling/utveksling-core.js";
import {shortWay,turn} from "../src/utveksling/globe.js";
import {lazyRouteKeys} from "../src/shell/lazy-routes.js";
import {proffAllows} from "../src/shell/proff.js";

const data=JSON.parse(readFileSync(new URL("../data/utveksling.json",import.meta.url)));
const place=id=>data.places.find(item=>item.id===id);
const key=(id,code)=>courseKey(place(id),place(id).courses.find(course=>course.code===code));

test("every course has a known status and a known NTNU course, and its own key",()=>{
  const keys=new Set();
  for(const item of data.places){
    assert.match(item.id,/^[a-z0-9-]+$/);assert.ok(Math.abs(item.lat)<=90&&Math.abs(item.lon)<=180);
    for(const course of item.courses){
      assert.ok(STATUS[course.status],course.name);assert.ok(data.subjects[course.to],course.to);
      if(course.url)assert.match(course.url,/^https:\/\//);
      const own=courseKey(item,course);assert.ok(!keys.has(own),own);keys.add(own);
    }
  }
});

test("the list names no people",()=>{
  assert.doesNotMatch(JSON.stringify(data),/asbjørnslett|lagemann|langemann|pedersen|erikstad|utne|ludvigsen|@/i);
});

test("places are found by city, course and NTNU course, the surest first",()=>{
  assert.deepEqual(findPlaces(data,{text:"lisboa"}).map(item=>item.id),["ist"]);
  const sea=findPlaces(data,{subject:"TMR4215",sure:true}).map(item=>item.id).sort();
  assert.deepEqual(sea,["dtu","ist"]);
  assert.ok(findPlaces(data,{text:"kobenhavn"}).length===1,"ø can be written as o");
  assert.equal(findSubjects(data,{text:"elementmetoden"})[0].code,"TMR4190");
  const last=findSubjects(data).at(-1).code;assert.ok(["K","ING","VALG","EIT"].includes(last));
});

test("the plan adds up and says what is missing",()=>{
  let plan=togglePlan([],key("unige","66133"));
  assert.match(describePlan(data,plan).notes.join(),/må tas sammen med Marine Propulsion Systems/);
  plan=togglePlan(plan,key("unige","108719"));
  assert.deepEqual(describePlan(data,plan).notes,[]);assert.equal(describePlan(data,plan).terms[0].sp,12);
  plan=togglePlan(plan,key("uwa","CIVL5505"));
  assert.match(describePlan(data,plan).notes.join(),/flere steder/);
  assert.match(planText(data,plan),/^Høst\n- 66133 .*erstatter TMR4335/);
  assert.equal(describePlan(data,[{key:"borte|X|Y",term:"høst"}]).rows.length,0);
  assert.deepEqual(readPlan({getItem:()=>"{feil"}),[]);
});

test("a place turned to is in the middle, and the globe takes the short way",()=>{
  const lat=-33.96,lon=18.46,a=lat*Math.PI/180,b=lon*Math.PI/180;
  const [x,y,z]=turn([Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)],lat,lon);
  assert.ok(Math.abs(x)<1e-9&&Math.abs(y)<1e-9&&Math.abs(z-1)<1e-9);
  assert.equal(shortWay(170,-170),20);assert.equal(shortWay(-170,170),-20);
});

test("the page is loaded on demand and is not in the professional view",()=>{
  assert.deepEqual(lazyRouteKeys("/courses/utveksling"),["utveksling"]);
  assert.deepEqual(lazyRouteKeys("/courses/utveksling/uwa"),["utveksling"]);
  assert.equal(proffAllows("/courses/utveksling"),false);
});
