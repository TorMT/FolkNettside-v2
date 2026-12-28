import test from "node:test";
import assert from "node:assert/strict";
import {MODELS,SECONDS,BRANDS,selectorHTML,storedModel,storeModel,storedSecond,storeSecond} from "../src/dykking/service-modeller.js";
import {guidesFor,guideHTML,pageHTML} from "../src/dykking/service.js";

test("every registered stage has a brand, and the picker groups them by it",()=>{
  for(const item of [...Object.values(MODELS),...Object.values(SECONDS)])assert.ok(BRANDS.includes(item.brand),item.name);
  const html=selectorHTML(storedModel(),storedSecond());
  for(const [map,kind] of [[MODELS,"model"],[SECONDS,"second"]])for(const id in map)assert.equal(html.split(`data-${kind}="${id}"`).length,2,id);
  for(const brand of BRANDS)assert.equal(html.includes(`, ${brand}"`),[...Object.values(MODELS),...Object.values(SECONDS)].some(item=>item.brand===brand),brand);
});

test("a choice is kept, also when storage is refused, and an unknown one is not",()=>{
  storeModel("tek3");assert.equal(storedModel(),"tek3");
  storeModel("dst");storeSecond("xtx50");
  assert.equal(storedSecond(),"xtx50");
  for(const id of ["nothing","constructor"]){storeModel(id);assert.equal(storedModel(),"dst");storeSecond(id);assert.equal(storedSecond(),"xtx50")}
  storeModel("dst");storeSecond("xtx50");
});

test("every combination renders without holes",()=>{
  assert.doesNotMatch(pageHTML(),/undefined|NaN|\[object/);
  for(const model in MODELS)for(const second in SECONDS)for(const guide of guidesFor(model,second))
    assert.doesNotMatch(guideHTML(guide),/undefined|NaN|\[object/,`${model} ${second} ${guide.id}`);
});
