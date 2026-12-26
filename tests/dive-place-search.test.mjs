import test from "node:test";
import assert from "node:assert/strict";
import {divePlaceSuggestions,filterDiveFeatures} from "../src/diverse/dive-core.js";
const site=(ID,p)=>({type:"Feature",geometry:{type:"Point",coordinates:[10,63]},properties:{ID,Navn:ID,Land:"Norge",...p}});
const sites=[
  site("a",{Fylke:"Nordland",Kommune:"V\u00e5gan"}),site("b",{Fylke:"Nordland",Kommune:"Her\u00f8y"}),
  site("c",{Fylke:"M\u00f8re og Romsdal",Kommune:"Her\u00f8y",Kategori:"Vrak"}),site("d",{Fylke:"Tr\u00f8ndelag",Kommune:"Trondheim"}),
  site("e",{Fylke:"Oslo",Kommune:"Oslo"}),site("f",{"Omr\u00e5de":"Vestlandet"}),site("g",{Land:"Egypt","Omr\u00e5de":"Dahab"})
];
const names=query=>divePlaceSuggestions(sites,query).map(row=>`${row.kind}:${row.name}:${row.count}`);
const ids=extra=>filterDiveFeatures(sites,extra).map(f=>f.properties.ID).join("");
test("typing a place suggests countries, parts, counties, districts and towns",()=>{
  assert.deepEqual(names("trondelag"),["county:Tr\u00f8ndelag:1"]);
  assert.deepEqual(names("lofoten"),["district:Lofoten:1"]);
  assert.deepEqual(names("egy"),["country:Egypt:1"]);
  assert.deepEqual(names("oslo"),["county:Oslo:1"],"the county and the town are one row");
  assert.deepEqual(names("t"),[]);
});
test("a suggestion's region selects exactly its sites, also where two towns share a name",()=>{
  for(const [query,expected] of [["vestlandet","cf"],["helgeland","b"],["sunnm\u00f8re","c"],["lofoten","a"]]){
    const [row]=divePlaceSuggestions(sites,query);
    assert.equal(ids({country:row.country,region:row.region}),expected,query);
    assert.equal(row.count,expected.length);
  }
  assert.equal(divePlaceSuggestions(sites,"her\u00f8y").length,2);
});
test("free text takes words in any order and without Norwegian letters",()=>{
  assert.equal(ids({query:"heroy vrak"}),"c");
  assert.equal(ids({query:"Her\u00f8y, Nordland"}),"b");
  assert.equal(ids({query:"lofoten"}),"a");
});
