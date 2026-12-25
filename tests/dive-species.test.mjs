import test from "node:test";
import assert from "node:assert/strict";
import {diveFindDepths,diveSpeciesRequests,fetchDiveSpecies,groupDiveSpecies} from "../src/diverse/dive-species.js";

const site={type:"Feature",geometry:{type:"Point",coordinates:[10.319,63.4507]},properties:{ID:"T1",Navn:"Test",Lat:63.4507,Lon:10.319}};
const rec=(species,speciesKey,extra={})=>({species,speciesKey,eventDate:"2023-01-14",...extra});
const reply=results=>({ok:true,json:async()=>({results,endOfRecords:true})});

test("requests are limited to the site, marine groups and one page each",()=>{
  const urls=diveSpeciesRequests(site,500).map(url=>new URL(url));
  assert.equal(urls.length,2);
  for(const url of urls){
    assert.equal(url.hostname,"api.gbif.org");
    assert.equal(url.searchParams.get("geoDistance"),"63.4507,10.319,500m");
    assert.equal(url.searchParams.get("limit"),"300");
    assert.ok(url.searchParams.getAll("taxonKey").length>5);
  }
  assert.deepEqual(diveSpeciesRequests({properties:{},geometry:null},500),[]);
});
test("records are grouped, named in Norwegian and dated by the newest find",()=>{
  const list=groupDiveSpecies([rec("Gadus morhua",1),rec("Gadus morhua",1,{eventDate:"2025-06-01T10:00"}),rec("Protanthea simplex",2)]);
  assert.deepEqual(list[0],{key:1,name:"Gadus morhua",norwegian:"torsk",count:2,lastYear:2025});
  assert.equal(list.length,2);
});
test("land animals, vague positions, absences and vulnerable corals are left out",()=>{
  assert.deepEqual(groupDiveSpecies([
    rec("Arion ater",3,{order:"Stylommatophora"}),rec("Gadus morhua",1,{coordinateUncertaintyInMeters:5000}),
    rec("Gadus morhua",1,{occurrenceStatus:"ABSENT"}),rec("Desmophyllum pertusum",4),rec("",5),rec("Bad key","x")]),[]);
});
test("the wide radius is only used when nothing is close",async()=>{
  const seen=[];
  const near=await fetchDiveSpecies(site,async url=>{seen.push(url);return reply([rec("Gadus morhua",1)])});
  assert.equal(near.radius,500);assert.equal(seen.length,2);
  const wide=await fetchDiveSpecies(site,async url=>reply(url.includes("1500m")?[rec("Gadus morhua",1)]:[]));
  assert.equal(wide.radius,1500);assert.equal(wide.species.length,1);
});
test("a failed lookup is reported, never shown as no species",async()=>{
  await assert.rejects(fetchDiveSpecies(site,async()=>({ok:false,status:503})),/503/);
});
test("depths noted on finds need three trustworthy records",()=>{
  const at=(depth,extra={})=>rec("Gadus morhua",1,{depth,...extra});
  assert.deepEqual(diveFindDepths([at(5),at(25.5),at(12),at(0),at(400),at(60,{coordinateUncertaintyInMeters:5000}),at(undefined)]),{count:3,min:5,max:25.5});
  assert.equal(diveFindDepths([at(5),at(12)]),null);
});
