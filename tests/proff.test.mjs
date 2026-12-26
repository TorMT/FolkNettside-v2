import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {detectProff,proffAllows,proffCV,proffLink,proffProjects,proffTools,proffToolsHTML,renderProffShell} from "../src/shell/proff.js";
import {activeTools} from "../src/tools/tool-registry.js";
import {buildSearchIndex} from "../src/search/search-index.js";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const projects=JSON.parse(read("data/projects.json"));
const SITE="https://tormt.github.io/FolkNettside-v2/";
const store=()=>{const data={};return {getItem:key=>data[key]??null,setItem:(key,value)=>{data[key]=value},removeItem:key=>{delete data[key]}}};

test("the /proff address opens the view, and links between pages of the site keep it",()=>{
  assert.match(read("proff/index.html"),/\.\.\/\?proff/);
  const storage=store(),at=(search,referrer="")=>detectProff({location:{href:SITE+search,search},referrer,storage});
  assert.equal(at(""),false);
  assert.equal(at("?proff"),true);
  assert.equal(at("",SITE+"assets/demos/dpv/index.html"),true,"back from a demo page in the same tab");
  assert.equal(at("","https://example.com/"),false,"a new visit gets the full site");
  assert.equal(at("",SITE+"assets/demos/dpv/index.html"),false,"and stays there");
  assert.equal(at("",SITE+"assets/demos/dpv/index.html?proff="),true,"back from a demo page in a new tab");
  assert.equal(detectProff({location:{href:SITE+"?proff",search:"?proff"},storage:{getItem(){throw Error()},setItem(){throw Error()}}}),true);
});

test("no route to school work, quizzes or Diverse is open",()=>{
  for(const path of ["/","/portfolio","/projects/dpv","/tools","/tools/coolprop","/engineering","/engineering/cad/dpv","/about","/cv","/contact"])assert.ok(proffAllows(path),path);
  for(const path of ["/courses","/courses/5/Marin-Dynamikk","/study/3/x","/viewer/5/x/1","/diverse","/diverse/laos","/diverse/andrekok","/spill","/admin/courses","/settings","/tools/vault","/projects/dpv/../../courses"])assert.ok(!proffAllows(path),path);
});

test("projects, tools and search leave school work out",()=>{
  const shown=proffProjects(projects);
  assert.ok(!shown.some(p=>["pitch-drive-wind-turbine","quiz-module"].includes(p.slug)));
  assert.equal(shown.length,projects.length-2);
  assert.ok(shown.every(p=>!p.sourceUrl&&(!p.demoRoute||proffAllows(p.demoRoute))));
  const index=buildSearchIndex({projects:shown,tools:proffTools(activeTools())});
  assert.ok(index.length>20&&index.every(item=>proffAllows(item.route)));
  for(const html of [proffToolsHTML(),renderProffShell("courses")])
    for(const [,route] of html.matchAll(/(?:href="#|data-go=")(\/[^"]*)"/g))assert.ok(proffAllows(route),route);
});

test("links out of the view are found, and files stay",()=>{
  const verdict=href=>proffLink(href,SITE+"?proff");
  for(const href of ["#/courses","https://tormt.folk.ntnu.no/","https://tormt.folk.ntnu.no/diverse/portfolio/","https://tormt.folk.ntnu.no/semestre/5/x/index.html","https://github.com/TorMT/FolkNettside-v2","https://tormt.github.io/FolkNettside-v2/#/courses"])assert.equal(verdict(href),"remove",href);
  for(const href of ["#/cv","mailto:a@b.no","https://tormt.folk.ntnu.no/diverse/portfolio/files/x.pdf","https://github.com/TorMT/LeseRavnen","https://www.linkedin.com/in/x"])assert.equal(verdict(href),"keep",href);
  assert.equal(verdict("./assets/demos/dpv/index.html"),"local");
  assert.equal(verdict("./assets/builds/index.html?modell=dpv"),"local");
  const cv=proffCV(JSON.parse(read("data/cv.json")));
  assert.ok(cv.projects.every(p=>!/FolkNettside/.test(p.url||"")));
});
