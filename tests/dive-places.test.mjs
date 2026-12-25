import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadDiveCatalog} from "../src/diverse/dive-catalog.js";
import {diveFeatureCountry,diveFeaturePoint,diveNeighbours,divePlaceLabel,filterDiveFeatures} from "../src/diverse/dive-core.js";

const {features}=await loadDiveCatalog("./data/diving/trondheim-sites.geojson",async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(`../${url}`,import.meta.url),"utf8"))}));
const norway=features.filter(feature=>diveFeatureCountry(feature)==="Norge");
const byId=id=>features.find(feature=>feature.properties.ID===id);

test("every mapped Norwegian site has a county (else run scripts/assign_norwegian_places.py)",()=>{
  assert.deepEqual(norway.filter(feature=>diveFeaturePoint(feature)&&!feature.properties.Fylke).map(feature=>feature.properties.ID),[]);
  assert.equal(divePlaceLabel(byId("D003")),"Trondheim, Trøndelag");
});
test("county and municipality filters agree, and area names still work",()=>{
  const county=filterDiveFeatures(features,{country:"Norge",region:"f:Trøndelag"}),town=filterDiveFeatures(features,{country:"Norge",region:"k:Trøndelag|Trondheim"});
  assert.ok(county.length>town.length&&town.length>20);
  assert.ok(town.every(feature=>county.includes(feature)));
  assert.ok(filterDiveFeatures(features,{region:"Byneset / Flakk"}).length>0);
  assert.ok(filterDiveFeatures(features,{query:"Tjøme"}).length>0);
});
test("reviewed duplicates are one site and keep the other name and ID",()=>{
  const ju=byId("NO0330");
  assert.equal(byId("DK0176"),undefined);
  assert.ok(ju.properties.Andre_ID.includes("DK0176"));
  assert.ok(byId("NO0434")&&byId("NO0783"),"a site and the wreck beside it stay apart");
});
test("country spellings are unified and test entries are gone",()=>{
  const names=new Set(features.map(diveFeatureCountry));
  for(const name of ["USA","Türkiye","Curacao","Ukjent","Antigua and Barbuda"])assert.ok(!names.has(name),name);
  for(const id of ["OD00015","OD00990","OD01238","OD02775"])assert.equal(byId(id),undefined);
  assert.equal(diveFeatureCountry(byId("DK0022")),"Greece");
  assert.equal(diveFeaturePoint(byId("D027")),null);
  assert.equal(byId("LC187").properties.Kommune,"Færder");
  assert.ok(byId("NO0330").properties.Innland_km>1&&!byId("D003").properties.Innland_km);
  assert.ok(!norway.some(feature=>["Hábmer","Dielddanuorri"].includes(feature.properties.Kommune)));
});
test("neighbours are sorted, limited and never the site itself",()=>{
  const near=diveNeighbours(byId("D003"),features);
  assert.ok(near.length>0&&near.length<=5);
  assert.ok(near.every((item,i)=>item.feature.properties.ID!=="D003"&&item.km<=10&&(!i||item.km>=near[i-1].km)));
  assert.deepEqual(diveNeighbours(byId("D027"),features),[]);
});
test("sites from divers' species records have a licence, a GBIF link, a note and no person",()=>{
  const sites=filterDiveFeatures(features,{source:"gbif"});
  assert.ok(sites.length>=48);
  for(const {properties:p} of sites){
    assert.match(p.Lisens,/^CC BY(-NC)? 4\.0$/);assert.ok(p.Notater);
    assert.ok(p.source_urls.some(url=>/^https:\/\/www\.gbif\.org\/occurrence\/\d+$/.test(url)));
    assert.equal(p.recordedBy,undefined);
  }
  assert.match(byId("GB018").properties.Strøm_fare_forbehold,/strømstille/);
});
