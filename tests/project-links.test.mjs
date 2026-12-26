import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {renderProjectDetail} from "../src/components/project-card.js";
import {renderProjectSceneSection,projectFiles} from "../src/projects/project-scene.js";
import {projectScene} from "../src/projects/scene-config.js";

const projects=JSON.parse(readFileSync(new URL("../data/projects.json",import.meta.url)));

test("every link and file of every project is shown, and local ones exist",()=>{
  for(const project of projects){
    const html=projectScene(project)?renderProjectSceneSection(project,{projects}):renderProjectDetail(project);
    for(const item of [...(project.links||[]),...(project.files||[])]){
      assert.ok(html.includes(`href="${item.url}"`),project.slug+" drops "+item.url);
      if(item.url.startsWith("./"))assert.ok(existsSync(new URL("../"+item.url.split(/[?#]/)[0],import.meta.url)),item.url);
    }
  }
});
test("only the owner's own NTNU area is linked outside the site",()=>{
  const files=projectFiles({links:[{url:"https://evil.invalid/a.zip"},{url:"https://tormt.folk.ntnu.no.evil.invalid/a"},{url:"https://tormt.folk.ntnu.no/diverse/STA-plate/",label:"Filer"}]});
  assert.deepEqual(files.map(file=>file.href),["https://tormt.folk.ntnu.no/diverse/STA-plate/"]);
});
