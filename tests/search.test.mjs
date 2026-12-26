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
