/* Service worker for use without a net. See docs/OFFLINE.md.
 * The one rule: a visitor who is online never gets old code, or old and new code together.
 *  - index.html, data and every file without the build's ?v= are asked for on the net first.
 *    A stored copy is used only when the net fails or has not answered after TIMEOUT.
 *  - files with ?v=<build> never change under that address, so a stored copy is used.
 *  - the stored index.html is only written by install, after every file it starts with is stored.
 * The build (scripts/build_preview.py) fills in BUILD and, for the kill switch, ENABLED. */
const BUILD="d9d179294278e14add32baf1758cf37a6f1ac0e0";
const ENABLED=true;
const TIMEOUT=4000;
const SEEN_LIMIT=150*1024*1024;
const FILE_LIMIT=25*1024*1024;
const PREFIX="folk-offline-";
const SHELL=PREFIX+"shell",SEEN=PREFIX+"seen",SAVED=PREFIX+"saved",META=PREFIX+"meta";

const scope=()=>new URL("./",self.location.href);
const indexKey=()=>new URL("index.html",scope()).href;
const metaKey=name=>new URL("__offline__/"+name,scope()).href;

// Server scripts, course files and anything that looks private is never touched.
const NEVER_PATH=/(?:\.php$|\/(?:v2-api|includes|semestre|__offline__)\/|\/sw\.js$|\/build\.txt$)/i;
// A backup of somebody's own data (not the module that makes one).
const BACKUP_FILE=/(?:backup|sikkerhetskopi)[^/]*\.(?:json|enc|zip|bin)$/i;
const NEVER_QUERY=/(?:token|secret|password|passord|passwd|apikey|api_key|accesskey|access_key|signature|auth|jwt|session|^key$|^sig$|^code$)/i;

/** True when the worker must leave a request to the browser. */
function leaveAlone(request){
  if(request.method!=="GET")return true;
  let url;
  try{url=new URL(request.url)}catch{return true}
  const base=scope();
  if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return true;
  if(request.headers?.has("range")||request.headers?.has("authorization"))return true;
  if(NEVER_PATH.test(url.pathname)||BACKUP_FILE.test(url.pathname))return true;
  return request.mode!=="navigate"&&[...url.searchParams.keys()].some(name=>NEVER_QUERY.test(name));
}
/** The address a file is stored under: the query only matters when it is a ?v= version. */
function storeKey(address){
  const url=new URL(address);
  url.hash="";
  if(!url.searchParams.has("v"))url.search="";
  return url.href;
}

async function readMeta(name){
  const stored=await (await caches.open(META)).match(metaKey(name));
  return stored?stored.json():null;
}
async function writeMeta(name,value){
  await (await caches.open(META)).put(metaKey(name),
    new Response(JSON.stringify(value),{headers:{"content-type":"application/json"}}));
}
// The newest build seen on the server.
let latest=null;
async function latestBuild(){return latest??=(await readMeta("latest"))||BUILD}
async function noteBuild(build){
  if(!build)return;
  const builds=await readMeta("builds")||[];
  if(!builds.includes(build))await writeMeta("builds",[...builds,build].slice(-50));
  if(build!==latest){latest=build;await writeMeta("latest",build)}
}
const buildIn=html=>/<meta name="folk-offline" content="([^"]+)">/.exec(html)?.[1]||"";

async function lookup(key){
  for(const name of [SHELL,SAVED,SEEN]){
    // Opening a missing cache would create it, also after the kill switch has removed it.
    if(!await caches.has(name))continue;
    const found=await (await caches.open(name)).match(key,{ignoreVary:true});
    if(found)return {response:found,cache:name};
  }
  return null;
}
const storable=response=>response.status===200&&response.type==="basic"&&!response.redirected&&
  !/no-store|private/i.test(response.headers.get("cache-control")||"");

