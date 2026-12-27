import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {homePageHTML,modelOfTheDay,showAt,showSeconds,updatesHTML} from "../src/home/home-page.js";
import {isoDate,latestUpdates,shortDate} from "../src/home/updates.js";
import {groupProjects,projectsPageHTML} from "../src/projects/projects-page.js";
import {PRIMARY_NAV} from "../src/shell/navigation.js";
import {proffAllows,proffProjects} from "../src/shell/proff.js";

const read=name=>JSON.parse(readFileSync(new URL("../data/"+name,import.meta.url),"utf8"));
const projects=read("projects.json"),updates=read("updates.json");

test("the front page shows another model every day and the same one all day",()=>{
  const day=(d,h)=>modelOfTheDay(5,new Date(2026,11,d,h));
  assert.equal(day(26,0),day(26,23));
  assert.equal(new Set([26,27,28,29,30].map(d=>day(d,12))).size,5);
  assert.equal(modelOfTheDay(0),-1);
  const html=homePageHTML({areas:PRIMARY_NAV});
  for(const item of PRIMARY_NAV)assert.ok(html.includes(`href="#${item.route}"`));
});

test("dates from logs and from updates.json are read the same way",()=>{
  assert.equal(isoDate("4.12.2026"),"2026-12-04");
  assert.equal(isoDate("2026-12-04"),"2026-12-04");
  assert.equal(isoDate("høsten 2026"),"");
  assert.equal(shortDate("2026-12-24","2026-12-26"),"24. des.");
  assert.equal(shortDate("2026-12-26","2026-12-26"),"I dag");
  assert.equal(shortDate("2025-03-01","2026-12-26"),"1. mars 2025");
});

test("the newest changes come first, one per page, and /proff leaves school work out",()=>{
  for(const item of updates)assert.ok(isoDate(item.date)&&item.title&&item.route.startsWith("/"),JSON.stringify(item));
  const all=latestUpdates({projects,updates,limit:50});
  assert.deepEqual(all.map(x=>x.date),all.map(x=>x.date).sort().reverse());
  assert.equal(new Set(all.map(x=>x.route)).size,all.length);
  const proff=latestUpdates({projects:proffProjects(projects),updates,limit:50,allows:proffAllows});
  assert.ok(proff.length>=4&&proff.every(item=>proffAllows(item.route)));
  assert.ok(!proff.some(item=>/koksider/i.test(item.title)));
  const bad=latestUpdates({updates:[{date:"2026-12-26",title:"x",route:"javascript:alert(1)"},{date:"2026-12-26",title:"<b>",text:"<i>",route:"/cv"}]});
  assert.equal(bad.length,1);
  assert.doesNotMatch(updatesHTML(bad,"2026-12-26"),/<b>|<i>/);
});

test("every project is listed once",()=>{
  const groups=groupProjects(projects);
  assert.deepEqual(groups.map(g=>g.name),["Pågående","Design og bygg","Programvare","Vraket"]);
  assert.equal(groups.flatMap(g=>g.items).length,projects.length);
  assert.equal((projectsPageHTML(projects).match(/class="project-row project-row-link/g)||[]).length,projects.length);
});

test("the model on the front page starts and ends whole, and is fully open in between",()=>{
  assert.equal(showAt(0),0);assert.equal(showAt(showSeconds()),0);
  const values=Array.from({length:200},(_,i)=>showAt(i/199*showSeconds()));
  assert.equal(Math.max(...values),1);
  for(let i=1;i<200;i++)assert.ok(Math.abs(values[i]-values[i-1])<.05);
});
