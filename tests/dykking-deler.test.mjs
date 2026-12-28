import test from "node:test";
import assert from "node:assert/strict";
import {PARTS,NO_SHOP,SERVICE_PARTS,dealersHTML} from "../src/dykking/deler.js";
import {GUIDES,guideHTML} from "../src/dykking/drakt.js";

test("every part a dry suit step names has a shop, or is said to have none",()=>{
  for(const step of GUIDES.flatMap(guide=>guide.steps))assert.ok(PARTS[step.parts]||NO_SHOP[step.parts],`${step.id}: ${step.parts}`);
  for(const key of Object.values(SERVICE_PARTS).flat())assert.ok(PARTS[key],key);
});
test("shops are https links, without prices",()=>{
  for(const [key,part] of Object.entries(PARTS)){
    assert.ok(part.shops.length,key);
    for(const [shop,url] of part.shops){assert.ok(shop);assert.equal(new URL(url).protocol,"https:",key)}
    assert.doesNotMatch(`${part.name} ${part.note||""}`,/\bkr\b|€/,key);
  }
});
test("the section is shown once in a guide with parts",()=>{
  assert.equal(guideHTML(GUIDES.find(guide=>guide.steps.some(step=>step.parts==="draktlim"))).split("Hvor du får delene").length,2);
  assert.equal(dealersHTML([]),"");
});
