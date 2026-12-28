import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {ALL,TABS} from "../src/dykking/reservedeler-data.js";
import {GUIDES,pageHTML,listText} from "../src/dykking/reservedeler.js";
import {DIVE_PARTS} from "../src/dykking/dykking-sections.js";

const nodes=name=>{const data=readFileSync(new URL(`../assets/models/${name}.glb`,import.meta.url)),json=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString("utf8"));return new Set(json.nodes.map(node=>node.name))};

test("every part has its own id, something to check or a note, and https shops without prices",()=>{
  assert.equal(new Set(ALL.map(item=>item.id)).size,ALL.length);
  for(const item of ALL){
    assert.ok(item.name&&(item.passer||item.note),item.id);
    assert.ok(item.shops.length||item.note,item.id);
    for(const [shop,url] of item.shops){assert.ok(shop);assert.equal(new URL(url).protocol,"https:",item.id)}
    assert.doesNotMatch(`${item.name} ${item.passer||""} ${item.note||""}`,/\bkr\b|€/,item.id);
    if(item.link)assert.ok(DIVE_PARTS.includes(item.link.href.match(/^#\/dykking\/([a-z]+)/)[1]),item.link.href);
  }
});
test("the parts that light up are in the model",()=>{
  for(const guide of GUIDES)for(const step of guide.steps){
    const parts=new Set((step.model||guide.model).split("+").flatMap(name=>[...nodes(name)]));
    for(const name of [...step.glow||[],...(Array.isArray(step.have)?step.have:[]),...Object.keys(step.off||{})])assert.ok(parts.has(name)||name==="prev",`${step.id}: ${name}`);
  }
});
test("each tab is written out, and the list can be copied as text",()=>{
  for(const tab of TABS)assert.match(pageHTML(tab.id),new RegExp(tab.items[0].name.slice(0,12).replace(/[()]/g,"\\$&")));
  assert.match(listText(["mk25"]),/10\.750\.045.*https:/);
});
