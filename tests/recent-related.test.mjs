import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRecent} from "../src/platform/recent.js";
import {createSiteCatalogue} from "../src/shell/site-catalogue.js";
import {nextPages,COURSE_TOOLS,PROJECT_LINKS,TOOL_LINKS} from "../src/shell/related.js";
import {createMemory,progressText} from "../src/shell/page-extras.js";
import {searchableTools} from "../src/tools/tools-index.js";
import {proffAllows,proffProjects} from "../src/shell/proff.js";

const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),"utf8"));
const projects=json("../data/projects.json");
const semesters=json("../data/ntnu-autocatalog.json").semesters.map(semester=>({...semester,id:semester.semester??semester.id,label:"Semester "+(semester.semester??semester.id)}));
const full=()=>createSiteCatalogue({semesters,projects,tools:searchableTools()});
const proff=()=>createSiteCatalogue({semesters:[],projects:proffProjects(projects),tools:searchableTools(proffAllows)});
const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
function store(){
  const data=new Map();
  return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)};
}
const withFiles=semesters.flatMap(semester=>semester.courses.map(course=>({semester,course}))).find(item=>item.course.resources.length>3);
const viewer=index=>`/viewer/${withFiles.semester.id}/${encodeURIComponent(withFiles.course.code)}/${index}`;

test("the latest comes first, once, and only ids are stored",()=>{
  const storage=store(),recent=createRecent(storage),catalogue=full();
  for(const route of ["/tools/fluid",viewer(1),"/projects/dpv","/tools/fluid"])recent.visit(catalogue.idFor(route));
  assert.deepEqual(recent.recent().map(item=>item.id),["t:/tools/fluid","p:dpv",catalogue.idFor(viewer(1))]);
  const saved=storage.data.get("folk.recent.v1");
  assert.ok(!saved.includes("title")&&!saved.includes("http")&&!saved.includes("/viewer/"));
  for(let i=0;i<30;i++)recent.visit("p:x"+i);
  assert.equal(recent.recent().length,12);
});

test("private and other pages are never remembered",()=>{
  const catalogue=full();
  for(const route of ["/diverse/medisin","/diverse/bilder","/diverse/diving","/diverse/dive-map","/diverse/brewing",
    "/diverse/laos","/diverse/matpris","/tools/vault","/settings","/settings/connections","/settings/theme-studio/manual",
    "/about","/cv","/contact","/portfolio","/admin/courses","/dykking","/spill","/projects/nope","/viewer/9/nope/1","/tools/nope"])
    assert.equal(catalogue.idFor(route),null,route);
  // The private routes of the statistics are all left out.
  const list=readFileSync(new URL("../src/platform/analytics.js",import.meta.url),"utf8").match(/PRIVATE_PREFIXES=\[([^\]]+)\]/)[1];
  for(const [,route] of list.matchAll(/"([^"]+)"/g))assert.equal(catalogue.idFor(route),null,route);
});

test("a stored file follows the file when the list changes, and is dropped when it is gone",()=>{
  const catalogue=full(),id=catalogue.idFor(viewer(2));
  const moved=structuredClone(semesters),course=moved.find(item=>item.id===withFiles.semester.id).courses.find(item=>item.code===withFiles.course.code);
  course.resources.unshift({name:"new.pdf",relativePath:"filer/new.pdf",kind:"PDF",label:"new"});
  const later=createSiteCatalogue({semesters:moved});
  assert.equal(later.entry(id).route,viewer(3));
  assert.equal(later.entry(id).title,catalogue.entry(id).title);
  course.resources.splice(3,1);
  assert.equal(createSiteCatalogue({semesters:moved}).entry(id),null);
});

test("pins, removing, turning off",()=>{
  const storage=store(),recent=createRecent(storage);
  recent.visit("p:dpv");recent.setPage("p:dpv",4,12);
  assert.equal(recent.pageOf("p:dpv").page,4);
  assert.equal(recent.togglePin("t:/tools/fluid"),true);
  assert.equal(recent.togglePin("p:dpv"),true);
  recent.remove("t:/tools/fluid");
  assert.deepEqual(recent.pins(),["p:dpv"]);
  recent.setEnabled(false);
  assert.deepEqual(recent.recent(),[]);
  recent.visit("p:dykkelykt");
  assert.deepEqual(recent.recent(),[]);
  assert.deepEqual(recent.pins(),["p:dpv"],"pins are the visitor's own choice");
  recent.clear();
  assert.equal(recent.enabled(),false,"clearing does not turn it on again");
  recent.setEnabled(true);recent.clear();
  assert.equal(storage.data.size,0,"nothing is left behind");
});

test("blocked or damaged storage does no harm",()=>{
  const blocked={getItem(){throw Error("no")},setItem(){throw Error("no")},removeItem(){throw Error("no")}};
  const recent=createRecent(blocked);
  recent.visit("p:dpv");
  assert.equal(recent.recent()[0].id,"p:dpv");
  const bad=store();bad.setItem("folk.recent.v1",'{"recent":[{"id":"x:/diverse/medisin"},null,{"id":"p:dpv","page":-1}],"pins":[7]}');
  assert.deepEqual(createRecent(bad).recent(),[{id:"p:dpv"}]);
  assert.deepEqual(createRecent(bad).pins(),[]);
});