/** Keeps a visited file. It goes where the address already is, else among the visited ones. */
async function keep(key,response){
  if(!storable(response))return;
  if(Number(response.headers.get("content-length"))>FILE_LIMIT)return;
  const body=await response.blob();
  const held=await lookup(key);
  if(body.size>FILE_LIMIT&&!held)return;
  const headers=new Headers(response.headers);
  headers.delete("content-encoding");
  headers.set("x-folk-size",String(body.size));
  headers.set("x-folk-time",String(Date.now()));
  const name=held?.cache||SEEN;
  await (await caches.open(name)).put(key,new Response(body,{status:200,headers}));
  if(name===SEEN)scheduleTrim();
}
let trimming=null;
function scheduleTrim(){
  trimming??=new Promise(done=>setTimeout(done,500)).then(()=>trim(SEEN_LIMIT))
    .catch(()=>{}).finally(()=>{trimming=null});
  return trimming;
}
/** Removes the oldest visited files until the rest fit. */
async function trim(limit){
  const cache=await caches.open(SEEN),entries=[];
  for(const request of await cache.keys()){
    const response=await cache.match(request,{ignoreVary:true});
    entries.push({request,size:Number(response?.headers.get("x-folk-size"))||0,
      time:Number(response?.headers.get("x-folk-time"))||0});
  }
  let total=entries.reduce((sum,entry)=>sum+entry.size,0);
  for(const entry of entries.sort((a,b)=>a.time-b.time)){
    if(total<=limit)break;
    await cache.delete(entry.request);
    total-=entry.size;
  }
}

const pause=ms=>new Promise(done=>setTimeout(()=>done(null),ms));
async function tell(clientId,message){
  const client=clientId&&await self.clients.get(clientId);
  client?.postMessage(message);
}

/** Net first; the stored copy after TIMEOUT or when the net fails. */
async function networkFirst(event,key){
  const held=await lookup(key);
  // no-cache: GitHub Pages lets the browser reuse a file for ten minutes without asking.
  const network=fetch(event.request.url,{cache:"no-cache",credentials:"same-origin"});
  const done=network.then(response=>keep(key,response.clone())).catch(()=>{});
  event.waitUntil(done);
  // Without a net, a ?v= of a single file (the build pages stamp their models) may match the saved file.
  if(!held)return network.catch(async error=>{
    const plain=key.split("?")[0],saved=plain!==key&&await lookup(plain);
    if(saved)return saved.response;
    throw error;
  });
  const answer=await Promise.race([network.catch(()=>null),pause(TIMEOUT)]);
  if(answer&&answer.status<500)return answer;
  event.waitUntil(tell(event.clientId,{type:"folk-stored"}));
  return held.response;
}

async function versioned(event,key,version){
  const held=await lookup(key);
  if(held)return held.response;
  // The server only has the newest files. Fetching this one now would mix two builds,
  // so the page gets an error and offers to load again.
  if(version!==await latestBuild())return Response.error();
  const response=await fetch(event.request);
  event.waitUntil(keep(key,response.clone()).catch(()=>{}));
  return response;
}

async function storedIndex(){
  const held=await (await caches.open(SHELL)).match(indexKey(),{ignoreVary:true});
  if(!held)return null;
  const html=(await held.text()).replace("<html ",'<html data-stored="1" ');
  return {html,build:buildIn(html),
    response:new Response(html,{headers:{"content-type":"text/html; charset=utf-8"}})};
}
/** The start page. The network copy is shown, never written: only install writes the stored one. */
async function startPage(event){
  const held=await storedIndex();
  const network=fetch(event.request.url,{cache:"no-cache",credentials:"same-origin"});
  const seen=network.then(async response=>{
    if(!response.ok)return "";
    const build=buildIn(await response.clone().text());
    await noteBuild(build);
    return build;
  }).catch(()=>"");
  event.waitUntil(seen);
  if(!held)return redirected(await network);
  const answer=await Promise.race([network.catch(()=>null),pause(TIMEOUT)]);
  if(answer&&answer.status<500)return redirected(answer);
  // A slow net: the stored page is shown now, and the page is told if a newer one arrives.
  event.waitUntil(seen.then(async build=>{
    if(!build||build===held.build)return;
    for(let i=0;i<20;i++){
      await pause(500);
      await tell(event.resultingClientId,{type:"folk-newer"});
    }
  }));
  return held.response;
}
// A navigation may not be answered with a followed redirect.
const redirected=response=>response.redirected?Response.redirect(response.url,302):response;

