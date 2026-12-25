import test from "node:test";
import assert from "node:assert/strict";
import {parseDiveWind,fetchDiveWind,diveConditionsUrl,diveRestrictionUrl,fetchDiveConditions,fetchDiveRestrictions,parseDiveConditions} from "../src/diverse/dive-conditions.js";
import {diveFeatureWildlife,normalizeWildlife} from "../src/diverse/dive-core.js";

const site=(lat=63.451631,lon=10.200398,Land="Norge")=>({geometry:{type:"Point",coordinates:[lon,lat]},properties:{Land,Lat:lat,Lon:lon}});
const now=Date.parse("2026-12-25T16:20:00Z");
const step=(time,temp)=>({time,data:{instant:{details:{sea_water_temperature:temp,sea_water_speed:0.1,sea_surface_wave_height:0.2}}}});

test("MET is asked with at most four decimals and only in its area",()=>{
  assert.match(diveConditionsUrl(site()),/lat=63\.4516&lon=10\.2003$/);
  assert.equal(diveConditionsUrl(site(12,121,"Philippines")),null);
  assert.equal(diveConditionsUrl({properties:{},geometry:null}),null);
});
test("only the next 24 hours count, so a coarser later model is ignored",()=>{
  const data={properties:{meta:{updated_at:"x"},timeseries:[step("2026-12-25T10:00:00Z",9),step("2026-12-25T16:00:00Z",4.8),step("2026-12-26T06:00:00Z",4.7),step("2026-12-30T01:00:00Z",8)]}};
  assert.deepEqual(parseDiveConditions(data,now).temperature,{now:4.8,min:4.7,max:4.8});
  assert.equal(parseDiveConditions({properties:{timeseries:[]}},now),null);
});
test("a point outside the sea model is not an error, but a server fault is",async()=>{
  assert.equal(await fetchDiveConditions(site(),async()=>({ok:false,status:422}),now),null);
  await assert.rejects(fetchDiveConditions(site(),async()=>({ok:false,status:503}),now),/503/);
});
test("access bans are looked up in Norway only, with safe links",async()=>{
  assert.equal(diveRestrictionUrl(site(12,121,"Philippines")),null);
  assert.match(diveRestrictionUrl(site()),/distance=100/);
  const list=await fetchDiveRestrictions(site(),async()=>({ok:true,json:async()=>({features:[{attributes:{navn:"A",restriksjoner_beskrivelse:"Ferdselsforbud (15.4-31.7)",faktaark:"javascript:alert(1)"}}]})}));
  assert.equal(list[0].rule,"Ferdselsforbud (15.4-31.7)");assert.equal(list[0].link,null);
});
test("an ArcGIS error sent as HTTP 200 never reads as no ban",async()=>{
  await assert.rejects(fetchDiveRestrictions(site(),async()=>({ok:true,json:async()=>({error:{code:400}})})),/failed/);
});
test("wildlife names are merged and stray remarks dropped",()=>{
  assert.equal(normalizeWildlife("krabber"),"krabbe");assert.equal(normalizeWildlife("+ arter nakensnegler"),"nakensnegl");
  assert.equal(normalizeWildlife("nakensnegler (15–25 m)"),"nakensnegl");assert.equal(normalizeWildlife("sommer: makrell"),"makrell");
  assert.equal(normalizeWildlife("hummer noen ganger"),"hummer");assert.equal(normalizeWildlife("sjøstjerner"),"sjøstjerne");assert.equal(normalizeWildlife("dødmannshånd"),"dødningehånd");
  for(const junk of ["bygget 1925","Frakteskip","rød","ved mistet ruse","fisk"])assert.equal(normalizeWildlife(junk),null,junk);
  assert.equal(normalizeWildlife("rød solstjerne"),"rød solstjerne");
  assert.deepEqual(diveFeatureWildlife({properties:{Observert_dyreliv:"krabbe; krabber; torsk"}}),["krabbe","torsk"]);
});

test("wind names the side it comes from and the strongest hour within a day",()=>{
  const now=Date.parse("2026-12-25T17:30:00Z"),step=(time,wind_speed,wind_from_direction)=>({time,data:{instant:{details:{wind_speed,wind_from_direction}}}});
  const wind=parseDiveWind({properties:{timeseries:[step("2026-12-25T17:00:00Z",4.2,191),step("2026-12-25T20:00:00Z",5.2,340),step("2026-12-27T20:00:00Z",20,90)]}},now);
  assert.equal(wind.now.from,"S");assert.deepEqual([wind.strongest.speed,wind.strongest.from],[5.2,"N"]);
  assert.equal(parseDiveWind({}),null);
});
test("a failed wind lookup is an error, not calm weather",async()=>{
  const site={geometry:{type:"Point",coordinates:[10.2,63.45]},properties:{Land:"Norge"}};
  await assert.rejects(fetchDiveWind(site,async url=>{assert.match(url,/locationforecast\/2\.0\/compact\?lat=63\.45&lon=10\.2$/);return {ok:false,status:503}}),/503/);
});
