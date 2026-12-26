import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {versioned} from "../src/diverse/brewing-page.js";

test("files loaded by address follow the build of the module that loads them",async()=>{
 assert.equal(versioned("./src/a.js","https://x.no/src/p.js?v=abc"),"./src/a.js?v=abc");
 assert.equal(versioned("./src/a.js","https://x.no/src/p.js"),"./src/a.js");
 const worker=await readFile(new URL("../src/viewers/python-worker.js",import.meta.url),"utf8");
 assert.match(worker,/python-runtime-init\.py"\+self\.location\.search/);
});
