import test from "node:test";
import assert from "node:assert/strict";
import {engineeringStartHTML,engineeringBarHTML,partsTableHTML,modelLabel} from "../src/engineering/workspace-shell.js";
import {MUNIN_MODEL} from "../src/engineering/munin-model.js";

test("the start page offers each vessel with only the calculations it can do",()=>{
  const html=engineeringStartHTML([{id:"fixture",name:"Example hull",analysisCapabilities:{hydro:true,structure:true,resistance:true,propulsion:true}},MUNIN_MODEL]);
  const munin=html.slice(html.indexOf('data-engineering-open="munin"'),html.indexOf('data-engineering-open="fixture"'));
  assert.ok(munin.length>0,"Munin comes before the example barge");
  assert.match(munin,/data-view="hydro"/);
  assert.doesNotMatch(munin,/data-view="structure"/);
  for(const route of ["cad","gerber","kisssoft"])assert.match(html,new RegExp('href="#/engineering/'+route+'"'));
  assert.match(html,/id="engineering-hull-file"/);
});
test("the bar marks the open calculation, and a file name cannot inject HTML",()=>{
  const bar=engineeringBarHTML({models:[{id:"local",name:'<img src=x onerror="1">'}],modelId:"local",mode:"Hydro",exportEnabled:false});
  assert.doesNotMatch(bar,/<img/);
  assert.match(bar,/data-engineering-mode="Hydro" class="active" aria-current="page"/);
  assert.match(bar,/id="engineering-export-case" disabled/);
  assert.equal(modelLabel({id:"x",name:"a"}),"a");
});
test("the list of parts shows real sizes, largest first",()=>{
  const part=(componentId,size,watertight)=>({componentId,name:componentId,watertight,bounds:{size}});
  const html=partsTableHTML({components:[part("liten",[.5,.25,.1],false),part("stor",[10,3,2],true)]});
  assert.ok(html.indexOf("stor")<html.indexOf("liten"));
  assert.match(html,/10,00 m/);assert.match(html,/0,250 m/);assert.match(html,/Åpen/);
});
