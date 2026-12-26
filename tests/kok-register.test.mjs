import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {filterKokSites,folkUsername,mergeKokSources,validateDiverseCatalog} from "../src/diverse/study-catalog-core.js";
const read=name=>JSON.parse(readFileSync(new URL("../data/diverse/"+name,import.meta.url),"utf8"));
const base=validateDiverseCatalog(read("kok-sites.json"),"kok"),perrur=read("kok-perrur.json"),register=read("kok-ntnu.json");
const merged=mergeKokSources(base,perrur,register).items;
const find=name=>merged.find(x=>folkUsername(x.url)===name);

// This file also runs in the monthly sync, so it must not pin values from perrur's list.
test("every row from all three sources appears once",()=>{
  const names=merged.map(x=>folkUsername(x.url));
  assert.equal(new Set(names).size,names.length);
  for(const item of base.items)assert.ok(names.includes(folkUsername(item.url)));
  for(const item of [...perrur.items,...register.items])assert.ok(names.includes(item.username),item.username);
});
test("perrur's rating and class are used for the pages he lists",()=>{
  for(const row of perrur.items){
    assert.equal(find(row.username).rating,row.rating);
    assert.equal(find(row.username).cohort,row.cohort);
    if(row.status==="closed")assert.equal(find(row.username).status,"closed");
  }
});
test("study is chemistry for his rows unless the register says otherwise",()=>{
  assert.equal(find("tormt")?.study??"MTMART","MTMART");
  assert.equal(find("astrimys").study,"MTFYMA");
  assert.equal(find("haakoul").study,"MTKJ");
});
test("type and closed filters",()=>{
  assert.ok(filterKokSites(merged,{type:"fagressurs"}).every(x=>x.type==="fagressurs"));
  assert.ok(filterKokSites(merged,{status:"active"}).every(x=>x.status==="active"));
});
test("missing or odd side lists leave the original list intact",()=>{
  assert.equal(mergeKokSources(base,null,null).items.length,base.items.length);
  const bad={schemaVersion:1,items:[{username:"../x",name:"X",rating:1}]};
  assert.equal(mergeKokSources(base,bad,null).items.length,base.items.length);
  assert.equal(folkUsername("https://folk.ntnu.no.evil.org/x/"),"");
});
