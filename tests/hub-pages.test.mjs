import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {TOOL_GROUPS,searchableTools,toolsPageHTML} from "../src/tools/tools-index.js";
import {TOOL_REGISTRY} from "../src/tools/tool-registry.js";
import {DIVERSE_GROUPS,diversePageHTML} from "../src/diverse/diverse-page.js";
import {DIVERSE_MODULES} from "../src/diverse/diverse-registry.js";
import {hubHTML} from "../src/shell/hub-page.js";
import {findKok,resultsHTML} from "../src/courses/kok-finder.js";
import {mergeKokSources,validateDiverseCatalog} from "../src/diverse/study-catalog-core.js";
import {buildSearchIndex,searchIndex} from "../src/search/search-index.js";
import {proffAllows} from "../src/shell/proff.js";

test("every tool and every Diverse module can be reached from its overview page",()=>{
  const routes=TOOL_GROUPS.flatMap(group=>group.items.map(item=>item.route));
  assert.equal(new Set(routes).size,routes.length);
  for(const tool of TOOL_REGISTRY)assert.ok(routes.includes(tool.route),tool.id);
  const html=toolsPageHTML();
  for(const route of routes)assert.ok(html.includes(`href="#${route}"`),route);
  assert.match(html,/pyview\.html/,"Python is not fully moved, so its old version stays linked");
  const ids=DIVERSE_GROUPS.flatMap(group=>group.items.map(item=>item.id));
  assert.deepEqual([...ids].sort(),DIVERSE_MODULES.map(item=>item.id).sort());
  const diverse=diversePageHTML();
  for(const item of DIVERSE_GROUPS.flatMap(group=>group.items))assert.ok(diverse.includes(`href="${item.route?"#"+item.route:item.href}"`),item.id);
});

test("/proff gets the tools it may show and no old NTNU pages",()=>{
  const html=toolsPageHTML({allows:proffAllows});
  assert.doesNotMatch(html,/ntnu\.no|vault|theme-studio/);
  assert.ok(searchableTools(proffAllows).every(item=>proffAllows(item.route)));
});

test("tools are found by Norwegian and English words",()=>{
  const index=buildSearchIndex({tools:searchableTools()});
  for(const [query,route] of [["termodynamikk","/tools/coolprop"],["coolprop","/tools/coolprop"],["kisssoft","/engineering/kisssoft"],["periodic","/tools/periodic"],["hydro","/engineering/hydro"]])
    assert.ok(searchIndex(index,query).some(item=>item.route===route),query);
});

test("overview pages escape text and drop unsafe links",()=>{
  const html=hubHTML({title:"<b>",groups:[{name:"<i>",items:[{title:"<script>",text:"x",route:"/ok"},{title:"y",text:"",href:"javascript:alert(1)"}]}]});
  assert.doesNotMatch(html,/<b>|<i>|<script>|javascript:/);
});

test("Finn kok i emnet finds own courses first, then folk pages that mention the course",()=>{
  const read=name=>JSON.parse(readFileSync(new URL(`../data/diverse/${name}.json`,import.meta.url),"utf8"));
  const sites=mergeKokSources(validateDiverseCatalog(read("kok-sites"),"kok"),read("kok-perrur"),read("kok-ntnu")).items;
  const semesters=[{id:5,label:"Semester 5",courses:[{code:"Marin-Dynamikk",title:"Marin dynamikk"}]}];
  assert.equal(findKok({query:"marin dynamikk",semesters,sites})[0].route,"/courses/5/Marin-Dynamikk");
  assert.ok(findKok({query:"kj2222",semesters,sites}).some(item=>/eivinhub/.test(item.href)));
  assert.deepEqual(findKok({query:" ",semesters,sites}),[]);
  assert.ok(findKok({query:"kjemi",sites,limit:5}).length<=5);
  assert.doesNotMatch(resultsHTML([{title:"<b>",text:"<i>",href:"https://folk.ntnu.no/x/"}]),/<b>|<i>/);
});
