import test from "node:test";
import assert from "node:assert/strict";
import {pickDiveLanguage} from "../src/diverse/dive-i18n.js";
import {calmestDiveWindow,diveForecastHours,parseDiveConditions,parseDiveWind} from "../src/diverse/dive-conditions.js";
import {diveCorrectionUrl,divePositionText} from "../src/diverse/dive-logistics.js";
import {diveFeaturesGPX} from "../src/diverse/dive-export.js";
import {addDiveEntry,createDiveEntry,diveLogStats,newDiveLog,visibleDiveEntries} from "../src/diverse/dive-log-model.js";

test("the browser decides the language and a choice on the page wins",()=>{
  assert.equal(pickDiveLanguage(null,["nb-NO","en-US"]),"no");
  assert.equal(pickDiveLanguage(null,["sv-SE"]),"no");
  assert.equal(pickDiveLanguage(null,["de-DE","en"]),"en");
  assert.equal(pickDiveLanguage(null,["fr"]),"en");
  assert.equal(pickDiveLanguage("no",["en"]),"no");
  assert.equal(pickDiveLanguage("<x>",["en"]),"en");
});
test("the calmest window is three light hours in a row with the least wind and waves",()=>{
  const now=Date.parse("2026-12-25T08:00:00Z"),at=(hour,details)=>({time:new Date(now+hour*36e5).toISOString(),data:{instant:{details}}});
  const wind=[9,8,2,2,2,1,1,1],series=details=>({properties:{meta:{},timeseries:wind.map((speed,i)=>at(i,details(speed,i)))}});
  const hours=diveForecastHours(parseDiveConditions(series(()=>({sea_surface_wave_height:.3})),now).hours,parseDiveWind(series(speed=>({wind_speed:speed,wind_from_direction:0})),now).hours);
  assert.equal(hours.length,8);assert.deepEqual([hours[2].wind,hours[2].waves],[2,.3]);
  const best=calmestDiveWindow(hours,time=>time<=now+5*36e5);
  assert.deepEqual([best.from,best.to,best.wind,best.waves],[now+2*36e5,now+5*36e5,2,.3]);
  assert.equal(calmestDiveWindow(hours,()=>false),null);
  assert.equal(calmestDiveWindow(hours.filter((row,i)=>i%2),()=>true),null,"a gap is not three hours in a row");
});
test("positions read as degrees and decimal minutes, also when minutes round up",()=>{
  assert.equal(divePositionText({lat:63.451631,lon:10.200398}),"63\u00b0 27.098\u2032 N, 010\u00b0 12.024\u2032 E");
  assert.equal(divePositionText({lat:-33.9999999,lon:-5.1}),"34\u00b0 00.000\u2032 S, 005\u00b0 06.000\u2032 W");
});
test("GPX holds mapped sites only and escapes names",()=>{
  const site=(Navn,extra={},coordinates=[10,63])=>({type:"Feature",geometry:{type:"Point",coordinates},properties:{ID:"X",Navn,Dybde_max_m:20,...extra}});
  const gpx=diveFeaturesGPX([site("A & <B>"),site("Skjult",{Notater:"ikke bruk koordinatet"})]);
  assert.match(gpx,/<wpt lat="63" lon="10"><name>A &amp; &lt;B&gt;<\/name>/);assert.match(gpx,/20 m/);
  assert.equal(gpx.match(/<wpt/g).length,1);
});
test("a correction opens an issue with a link to the site",()=>{
  const url=new URL(diveCorrectionUrl({properties:{ID:"D003",Navn:"Flakk"}},"https://tormt.github.io/FolkNettside-v2/?x=1#/cv"));
  assert.equal(url.hostname,"github.com");assert.match(url.searchParams.get("body"),/\?dive=D003#\/diverse\/diving/);
});
test("visibility, temperature and buddy are optional and checked; old logs stay valid",()=>{
  const base={siteId:"D003",siteName:"Flakk",divedAt:"2026-10-01T10:00",maxDepthM:"18",durationMinutes:"40"};
  const plain=createDiveEntry({...base,visibilityM:"",waterTempC:" "}),full=createDiveEntry({...base,maxDepthM:"24.5",visibilityM:"0",waterTempC:"-1",buddy:" Kari "});
  assert.ok(!("visibilityM" in plain)&&!("buddy" in plain));
  assert.deepEqual([full.visibilityM,full.waterTempC,full.buddy],[0,-1,"Kari"]);
  assert.throws(()=>createDiveEntry({...base,visibilityM:"500"}));
  const rows=visibleDiveEntries(addDiveEntry(addDiveEntry(newDiveLog(),plain),full));
  assert.deepEqual(diveLogStats(rows),{dives:2,sites:1,minutes:80,deepest:24.5});
});
