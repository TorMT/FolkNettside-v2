import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {checkPlan,cleanCode,emptyChoice,findProfile,rankPlaces,readChoice,requirements} from "../src/utveksling/studie-core.js";
import {courseKey} from "../src/utveksling/utveksling-core.js";

const read=name=>JSON.parse(readFileSync(new URL("../data/"+name,import.meta.url)));
const data=read("utveksling.json"),studies=read("utveksling-studier.json");
const pick=(profile,more={})=>({...emptyChoice(),profile,...more});
const key=(id,code)=>{const place=data.places.find(item=>item.id===id);return courseKey(place,place.courses.find(course=>course.code===code))};
const item=(id,code)=>({key:key(id,code),term:"høst"});

test("a whole year is eight courses, and only a sourced year is called complete",()=>{
  for(const study of studies.studies)for(const profile of study.profiles){
    assert.equal(new Set(profile.slots.map(slot=>slot.id)).size,profile.slots.length);
    if(profile.complete){assert.equal(profile.slots.length,8,profile.id);assert.ok(profile.source)}
    for(const slot of profile.slots)assert.ok(slot.label||data.subjects[slot.any[0]],slot.id);
  }
  assert.deepEqual(studies.studies.flatMap(study=>study.profiles).filter(profile=>profile.complete).map(profile=>profile.id),["hydro","kyb"]);
});

test("hydrodynamics in the autumn: the two places with both compulsory courses come first",()=>{
  const slots=requirements(data,studies,pick("hydro",{term:"høst"}));
  const best=rankPlaces(data,slots,{term:"høst"}).filter(entry=>entry.best).map(entry=>entry.place.id);
  assert.deepEqual(best.slice(0,2).sort(),["dtu","ist"]);
});

test("cybernetics: Bologna is the best place, with the approved plan",()=>{
  const slots=requirements(data,studies,pick("kyb")),[first]=rankPlaces(data,slots);
  assert.equal(first.place.id,"unibo");assert.equal(first.fit.sure,2);assert.ok(first.best);
});

test("a place where nothing is sure is never called the best",()=>{
  for(const id of ["hydro","kyb","konstr","maskin"])for(const term of ["begge","høst","vår"]){
    for(const entry of rankPlaces(data,requirements(data,studies,pick(id,{term})),{term}))if(entry.best)assert.ok(entry.fit.sure>0);
  }
});

test("one course covers one requirement, and courses taken together count only when all are there",()=>{
  const hydro=requirements(data,studies,pick("hydro"));
  const met=list=>checkPlan(data,list,hydro).filter(entry=>entry.item).map(entry=>entry.slot.id);
  assert.deepEqual(met([item("uwa","CIVL5505")]),["m2a1"]);
  assert.deepEqual(met([item("uwa","CIVL5505"),item("dtu","41525")]).sort(),["fem","m2a1"]);
  const perth=rankPlaces(data,hydro).find(entry=>entry.place.id==="uwa").fit.cover.filter(({slot,item})=>item&&slot.id.startsWith("m2a")).map(({item})=>item.to);
  assert.deepEqual(perth.sort(),["TMR4195","TMR4225"],"two different courses, not the same one twice");
  const machine=requirements(data,studies,pick("maskin",{add:["TMR4335"]}));
  assert.equal(checkPlan(data,[item("unige","66133")],machine).filter(entry=>entry.item).length,0);
  assert.equal(checkPlan(data,[item("unige","66133"),item("unige","108719")],machine).filter(entry=>entry.item).length,1);
});

test("what is taken is not asked for, and own courses are added once",()=>{
  const slots=requirements(data,studies,pick("hydro",{add:["TMR4190","TTK4190"],done:["fem"]}));
  assert.equal(slots.filter(slot=>slot.any[0]==="TMR4190").length,1);
  assert.ok(slots.find(slot=>slot.id==="fem").done);assert.equal(slots.at(-1).name,"TTK4190");
  assert.equal(cleanCode(" tmr 4190 "),"TMR4190");assert.equal(cleanCode("tiø4126"),"TIØ4126");assert.equal(cleanCode("<b>"),"");
  assert.deepEqual(readChoice({getItem:()=>'{"profile":3,"term":"x","add":["<b>","TMR4190"]}'}),{profile:"",term:"begge",add:["TMR4190"],done:[]});
  assert.equal(findProfile(studies,"finnes-ikke"),null);
});
