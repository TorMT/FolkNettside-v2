import test from "node:test";
import assert from "node:assert/strict";
import {buildSearchIndex,searchIndex} from "../src/search/search-index.js";

const fixture=buildSearchIndex({
  diverse:[{id:"diving",title:"Dykkekart",short:"DIVE",category:"Outdoor",summary:"Dykkesteder, vrak og fauna",status:"native",route:"/diverse/diving"}],
  tools:[{id:"fluid",title:"Fluid properties",category:"Engineering",summary:"Density and viscosity calculator",keywords:["Prandtl"],route:"/tools/fluid"}],
  projects:[{
    slug:"mount-project",
    title:"Equipment mount",
    type:"physical",
    summary:"Parametric bracket",
    skills:["CAD","printing"],
    tools:["Fusion"]
  }],
  semesters:[{
    id:5,
    label:"Semester 5",
    courses:[{
      code:"TMR4182",
      title:"Marine construction",
      description:"Hull and FEM",
      tags:["FEM"],
      resources:[
        {
          label:"Exercise 01 solve",
          name:"solve.py",
          kind:"PY",
          section:"Exercises",
          folders:["Exercise 01"],
          relativePath:"Exercises/Exercise 01/solve.py"
        },
        {
          label:"Hydro notes",
          name:"hydro.pdf",
          kind:"PDF",
          section:"Notes",
          folders:[],
          relativePath:"Notes/hydro.pdf"
        }
      ]
    }]
  }]
});

test("search indexes all entity types",()=>{
  assert.equal(fixture.length,6);
  assert.equal(searchIndex(fixture,"TMR4182")[0].type,"course");
  assert.equal(searchIndex(fixture,"solve")[0].route,"/viewer/5/TMR4182/0");
  assert.equal(searchIndex(fixture,"printing")[0].route,"/projects/mount-project");
});

test("folder names are searchable",()=>{
  const result=searchIndex(fixture,"Exercise 01");
  assert.equal(result.length,1);
  assert.equal(result[0].title,"Exercise 01 solve");
});

test("all query tokens are required",()=>{
  assert.equal(searchIndex(fixture,"hydro pdf").length,1);
  assert.equal(searchIndex(fixture,"hydro fem").length,0);
});


test("tools are searchable from the same global index",()=>{
  const result=searchIndex(fixture,"Prandtl");
  assert.equal(result[0].type,"tool");
  assert.equal(result[0].route,"/tools/fluid");
});


test("Diverse modules share the global search index",()=>{
  const result=searchIndex(fixture,"dykkesteder vrak");
  assert.equal(result.length,1);
  assert.equal(result[0].type,"diverse");
  assert.equal(result[0].route,"/diverse/diving");
});

test("menu pages are found by name and by common words",async()=>{
  const {searchablePages,PRIMARY_NAV,SECONDARY_NAV}=await import("../src/shell/navigation.js");
  const index=buildSearchIndex({pages:searchablePages()});
  assert.equal(index.length,PRIMARY_NAV.length+SECONDARY_NAV.length);
  for(const [query,route] of [["cv","/cv"],["om meg","/about"],["kontakt","/contact"],["innstillinger","/settings"],["siving","/spill"],["e-post","/contact"],["prosjekter","/projects"]])
    assert.equal(searchIndex(index,query)[0]?.route,route,query);
});

test("missing æøå, small spelling mistakes and English words still find the page",()=>{
  const index=buildSearchIndex({
    tools:[{id:"v",title:"Verktøyoversikt",category:"Verktøy",route:"/tools"},
      {id:"p",title:"Periodesystem",category:"Kjemi",route:"/tools/periodic"}],
    projects:[{slug:"lamp",title:"Dykkelykt",type:"design",status:"Pågående · konseptfase",summary:"Lykt"},
      {slug:"periodic-table",title:"Periodesystemet",type:"software",status:"I bruk",summary:"Grunnstoffer",demoRoute:"/tools/periodic"}],
    semesters:[{id:3,label:"Semester 3",courses:[{code:"mek",title:"Mekanikk",resources:[
      {name:"oving03_losning.pdf",label:"Øving 3 – løsning",relativePath:"filer/oving03_losning.pdf",kind:"PDF"}]}]}]
  });
  const first=query=>searchIndex(index,query)[0]?.route;
  for(const query of ["verktoy","verktøy","VERKTOEY","verktyo"])assert.equal(first(query),"/tools",query);
  for(const query of ["oving 3","øving3","ving03_los","ovnig losning","exercise mekanikk"])assert.equal(first(query),"/viewer/3/mek/0",query);
  assert.equal(first("dykelykt"),"/projects/lamp");
  assert.equal(first("pågående"),"/projects/lamp");
  assert.equal(first("periodic"),"/tools/periodic");
  assert.deepEqual(searchIndex(index,"periodesystem").map(item=>item.route),["/tools/periodic"],"the tool and its project page are one hit");
  assert.equal(searchIndex(index,"grunnstoffer")[0].route,"/tools/periodic","and the project's words still find it");
  assert.deepEqual(searchIndex(index,"qzxwv"),[]);
});

test("the same thing is listed once, best hit first",async()=>{
  const {readFileSync}=await import("node:fs");
  const {searchablePages}=await import("../src/shell/navigation.js");
  const {DIVERSE_GROUPS}=await import("../src/diverse/diverse-page.js");
  const {searchableTools}=await import("../src/tools/tools-index.js");
  const projects=JSON.parse(readFileSync(new URL("../data/projects.json",import.meta.url),"utf8"));
  const index=buildSearchIndex({pages:searchablePages(),projects,tools:searchableTools(),
    diverse:DIVERSE_GROUPS.flatMap(group=>group.items.filter(item=>item.route).map(item=>({...item,category:"Diverse",summary:item.text})))});
  const hits=searchIndex(index,"dykk");
  for(const title of ["Dykking","Dykkekart"])assert.equal(hits.filter(item=>item.title===title).length,1,title);
  assert.equal(hits[0].route,"/dykking");
  assert.equal(new Set(index.map(item=>item.route)).size,index.length);
});

test("the diving pages are found, also by the English words, and every link opens a guide",async()=>{
  const {DIVE_PAGES}=await import("../src/search/dive-pages.js"),{guideOf,GUIDES}=await import("../src/dykking/oppsett.js");
  const index=buildSearchIndex({pages:DIVE_PAGES}),first=word=>searchIndex(index,word)[0]?.route;
  assert.match(first("long hose"),/del=slanger-/);
  assert.equal(first("mk25"),"/dykking/service");
  assert.equal(first("sidemount"),"/dykking/oppsett?del=sidemount");
  for(const {route} of DIVE_PAGES){
    const del=route.match(/oppsett\?del=(.+)$/)?.[1];if(!del)continue;
    const guide=guideOf(del);
    assert.ok(GUIDES.some(item=>item.id===guide.id)&&del.startsWith(guide.id),route);
    if(del.startsWith("slanger-"))assert.equal(guide.setup,del.slice(8));
  }
});
