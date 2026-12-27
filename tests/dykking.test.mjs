import test from "node:test";
import assert from "node:assert/strict";
import {DIVE_SECTIONS,DIVE_GROUPS,depthAtScroll,waterAt} from "../src/dykking/dykking-sections.js";
import {dykkingPageHTML} from "../src/dykking/dykking-page.js";
import {stageHTML,partHTML,moreHTML as nextHTML} from "../src/dykking/dive-part.js";
import {lazyRouteKeys} from "../src/shell/lazy-routes.js";

test("pressure and air volume follow the depth",()=>{
  assert.deepEqual(waterAt(0),{pressure:1,litres:1});
  assert.deepEqual(waterAt(10),{pressure:2,litres:.5});
  assert.deepEqual(waterAt(30),{pressure:4,litres:.25});
  assert.equal(waterAt(-5).pressure,1);
});

test("the gauge moves between the parts and stops at both ends",()=>{
  const stops=[{depth:0,top:100},{depth:5,top:300},{depth:10,top:500}];
  assert.equal(depthAtScroll(0,stops),0);
  assert.equal(depthAtScroll(200,stops),2.5);
  assert.equal(depthAtScroll(9000,stops),10);
  assert.equal(depthAtScroll(5,[]),0);
});

test("the front page lists every part once, in its group, with its own colour",()=>{
  const depths=DIVE_SECTIONS.map(item=>item.depth),html=dykkingPageHTML();
  assert.deepEqual(depths,[...depths].sort((a,b)=>a-b));
  assert.deepEqual(DIVE_GROUPS.flatMap(group=>group[2]).sort(),DIVE_SECTIONS.map(item=>item.id).sort());
  for(const item of DIVE_SECTIONS)assert.equal((html.match(new RegExp(`href="#${item.route}" data-dy-look="${item.id}"`,"g"))||[]).length,1,item.id);
  assert.equal(new Set(DIVE_SECTIONS.map(item=>item.accent)).size,DIVE_SECTIONS.length);
  assert.match(html,/Førstehjelp, ring 113/);
  assert.deepEqual(lazyRouteKeys("/dykking"),["dykking"]);
});

test("the first screen of a page has tabs, hidden parts and the row of pages",()=>{
  const stage=stageHTML({id:"teknikk",title:"Teknikk",lead:"Kort <",facts:[["Tid","10 min"]],tab:"b",scene:"<canvas></canvas>",
    tabs:[{id:"a",label:"A",html:"en"},{id:"b",label:"B",html:"to",below:"<section>lang</section>"}]});
  assert.match(stage,/data-dy-tab="b"/);
  assert.match(stage,/data-dy-of="a" hidden/);
  assert.match(stage,/dy-s-below" data-dy-of="b">/);
  assert.match(stage,/Kort &lt;/);
  assert.match(stage,/aria-current="page">Teknikk/);
  const page=partHTML({id:"teknikk",title:"Teknikk",body:"",stage});
  assert.equal((page.match(/class="dy-rail"/g)||[]).length,1);
  assert.match(page,/dy-page-teknikk is-new/);
  assert.match(page,/<h2>Videre<\/h2>/);
  assert.equal((nextHTML("rebreather").match(/<li>/g)||[]).length,3);
});
