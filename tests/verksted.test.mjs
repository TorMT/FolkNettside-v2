import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {listBuilds,printFiles,itemGroup,buyItems,shoppingList,toolList,madeParts,isDone,setDone,partly,progress,
  readStore,writeStore,chooseFrom,safetyNotes,listText,mustSee,STORE_KEY} from "../src/verksted/verksted-core.js";
import {projectWorkshopRoute,renderProjectDetail} from "../src/components/project-card.js";
import {lazyRouteKeys} from "../src/shell/lazy-routes.js";

const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),"utf8"));
const projects=json("../data/projects.json"),builds=listBuilds(projects);
const data=slug=>json(`../assets/builds/${slug}/build.json`);
const entry=(slug,value)=>({build:{slug,name:slug,projectTitle:slug,several:false,status:"Ikke testet",project:slug},data:value});
const a=entry("a",{build:{buy:[{count:2,name:"Skrue M4",note:"Til lokket"},{name:"PETG-filament",note:"Ca. 1 kg"},{name:"Silikonfett"}],tools:[{name:"Loddebolt"}],
  before:[{title:"Ikke bygg denne ennå",note:"x"}]}});
const b=entry("b",{build:{buy:[{count:3,name:"skrue  M4"},{count:1,name:"PETG-filament"},{name:"PETG-filament"}],tools:[{name:"loddebolt"},{name:"Multimeter"}]}});

test("every build a project links to is listed once, with files that exist",()=>{
  const linked=new Set(JSON.stringify(projects).match(/modell=[a-z0-9-]+/g).map(text=>text.slice(7)));
  assert.deepEqual(builds.map(item=>item.slug).sort(),[...linked].sort());
  for(const item of builds)assert.ok(existsSync(new URL(`../assets/builds/${item.slug}/build.json`,import.meta.url)),item.slug);
  const dpv=builds.filter(item=>item.project==="dpv");
  assert.deepEqual(dpv.map(item=>[item.name,item.several]),[["DPV-Linje",true],["DPV-Under",true]]);
  assert.equal(builds.find(item=>item.slug==="siderkjoler").scrapped,true);
});

test("a newly imported build appears from its link alone",()=>{
  const added=listBuilds([{slug:"ny",title:"Ny ting",status:"Utkast",links:[{url:"./assets/builds/index.html?modell=ny-ting"},{url:"javascript:alert(1)"}]}]);
  assert.deepEqual(added.map(item=>[item.slug,item.name]),[["ny-ting","Ny ting"]]);
});

test("print files follow the build they name",()=>{
  const dpv=projects.find(item=>item.slug==="dpv");
  assert.deepEqual(printFiles(dpv,builds.find(item=>item.slug==="dpv-linje"),builds).map(file=>file.href),["./assets/demos/dpv/dpv-linje-l1-3-print.zip"]);
  assert.deepEqual(printFiles(dpv,builds.find(item=>item.slug==="dpv"),builds).map(file=>file.href),["./assets/demos/dpv/dpv-under-a8-4-print.zip"]);
});

test("equal things are merged only when both are counted or both are not",()=>{
  const rows=shoppingList([a,b]).flatMap(group=>group.rows);
  const screws=rows.filter(row=>/skrue/i.test(row.name));
  assert.equal(screws.length,1);assert.equal(screws[0].count,5);
  assert.deepEqual(screws[0].sources.map(source=>[source.build,source.count]),[["a",2],["b",3]]);
  const filament=rows.filter(row=>row.name==="PETG-filament");
  assert.deepEqual(filament.map(row=>[row.count,row.sources.length]).sort(),[[1,1],[null,2]].sort());
  assert.deepEqual(toolList([a,b]).map(row=>row.name),["Loddebolt","Multimeter"]);
});

test("model parts with a shop name are bought too, without doubling the list",()=>{
  const items=buyItems({build:{buy:[{name:"Ventil"}]},bodies:[{bought:true,designation:"Ventil"},{bought:true,designation:"Fjær. Ca. 20 kr (estimat), Biltema"},
    {bought:true,designation:"Fjær. Ca. 20 kr (estimat), Biltema"},{bought:true,designation:""},{bought:true,label:"Bare tegnet"},{bought:false,designation:"Lages"},
    {bought:true,designation:"ETT sett hylle"}]});
  assert.deepEqual(items.map(item=>[item.name,item.count,item.note]),[["Ventil",undefined,undefined],["Fjær",2,"Ca. 20 kr (estimat), Biltema"],["ETT sett hylle",undefined,undefined]]);
  const radio=buyItems(data("dryppvanning-radioboks"));
  assert.ok(radio.some(item=>/kuleventil/i.test(item.name)&&item.count===2));
});

