import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {APPROVED_PUBLIC_CODE_PATHS,publicCodeSiblingFiles} from "../src/viewers/ntnu-public-code.js";

const source=readFileSync(new URL("../src/viewers/python-worker.js",import.meta.url),"utf8");
const base="https://tormt.github.io/FolkNettside-v2/kurs/Python%C3%98ving6/main.py";

function harness({size=3}={}){
  const requested=[],written=new Map();
  class XHR{
    open(method,url){requested.push(url)}
    send(){this.status=200;this.response=new ArrayBuffer(size)}
  }
  const self={location:{href:"https://tormt.github.io/FolkNettside-v2/src/viewers/python-worker.js",
    origin:"https://tormt.github.io"},postMessage(){}};
  const worker=runInNewContext(source+`
    ;({setSourceBase,loadSiblingFile,locateFile,pathCandidates,explainError,loadPackagesFailed,bundledModules,
      setRuntime(value){runtime=value}})`,{self,XMLHttpRequest:XHR,URL,Uint8Array});
  worker.setRuntime({FS:{mkdirTree(){},writeFile:(path,data)=>written.set(path,data),
    stat(){throw new Error("missing")}}});
  return {worker,requested,written};
}

test("only listed siblings are requested, so absent modules cost nothing",()=>{
  const {worker,requested,written}=harness();
  worker.setSourceBase(base,"",["main.py","Data.txt","målinger.csv"]);
  for(let i=0;i<300;i++)assert.equal(worker.loadSiblingFile("pakke"+i+".py",true),false);
  assert.equal(requested.length,0);
  assert.equal(worker.loadSiblingFile("DATA.TXT"),true);
  assert.equal(worker.loadSiblingFile("Målinger.CSV".normalize("NFD")),true);
  // Asked for under the listed name, stored under the name the script used.
  assert.match(requested[0],/\/Data\.txt$/);
  assert.ok(written.has("/home/pyodide/workspace/DATA.TXT"));
});

test("without a list, bundled modules are not looked for and data keeps its own budget",()=>{
  const {worker,requested}=harness({size:0});
  worker.setSourceBase(base);
  worker.bundledModules.add("numpy");
  assert.equal(worker.loadSiblingFile("numpy.py",true),false);
  assert.equal(worker.loadSiblingFile("numpy/__init__.py",true),false);
  assert.equal(requested.length,0);
  for(let i=0;i<150;i++)worker.loadSiblingFile("modul"+i+".py",true);
  assert.equal(requested.length,100);
  worker.loadSiblingFile("input2.txt");
  assert.equal(requested.length,101);
});

test("a sibling up to 16 MB is accepted",()=>{
  for(const [size,expected] of [[16_000_000,true],[16_000_001,false]]){
    const {worker}=harness({size});
    worker.setSourceBase(base);
    assert.equal(worker.loadSiblingFile("stor.csv"),expected);
  }
});

test("a path from another machine is tried after the script folder, then by name",()=>{
  const {worker}=harness();
  const names=(value,folder)=>Array.from(worker.pathCandidates(value,folder));
  assert.deepEqual(names("\\\\\\\\webedit.ntnu.no\\\\tormt\\\\filer\\Øving7\\Group_5/Wave.npz","Øving7"),
    ["Group_5/Wave.npz","Wave.npz"]);
  assert.deepEqual(names("C:\\Users\\a\\data.csv","Øving7"),["data.csv"]);
  assert.deepEqual(names("/Users/a/data.csv",""),["data.csv"]);
  assert.deepEqual(names("data\\fil.txt",""),["data/fil.txt"]);
  assert.deepEqual(names("data/fil.txt",""),["data/fil.txt"]);
  worker.setSourceBase(base,"",["sub/leirehaug.txt"]);
  assert.equal(worker.locateFile("\\\\server\\PythonØving6\\sub\\leirehaug.txt"),"sub/leirehaug.txt");
  assert.equal(worker.locateFile("C:\\..\\..\\secret.txt"),"");
});

test("errors a visitor can act on are explained in Norwegian",()=>{
  const {worker:{explainError}}=harness();
  assert.match(explainError("FileNotFoundError: [Errno 44] No such file or directory: 'a.csv'"),
    /Filen «a\.csv» mangler.*Legg til filer/);
  assert.match(explainError("Traceback\nFileNotFoundError: \\\\x\\y\\leirehaug.txt not found."),/«leirehaug\.txt»/);
  assert.match(explainError("ModuleNotFoundError: No module named 'capytaine'"),/ikke i nettleseren.*PC/);
  assert.equal(explainError("ModuleNotFoundError: No module named 'airywave'"),"");
  assert.equal(explainError("ZeroDivisionError: division by zero"),"");
});

test("a failed package download is tried once more",async()=>{
  for(const [failures,expected,calls] of [[0,false,1],[1,false,2],[5,true,2]]){
    const {worker}=harness();
    let count=0;
    const py={pyodide_py:{code:{find_imports:()=>({toJs:()=>["numpy"],destroy(){}})}},loadPackagesFromImports:async(_,{errorCallback})=>{if(count++<failures)errorCallback("x")}};
    assert.equal(await worker.loadPackagesFailed(py,"import numpy",[]),expected);
    assert.equal(count,calls);
  }
});

test("the relay sibling list is the approved files under the script's folder",()=>{
  const path=APPROVED_PUBLIC_CODE_PATHS.find(entry=>entry.endsWith("/PythonProsjekt/main.py"));
  const resource={source:"ntnu",remoteArchive:true,name:"main.py",url:"https://tormt.folk.ntnu.no"+path};
  const list=publicCodeSiblingFiles(resource,{siteOrigin:"https://tormt.github.io"});
  for(const name of ["main.py","input2.txt","NyVersjon/kok.txt","momentOgSkjær.py"])assert.ok(list.includes(name),name);
  assert.ok(list.every(name=>!name.startsWith("..")&&!name.startsWith("/")));
  assert.equal(publicCodeSiblingFiles(resource,{siteOrigin:"https://example.org"}),null);
});
