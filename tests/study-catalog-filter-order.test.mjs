import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("catalog choices are refreshed before the list is filtered",()=>{
  const source=readFileSync(new URL("../src/diverse/study-catalog-pages.js",import.meta.url),"utf8");
  const render=source.slice(source.indexOf("function render(){"),source.indexOf("function renderExercises(){"));
  assert.ok(render.indexOf("fillChoices(")>-1&&render.indexOf("fillChoices(")<render.indexOf("values()"));
  assert.match(source,/error instanceof SyntaxError\?"Filen er ikke gyldig JSON\."/);
  assert.match(source,/current\.items\.length===1\?" oppføring":" oppføringer"/);
});
