import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("3D and circuit board controls are 44px tall on phones",()=>{
  const css=readFileSync(new URL("../assets/pages-study.css",import.meta.url),"utf8");
  assert.match(css,/@media\(max-width:760px\)\{\s*\.viewer \.model-viewer-workbench :is\(button[\s\S]*?\.gv-btn\{min-height:44px\}/);
});

test("the Fusion view counts one part in the singular",()=>{
  const source=readFileSync(new URL("../src/viewers/fusion-package-view.js",import.meta.url),"utf8");
  assert.match(source,/shown===1\?" synlig del fra ":" synlige deler fra "/);
});
