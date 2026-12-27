import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {mayRegister,offlineLine} from "../src/platform/offline.js";

const SITE="https://tormt.github.io/FolkNettside-v2/";
const source=readFileSync(new URL("../sw.js",import.meta.url),"utf8");

/** Loads sw.js as if it was served from SITE. */
function worker(){
  const self={location:new URL("sw.js",SITE),addEventListener(){}};
  vm.runInNewContext(source,{self,URL,Response,Request,Headers,Blob,setTimeout});
  return self.folkRules;
}
const request=(url,extra={})=>({method:"GET",mode:"cors",headers:new Headers(),url:new URL(url,SITE).href,...extra});

test("the worker only handles public files of this site",()=>{
  const {leaveAlone}=worker();
  for(const url of ["index.html","data/projects.json","src/app.js?v=abc","assets/builds/index.html?modell=dpv","src/vendor/pyodide/pyodide.asm.wasm",
    "src/settings/study-progress-backup.js?v=abc"])
    assert.equal(leaveAlone(request(url)),false,url);
  for(const url of ["https://tormt.folk.ntnu.no/semestre/5/TMR4182/a.pdf","https://www.googleapis.com/drive/v3/files",
    "https://cdn.jsdelivr.net/pyodide/numpy.whl","https://tormt.github.io/annet/index.html","v2-api/course-file.php?path=a",
    "includes/navbar.html","semestre/5/a.pdf","api/x.php","data/medisin-backup.json","data/x.json?token=1","data/x.json?access_token=1",
    "data/x.json?code=1","sw.js","build.txt"])
    assert.equal(leaveAlone(request(url)),true,url);
  assert.equal(leaveAlone(request("data/projects.json",{method:"POST"})),true);
  assert.equal(leaveAlone(request("a.mp4",{headers:new Headers({range:"bytes=0-1"})})),true);
  assert.equal(leaveAlone(request("data/a.json",{headers:new Headers({authorization:"Bearer x"})})),true);
  // A sign-in link is still a page of this site: it must open without a net.
  assert.equal(leaveAlone(request("?code=abc",{mode:"navigate"})),false);
});

test("only a ?v= version is part of the stored address",()=>{
  const {storeKey,buildIn}=worker();
  assert.equal(storeKey(SITE+"src/a.js?v=1"),SITE+"src/a.js?v=1");
  assert.equal(storeKey(SITE+"assets/builds/index.html?modell=dpv#x"),SITE+"assets/builds/index.html");
  assert.equal(buildIn('<meta name="folk-offline" content="abc123">'),"abc123");
  assert.equal(buildIn("<head></head>"),"");
});

test("no worker takes over under an open page, except the one that removes itself",()=>{
  const calls=source.split("\n").filter(line=>line.includes("self.skipWaiting()"));
  assert.equal(calls.length,1);
  assert.match(calls[0],/!ENABLED/);
});

test("registration needs a production build and https, or ?sw=1",()=>{
  const live={build:"abc",protocol:"https:",hostname:"tormt.github.io"};
  assert.equal(mayRegister(live),true);
  assert.equal(mayRegister({...live,build:""}),false);
  assert.equal(mayRegister({...live,protocol:"http:"}),false);
  assert.equal(mayRegister({...live,hostname:"localhost"}),false);
  assert.equal(mayRegister({build:"abc",protocol:"http:",hostname:"localhost",search:"?sw=1"}),true);
  assert.equal(mayRegister({build:"",protocol:"https:",hostname:"x",search:"?sw=1"}),false);
});

test("the line says what needs a net",()=>{
  assert.equal(offlineLine({online:true,path:"/tools"}),"");
  assert.equal(offlineLine({online:false,path:"/tools"}),"Uten nett: viser det som er lagret.");
  assert.match(offlineLine({online:false,path:"/viewer/5/TMR4182/0"}),/NTNU/);
  assert.match(offlineLine({online:false,path:"/courses/5"}),/NTNU/);
  for(const path of ["/diverse/matpris","/diverse/bilder","/diverse/brewing","/diverse/diving"])
    assert.match(offlineLine({online:false,path}),/nett/,path);
  assert.match(offlineLine({online:true,stored:true}),/lagret/);
});

test("the manifest stays inside the site's own folder and its icons exist",()=>{
  const manifest=JSON.parse(readFileSync(new URL("../manifest.webmanifest",import.meta.url),"utf8"));
  assert.equal(manifest.name,"FolkNettside");
  assert.equal(manifest.start_url,"./");
  assert.equal(manifest.scope,"./");
  assert.deepEqual(manifest.shortcuts.map(item=>item.url),["./#/courses","./#/tools","./#/projects","./#/dykking"]);
  assert.ok(manifest.icons.some(icon=>icon.purpose==="maskable"&&icon.sizes==="512x512"));
  for(const icon of manifest.icons){
    const png=readFileSync(new URL("../"+icon.src.slice(2),import.meta.url));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`,icon.sizes,icon.src);
  }
});

test("the worker answers for every source module, or an offline start would break",async()=>{
  const {readdirSync}=await import("node:fs");
  const {leaveAlone}=worker();
  const skipped=readdirSync(new URL("../src",import.meta.url),{recursive:true})
    .filter(name=>/\.js$/.test(name)).filter(name=>leaveAlone(request("src/"+name)));
  assert.deepEqual(skipped,[]);
});

test("the oldest visited files are removed until the rest fit",async()=>{
  const entries=new Map([["a",[60,1]],["b",[60,3]],["c",[60,2]]]);
  const cache={
    keys:async()=>[...entries.keys()],
    match:async key=>({headers:new Headers({"x-folk-size":entries.get(key)[0],"x-folk-time":entries.get(key)[1]})}),
    delete:async key=>entries.delete(key)
  };
  const self={location:new URL("sw.js",SITE),addEventListener(){}};
  vm.runInNewContext(source,{self,URL,Headers,caches:{open:async()=>cache}});
  await self.folkRules.trim(130);
  assert.deepEqual([...entries.keys()],["b","c"]);
  assert.equal(self.folkRules.SEEN_LIMIT,150*1024*1024);
});
