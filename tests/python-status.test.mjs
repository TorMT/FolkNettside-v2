import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createPythonSession} from "../src/viewers/python-session.js";

test("stopping or closing a Python session rejects with a Norwegian, flagged error",async()=>{
  const worker=()=>({postMessage(){},terminate(){}});
  for(const end of ["stop","dispose"]){
    const session=createPythonSession({workerFactory:worker});
    const run=session.run("while True: pass");
    session[end]();
    await assert.rejects(run,error=>error.stopped===true&&/stoppet|lukket/.test(error.message));
  }
});

test("the loading status is Norwegian",async()=>{
  const fake={postMessage(message){this.sent=message},terminate(){}};
  const session=createPythonSession({workerFactory:()=>fake});
  const statuses=[];
  const run=session.run("1",{status:text=>statuses.push(text)});
  fake.onmessage({data:{id:fake.sent.id,phase:"loading"}});
  fake.onmessage({data:{id:fake.sent.id,phase:"done",ok:true}});
  await run;
  assert.deepEqual(statuses,["Laster Python og pakker …"]);
});

test("ending a run keeps the result status of a code cell",()=>{
  const source=readFileSync(new URL("../src/viewers/python-code-cell.js",import.meta.url),"utf8");
  // Only a passing status (ending in "…") may be replaced when a run ends.
  assert.match(source,/else if\(status\.textContent\.endsWith\("…"\)\)status\.textContent="Klar"/);
});

test("Pyodide's package progress is kept out of the script output",()=>{
  const source=readFileSync(new URL("../src/viewers/python-worker.js",import.meta.url),"utf8");
  assert.match(source,/loadPackagesFromImports\(\[code,\.\.\.sources\]\.join\("\\n"\),\s*\{\s*messageCallback:\(\)=>\{\}/);
});
