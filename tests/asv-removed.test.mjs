import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";

const root=new URL("../",import.meta.url);
const read=path=>readFileSync(new URL(path,root),"utf8");

test("ASV Tollak is gone from projects, model picker and CAD workbench",()=>{
  assert.ok(!JSON.parse(read("data/projects.json")).some(project=>/asv/i.test(project.slug)));
  for(const path of ["src/content.js","src/engineering/cad-tool.js"])
    assert.doesNotMatch(read(path),/ASV_MODEL|asv-tollak/i,path);
  for(const path of ["src/engineering/asv-model.js","examples/engineering/asv-hydro.html","examples/models/asv-tollak-visual-preview.obj"])
    assert.ok(!existsSync(new URL(path,root)),path);
});