test("sorting into groups",()=>{
  for(const [name,group] of [["Skrue M4 × 12 A4","Skruer og festemidler"],["O-ring 40 x 3 NBR","Tetning, lim og kjemi"],["PETG-filament","Filament"],
    ["Celle Molicel P45B 21700","Elektronikk og strøm"],["Silikonledning 26 AWG","Elektronikk og strøm"],["Aluminiumsprofil 40×40","Materialer og deler"],
    ["Trykkregulator 0–4 bar","Pneumatikk"],["Løs is","Annet"]])assert.equal(itemGroup(name),group,name);
});

test("made parts stand under the step that makes them",()=>{
  const groups=madeParts({build:{slug:"dpv-linje"},data:data("dpv-linje")});
  assert.equal(groups[0].title,"Kapp røret til 415 mm");
  assert.equal(groups[0].rows[0].how,"Kappet og boret");assert.equal(groups[0].rows[0].material,"PP");
  const made=data("dpv-linje").bodies.filter(body=>!body.bought&&body.made&&body.designation!=="").length;
  assert.equal(groups.flatMap(group=>group.rows).reduce((sum,row)=>sum+row.count,0),made);
});

test("ticks are kept per build, so adding a build does not tick its share",()=>{
  const done=new Set(),screws=list=>shoppingList(list).flatMap(group=>group.rows).find(row=>/skrue/i.test(row.name));
  setDone(screws([a]),done,true);
  assert.equal(isDone(screws([a]),done),true);
  assert.equal(isDone(screws([a,b]),done),false);
  assert.deepEqual(partly(screws([a,b]),done),["a"]);
  setDone(screws([a,b]),done,true);
  assert.deepEqual(progress([screws([a,b])],done),{done:1,total:1});
  setDone(screws([a,b]),done,false);assert.equal(done.size,0);
});

test("choices are stored under a versioned key and survive bad or blocked storage",()=>{
  const map=new Map(),storage={getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)};
  assert.equal(writeStore(storage,{builds:["dpv"],done:new Set(["x"]),hide:true}),true);
  assert.equal(STORE_KEY,"folk.verksted.v1");
  assert.deepEqual(readStore(storage),{builds:["dpv"],done:new Set(["x"]),hide:true});
  map.set(STORE_KEY,"{oops");
  assert.deepEqual(readStore(storage).builds,[]);
  const blocked={getItem(){throw Error("no")},setItem(){throw Error("no")}};
  assert.deepEqual(readStore(blocked).builds,[]);assert.equal(writeStore(blocked,{builds:[],done:new Set()}),false);
});

test("alternatives are not chosen together from a project link",()=>{
  assert.deepEqual(chooseFrom(builds,["dpv-linje"],"dykkelykt"),["dykkelykt"]);
  assert.deepEqual(chooseFrom(builds,["dykkelykt"],"dpv"),[]);
  assert.deepEqual(chooseFrom(builds,["dpv","dykkelykt"],"dpv"),["dpv"]);
  assert.deepEqual(chooseFrom(builds,["dpv"],"finnes-ikke"),["dpv"]);
});

test("warnings follow the build",()=>{
  assert.equal(safetyNotes(builds.find(item=>item.slug==="dpv"),data("dpv")).length,2);
  assert.equal(safetyNotes(builds.find(item=>item.slug==="korkemagasin"),data("korkemagasin")).length,0);
  assert.ok(data("korkemagasin-stempel").build.before.some(mustSee));
});

test("the copied list says what is not built and what is ticked",()=>{
  const done=new Set();setDone(shoppingList([a]).flatMap(group=>group.rows)[0],done,true);
  const text=listText([a],done);
  assert.match(text,/a \(Ikke testet\)\n {2}Ikke bygg denne ennå/);
  assert.match(text,/\[x\] /);assert.match(text,/\[ \] /);assert.match(text,/2 × Skrue M4\n {6}Til lokket/);
});

test("projects with something to build lead to the page; scrapped ones do not",()=>{
  assert.equal(projectWorkshopRoute(projects.find(item=>item.slug==="dykkelykt")),"#/projects/verksted/dykkelykt");
  assert.equal(projectWorkshopRoute(projects.find(item=>item.slug==="siderkjoler")),"");
  assert.equal(projectWorkshopRoute(projects.find(item=>item.slug==="periodic-table")),"");
  assert.match(renderProjectDetail(projects.find(item=>item.slug==="dpv")),/href="#\/projects\/verksted\/dpv"/);
  assert.deepEqual(lazyRouteKeys("/projects/verksted"),["verksted"]);
  assert.deepEqual(lazyRouteKeys("/projects/verksted/dpv"),["verksted"]);
  assert.deepEqual(lazyRouteKeys("/projects/dpv"),[]);
});
