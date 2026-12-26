import test from "node:test";
import assert from "node:assert/strict";
import {DIVE_SECTIONS,depthAtScroll,waterAt} from "../src/dykking/dykking-sections.js";
import {dykkingPageHTML} from "../src/dykking/dykking-page.js";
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

test("parts go down in order, and only finished parts have a button",()=>{
  const depths=DIVE_SECTIONS.map(item=>item.depth),html=dykkingPageHTML();
  assert.deepEqual(depths,[...depths].sort((a,b)=>a-b));
  assert.equal((html.match(/data-go=/g)||[]).length,DIVE_SECTIONS.filter(item=>item.route).length);
  assert.match(html,/data-go="\/diverse\/diving"/);
  assert.deepEqual(lazyRouteKeys("/dykking"),["dykking"]);
});
