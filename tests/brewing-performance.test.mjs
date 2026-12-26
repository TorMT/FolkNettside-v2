import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const dir=new URL("../src/diverse/brewing/legacy/",import.meta.url);
function load(){
  const window={};
  for(const name of ["hydrometer-filter.js","hydrometer-intelligence.js","hydrometer-render.js"])
    vm.runInNewContext(readFileSync(new URL(name,dir),"utf8"),{window,Intl});
  return window;
}
// One reading each 20 minutes, falling gravity, noise, single spikes and short stretches of nonsense.
function series(count,seed,jitter){
  let x=seed;const random=()=>(x=(x*16807)%2147483647)/2147483647,start=Date.parse("2026-10-27T00:00:00Z");
  return Array.from({length:count},(_,i)=>{
    let gravity=1248.6-230.17*(1-Math.exp(-3*i/count))/(1-Math.exp(-3))+(random()-.5)*4;
    if(random()<.02)gravity+=(random()<.5?-1:1)*(40+random()*200);
    if(i%170>164)gravity=990+random()*5;
    return {createdOn:new Date(start+i*20*60e3+(jitter?Math.floor(random()*3600e3)-1800e3:0)).toISOString(),
      gravity:Math.round(gravity*100)/100,temperature:18+Math.sin(i/90)*2+random()*.4};
  });
}

test("the faster outlier filter removes exactly the readings the old one removed",()=>{
  // Indexes computed with the filter as it was before it was made linear.
  const expected=[
    [3,false,[5,130,165,166,167,168,169,185,186,187,188,189,190,229,230,266,331,332,333,335,336,337,338,339,395,396]],
    [5,true,[156,158,160,165,166,167,168,169,198,267,293,297,298,300,325,335,336,337,339,349,350,351,353,373]]
  ];
  const filter=load().BrewingHydrometerFilter;
  for(const [seed,jitter,dropped] of expected){
    const rows=series(400,seed,jitter),kept=new Set(filter.filterDisplayHistory(rows));
    assert.deepEqual(rows.map((row,i)=>kept.has(row)?-1:i).filter(i=>i>=0),dropped);
  }
});

test("two months of readings are analysed in well under the time that froze the page",()=>{
  const api=load(),history=series(4300,9,false),started=performance.now();
  const analysis=api.BrewingHydrometerRender.buildAnalysis({id:"d",name:"IPA",history},{days:"max"});
  assert.ok(analysis.rows.length>3900);
  // The old code took about 40 seconds. The limit is generous so that a busy machine does not fail.
  assert.ok(performance.now()-started<8000);
});

test("the date filter uses date fields, which is the format the filter reads",()=>{
  const page=readFileSync(new URL("../src/diverse/brewing-page.js",import.meta.url),"utf8");
  assert.match(page,/id="fromDateInput" type="date"/);
  assert.match(page,/id="toDateInput" type="date"/);
});
