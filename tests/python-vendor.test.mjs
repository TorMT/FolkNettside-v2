import test from "node:test";
import assert from "node:assert/strict";
import {readFile,stat} from "node:fs/promises";

const root=new URL("../src/vendor/pyodide/",import.meta.url);

test("Pyodide starts from this site, and packages keep their CDN address",async()=>{
  const worker=await readFile(new URL("../src/viewers/python-worker.js",import.meta.url),"utf8");
  assert.match(worker,/\.\.\/vendor\/pyodide\//);
  for(const file of ["pyodide.js","pyodide.asm.js","pyodide.asm.wasm","python_stdlib.zip"])
    assert.ok((await stat(new URL(file,root))).size>1000,file);
  const lock=JSON.parse(await readFile(new URL("pyodide-lock.json",root),"utf8"));
  assert.equal(lock.info.version,"0.27.7");
  for(const item of Object.values(lock.packages))
    assert.match(item.file_name,/^https:\/\/cdn\.jsdelivr\.net\/pyodide\/v0\.27\.7\/full\//);
});
