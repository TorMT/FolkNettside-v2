import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {renderProjectCard,renderProjectDetail,scrappedReasons} from "../src/components/project-card.js";

const projects=JSON.parse(readFileSync(new URL("../data/projects.json",import.meta.url),"utf8"));

test("a scrapped project shows the red label and its reasons before the rest of the page",()=>{
 const project=projects.find(item=>item.slug==="siderkjoler");
 assert.ok(scrappedReasons(project).length>0);
 assert.match(renderProjectCard(project),/class="project-scrapped-badge">Vraket</);
 const detail=renderProjectDetail(project);
 assert.ok(detail.indexOf("project-scrapped-label")>0);
 assert.ok(detail.indexOf("project-scrapped-label")<detail.indexOf("<h2>Problem</h2>"));
});

test("other projects are not marked as scrapped, and reasons are escaped",()=>{
 const other=projects.find(item=>item.slug==="dykkelykt");
 assert.doesNotMatch(renderProjectCard(other)+renderProjectDetail(other),/project-scrapped/);
 assert.doesNotMatch(renderProjectDetail({...other,scrapped:["<img src=x>"]}),/<img src=x>/);
});