self.addEventListener("fetch",event=>{
  if(!ENABLED||leaveAlone(event.request))return;
  const url=new URL(event.request.url),key=storeKey(url.href);
  if(event.request.mode==="navigate"){
    const path=url.pathname.slice(scope().pathname.length);
    if(path===""||path==="index.html"){event.respondWith(startPage(event));return}
  }
  event.respondWith((async()=>{
    const version=url.searchParams.get("v");
    if(version&&(version===BUILD||version===await latestBuild()))return versioned(event,key,version);
    return networkFirst(event,key);
  })());
});

async function put(cache,key,cacheMode){
  const response=await fetch(key,{cache:cacheMode,credentials:"same-origin"});
  if(!response.ok)throw new Error("HTTP "+response.status+" "+key);
  const body=await response.blob(),headers=new Headers(response.headers);
  headers.delete("content-encoding");
  headers.set("x-folk-size",String(body.size));
  await cache.put(key,new Response(body,{status:200,headers}));
}
/** Stores what the site needs to start: the files first, index.html last. */
async function install(){
  const list=await (await fetch(new URL("offline-files.json?v="+BUILD,scope()),{cache:"no-cache"})).json();
  if(list.build!==BUILD)throw new Error("The server is between two builds");
  const page=await fetch(new URL("index.html",scope()),{cache:"no-cache"});
  const html=await page.text();
  if(!page.ok||buildIn(html)!==BUILD)throw new Error("The server is between two builds");
  const cache=await caches.open(SHELL);
  const files=list.shell.map(([path])=>new URL(path,scope()).href);
  for(let i=0;i<files.length;i+=8){
    await Promise.all(files.slice(i,i+8).map(key=>put(cache,key,key.includes("?v=")?"default":"no-cache")));
  }
  await cache.put(indexKey(),new Response(html,{headers:{"content-type":"text/html; charset=utf-8",
    "x-folk-size":String(new Blob([html]).size)}}));
  await noteBuild(BUILD);
}
/** Removes files of earlier builds. Runs when no page of an earlier build is open. */
async function removeOldBuilds(){
  const newest=await latestBuild();
  // Only versions that are builds: single files may carry a ?v= of their own.
  const old=new Set((await readMeta("builds")||[]).filter(build=>build!==BUILD&&build!==newest));
  for(const name of [SHELL,SEEN,SAVED]){
    const cache=await caches.open(name);
    for(const request of await cache.keys()){
      const version=new URL(request.url).searchParams.get("v");
      if(old.has(version))await cache.delete(request);
    }
  }
}
async function removeEverything(){
  for(const name of await caches.keys())if(name.startsWith(PREFIX))await caches.delete(name);
  await self.registration.unregister();
}

// No skipWaiting: a new worker never takes over under an open page. Only the kill switch does.
self.addEventListener("install",event=>{
  if(!ENABLED){self.skipWaiting();return}
  event.waitUntil(install());
});
self.addEventListener("activate",event=>{
  if(!ENABLED){event.waitUntil(removeEverything());return}
  // claim() only matters for the very first install, when the open page has no worker yet.
  event.waitUntil(removeOldBuilds().then(()=>self.clients.claim()));
});

/** Files the page loaded before the worker was there, so a second visit works without a net. */
async function adopt(addresses){
  for(const address of addresses.slice(0,600)){
    try{
      const request=new Request(address);
      if(leaveAlone(request))continue;
      const key=storeKey(address),version=new URL(key).searchParams.get("v");
      if(await lookup(key)||(version&&version!==BUILD))continue;
      await keep(key,await fetch(request));
    }catch{/* one file missing is fine */}
  }
}
self.addEventListener("message",event=>{
  if(ENABLED&&event.data?.type==="folk-adopt"&&Array.isArray(event.data.urls))
    event.waitUntil(adopt(event.data.urls));
});

self.folkRules={leaveAlone,storeKey,buildIn,trim,SEEN_LIMIT,FILE_LIMIT,TIMEOUT};
