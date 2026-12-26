import test from "node:test";
import assert from "node:assert/strict";
import {diveSiteParking,filterDiveFeatures} from "../src/diverse/dive-core.js";
import {diveMarkerHTML} from "../src/diverse/dive-marker-icons.js";

const site=(Adkomst,Notater="")=>({properties:{ID:"X1",Navn:"Test",Adkomst,Notater}});

test("shore dives show the parking the source mentions",()=>{
  assert.deepEqual(diveSiteParking(site("fra land; Parkering: ved kaien")),{status:"known",text:"Ved kaien"});
  assert.deepEqual(diveSiteParking(site("Fra land; Parkering: Ja")),{status:"known",text:""});
  assert.equal(diveSiteParking(site("Landdykk; ca. 1 km å gå fra parkering")).text,"Ca. 1 km å gå fra parkering");
});

test("no parking claim for boat dives or silent sources",()=>{
  assert.equal(diveSiteParking(site("båt nødvendig; Parkering: Ved klubben")),null);
  assert.equal(diveSiteParking(site("Landdykk")),null);
  assert.equal(diveSiteParking(site("Fra land; Parkering: nei")),null);
});

test("a ban or an ask-first note wins over a yes",()=>{
  for(const item of [site("lett, med bil; Parkering: 50 meter fra stranden","Det er ikke lenger lov å parkere ved stedet."),site("Land; Parkering: privat område, så spør eier")]){
    assert.equal(diveSiteParking(item).status,"limited");
    assert.doesNotMatch(diveMarkerHTML(item),/dive-pin-park/);
    assert.equal(filterDiveFeatures([item],{parking:"known"}).length,0);
  }
});

test("known parking is marked on the pin and can be filtered",()=>{
  const list=[site("Fra land; Parkering: Ja"),site("Landdykk")];
  assert.match(diveMarkerHTML(list[0]),/dive-pin-park/);
  assert.doesNotMatch(diveMarkerHTML(list[1]),/dive-pin-park/);
  assert.equal(filterDiveFeatures(list,{parking:"known"}).length,1);
});
