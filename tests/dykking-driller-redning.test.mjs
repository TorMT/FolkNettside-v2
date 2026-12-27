import test from "node:test";
import assert from "node:assert/strict";
import {drillHTML,DRILLS} from "../src/dykking/driller.js";
import {stateAt} from "../src/dykking/driller-core.js";

const stepsOf=id=>DRILLS.find(d=>d.id===id).variants[0].steps;
const textOf=id=>stepsOf(id).map(s=>`${s.gjor} ${s.skjer}`).join(" ");

test("a list from data-dy-drills gives one tab for each drill",()=>{
  const html=drillHTML("buddysjekk,loft,slep");
  for(const id of ["buddysjekk","loft","slep"])assert.ok(html.includes(`data-dr-tab="${id}"`),id);
});

test("the lift is never faster than 9 m a minute and ends at the surface",()=>{
  const steps=stepsOf("loft");let from=steps[0].end;
  for(const step of steps){
    for(let k=0;k<=50;k++)assert.ok(stateAt(step,k/50,from).fart<=9,step.name);
    from=step.end;
  }
  assert.equal(steps.at(-1).end.depth,0);
});

test("the safety words are in the texts",()=>{
  for(const id of ["buddysjekk","loft","slep"])assert.match(textOf(id),/instruktør/,id);
  assert.match(textOf("loft"),/hold aldri pusten/);assert.match(textOf("loft"),/113/);
  assert.match(textOf("loft"),/ikke tid på å sette den inn/);
  assert.match(textOf("slep"),/5 innblåsninger/);assert.match(textOf("slep"),/100 til 120/);assert.match(textOf("slep"),/dukke/);
});
