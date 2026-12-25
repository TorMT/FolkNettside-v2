import test from "node:test";
import assert from "node:assert/strict";
import {diveDaylight,diveParkingRequests,diveShareUrl,diveTideUrl,fetchDiveParking,parseDiveTide,readDiveFavourites,toggleDiveFavourite} from "../src/diverse/dive-logistics.js";
import {diveFeatureEntry,filterDiveFeatures} from "../src/diverse/dive-core.js";

const site=(lat=63.44909,lon=10.428933,Land="Norge")=>({geometry:{type:"Point",coordinates:[lon,lat]},properties:{ID:"T",Land,Lat:lat,Lon:lon}});
const lot=(id,wkt,egenskaper=[])=>({id,egenskaper,lokasjon:{geometri:{wkt},adresser:[{navn:"Ladebekken"}]}});

test("parking is read as latitude longitude, cut at the radius and sorted",async()=>{
  const requests=diveParkingRequests(site());
  assert.equal(requests.length,2);assert.match(requests[0].url,/kartutsnitt=10\.\d+,63\.\d+,10\.\d+,63\.\d+&srid=4326/);
  const list=await fetchDiveParking(site(),async url=>({ok:true,json:async()=>({objekter:url.includes("/43?")?[
    lot(1,"POINT Z (63.44319649 10.42780443 3.1)",[{navn:"Type",verdi:"Parkering langs kjørebane"},{navn:"Antall parkeringsplasser små kjt.",verdi:3}]),
    lot(2,"POINT Z (63.4495 10.4289 1)"),lot(3,"POINT Z (63.5 10.4 1)"),lot(4,"")]:[]})}));
  assert.deepEqual(list.map(item=>item.id),["43-2","43-1"]);
  assert.equal(list[1].spaces,3);assert.ok(Math.abs(list[1].distance-658)<15,String(list[1].distance));
  assert.deepEqual(diveParkingRequests(site(12,121,"Philippines")),[]);
});
test("a failed or unreadable parking answer never reads as no parking",async()=>{
  await assert.rejects(fetchDiveParking(site(),async()=>({ok:false,status:500})),/500/);
  await assert.rejects(fetchDiveParking(site(),async()=>({ok:true,json:async()=>({melding:"feil"})})),/not understood/);
});
test("tide table is parsed and only offered in Norway",()=>{
  const rows=parseDiveTide('<data><waterlevel value="315.8" time="2026-12-25T23:52:00+00:00" flag="high"/><waterlevel value="63.8" time="2026-12-26T05:56:00+00:00" flag="low"/></data>');
  assert.deepEqual(rows[0],{time:Date.parse("2026-12-25T23:52:00Z"),level:316,high:true});assert.equal(rows[1].high,false);
  assert.equal(diveTideUrl(site(12,121,"Philippines")),null);
  const lake=site();lake.properties.Innland_km=5.5;assert.equal(diveTideUrl(lake),null);
});
test("daylight handles Trondheim in winter and polar night",()=>{
  const sun=diveDaylight({lat:63.43,lon:10.4},Date.parse("2026-12-25T12:00:00Z"));
  const minutes=time=>{const d=new Date(time);return d.getUTCHours()*60+d.getUTCMinutes()};
  assert.ok(Math.abs(minutes(sun.sunrise)-(9*60+2))<10,new Date(sun.sunrise).toISOString());
  assert.ok(Math.abs(minutes(sun.sunset)-(13*60+34))<10,new Date(sun.sunset).toISOString());
  assert.equal(diveDaylight({lat:70,lon:20},Date.parse("2026-12-25T12:00:00Z")).state,"dark");
  assert.equal(diveDaylight({lat:70,lon:20},Date.parse("2026-06-21T12:00:00Z")).state,"light");
});
test("saved sites survive a broken store and drive the filter",()=>{
  const map=new Map(),storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
  const saved=toggleDiveFavourite(storage,"T");
  assert.ok(readDiveFavourites(storage).has("T"));
  assert.equal(filterDiveFeatures([site()],{savedOnly:true,saved}).length,1);
  assert.equal(filterDiveFeatures([site()],{savedOnly:true,saved:toggleDiveFavourite(storage,"T")}).length,0);
  assert.equal(readDiveFavourites({getItem:()=>"{"}).size,0);
});
test("shore and boat come from the source text, unknown stays unknown",()=>{
  const entry=(Adkomst,Kategori="Naturdykk")=>diveFeatureEntry({properties:{Adkomst,Kategori}});
  assert.deepEqual(entry("Båt"),{shore:false,boat:true});assert.deepEqual(entry("Bil. Parkering ca. 100 m fra sjøen"),{shore:true,boat:false});
  assert.deepEqual(entry("båt nødvendig; Parkering: Ved kaien"),{shore:false,boat:true});assert.deepEqual(entry("enkel; Parkering: i småbåthavnen"),{shore:false,boat:false});
  assert.equal(entry("Bil","Vrak - ubåt").boat,false);
  assert.deepEqual(entry(null),{shore:false,boat:false});assert.equal(entry(null,"Natur/landdykk").shore,true);
});
test("shared links point at one site and keep no other query",()=>{
  assert.equal(diveShareUrl("NO0123","https://tormt.github.io/FolkNettside-v2/?ny=1#/diverse/diving"),"https://tormt.github.io/FolkNettside-v2/?dive=NO0123#/diverse/diving");
});