test("lists are empty for a new visitor, and ?proff shows nothing from school",()=>{
  const storage=store();
  const options={semesters,projects,tools:searchableTools()};
  const all=createMemory(options,{storage});
  assert.deepEqual(all.groups(),[]);assert.deepEqual(all.studyItems(),[]);
  all.recent.visit(all.catalogue.idFor(viewer(0)));
  all.recent.visit("p:dpv");
  all.recent.togglePin(all.catalogue.idFor("/courses/1/itgk"));
  assert.deepEqual(all.studyItems().map(item=>item.kind),["course","file"]);
  const view=createMemory({semesters:[],projects:proffProjects(projects),tools:searchableTools(proffAllows)},{storage});
  assert.deepEqual(view.groups().flatMap(group=>group.items.map(item=>item.id)),["p:dpv"]);
});

test("progress is told as a page or as minutes watched",()=>{
  const video={read:()=>({position:754,watched:false})};
  assert.equal(progressText({kind:"file",resource:{kind:"PDF"}},{page:4,pages:12},video),"side 4 av 12");
  assert.equal(progressText({kind:"file",resource:{kind:"VIDEO"}},{},video),"12 min sett");
  assert.equal(progressText({kind:"file",resource:{kind:"PDF"}},{page:1},video),"");
});

/** A link must be something app.js can draw. */
function assertRoute(catalogue,route){
  if(route.startsWith("/viewer/")||route.startsWith("/courses/")||route.startsWith("/projects/"))return assert.ok(catalogue.idFor(route),route);
  if(route==="/courses")return;
  const base=route.replace(/^(\/engineering\/(?:cad|gerber))\/[a-z0-9-]+$/,"$1");
  const mode=base.match(/^\/engineering\/(hydro|structure|resistance|propulsion|model)$/);
  assert.ok(mode?app.includes("model|hydro|structure|resistance|propulsion"):app.includes(`path==="${route}"`)||app.includes(`path==="${base}"`),route);
}
const pages=catalogue=>[
  ...catalogue.projects.map(project=>"/projects/"+project.slug),
  ...catalogue.tools.map(tool=>tool.route),
  ...catalogue.semesters.flatMap(semester=>semester.courses.map(course=>`/courses/${semester.id}/${encodeURIComponent(course.code)}`))
];

test("«Videre» gives up to three links that all exist, on every project, tool and course",()=>{
  const catalogue=full();
  for(const page of pages(catalogue)){
    const links=nextPages(page,catalogue);
    assert.ok(links.length<=3,page);
    assert.equal(new Set(links.map(item=>item.route)).size,links.length,page);
    if(!/^\/engineering(?:\/(?:model|hydro|structure|resistance|propulsion|cad))?$/.test(page))assert.ok(links.length>0,"nothing after "+page);
    for(const link of links){
      assert.ok(link.title&&typeof link.text==="string",page);
      assert.notEqual(link.route,page);
      assertRoute(catalogue,link.route);
    }
  }
});

test("work pages, overviews and the dive pages get nothing",()=>{
  const catalogue=full();
  for(const page of ["/viewer/1/itgk/0","/engineering","/engineering/hydro","/engineering/cad","/engineering/cad/dpv","/tools","/courses","/courses/1",
    "/dykking","/dykking/gass","/spill","/diverse/diving","/diverse/medisin","/tools/vault","/portfolio"])
    assert.deepEqual(nextPages(page,catalogue),[],page);
});

test("in ?proff no link leads to school pages",()=>{
  const catalogue=proff();
  for(const page of pages(catalogue))for(const link of nextPages(page,catalogue,{allows:proffAllows})){
    assert.ok(proffAllows(link.route),page+" → "+link.route);
  }
});

test("the relations point at things that exist",()=>{
  const catalogue=full(),codes=new Set(semesters.flatMap(semester=>semester.courses.map(course=>course.code)).concat("TMR4182"));
  for(const code of Object.keys(COURSE_TOOLS))assert.ok(codes.has(code),code);
  const all=[...Object.values(COURSE_TOOLS),...Object.values(TOOL_LINKS),...Object.values(PROJECT_LINKS)].flat();
  for(const route of all)assert.ok(route==="/courses"||catalogue.idFor(route),route);
  for(const slug of Object.keys(PROJECT_LINKS))assert.ok(projects.some(project=>project.slug===slug),slug);
  assert.deepEqual(nextPages("/tools/coolprop",catalogue).map(item=>item.route),["/tools/fluid","/projects/coolprop-workbench","/courses/4/TermoDynamikk"]);
  assert.deepEqual(nextPages("/projects/dpv",catalogue).map(item=>item.route).slice(0,2),["/engineering/cad/dpv","/engineering/propulsion"]);
});
