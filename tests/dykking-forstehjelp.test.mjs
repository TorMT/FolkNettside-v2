import test from "node:test";
import assert from "node:assert/strict";
import {pageHTML} from "../src/dykking/forstehjelp.js";
import {HLR,HLR_STEPS,KIT,FLOW_STEPS,DEMAND_STEPS,BASICS,SOURCES,minutes} from "../src/dykking/forstehjelp-data.js";
import {DIVE_SECTIONS} from "../src/dykking/dykking-sections.js";

const html=pageHTML(DIVE_SECTIONS.find(item=>item.part==="forstehjelp"));

test("the emergency number and the three choices come before everything else",()=>{
  const top=html.slice(0,html.indexOf('id="dy-forstehjelp-syk"'));
  assert.match(top,/href="tel:113">Ring 113</);
  for(const choice of ["Puster ikke","Puster, men er syk etter dykk","Panikk eller nesten-drukning i vannet"])assert.ok(top.includes(choice),choice);
  assert.doesNotMatch(html,/undefined|NaN|!</);
});

test("the numbers for resuscitation and oxygen do not drift",()=>{
  assert.deepEqual(HLR,{rate:110,low:100,high:120,depth:[5,6],push:30,breaths:2,drowning:5,check:10});
  const text=HLR_STEPS.map(step=>`${step.name} ${step.text}`).join(" ");
  for(const must of [/10 sekunder/,/5 innblåsninger først/,/30 trykk/,/2 innblåsninger/,/100–120/,/5–6 cm/])assert.match(text,must);
  assert.ok(FLOW_STEPS.some(step=>/15 liter/.test(step.name)));
  assert.ok(DEMAND_STEPS.some(step=>/våken/.test(step.name)));
});

test("how long a cylinder lasts",()=>{
  assert.equal(minutes(2,200,15),26);
  assert.equal(minutes(5,200,10),100);
  assert.equal(minutes(2,0,15),0);
  assert.equal(minutes(2,200,0),0);
});

test("lists are filled and the page says it is no course",()=>{
  assert.ok(KIT.length>=8&&BASICS.length>=6&&SOURCES.length>=10);
  assert.match(html,/erstatter ikke førstehjelpskurs/);
});
