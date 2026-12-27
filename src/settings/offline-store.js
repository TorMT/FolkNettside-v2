/* "Lagre for bruk uten nett": downloads the groups the build lists in offline-files.json into
   their own cache, which sw.js reads. Nothing here is counted against the limit for visited files. */
const SAVED="folk-offline-saved",META="folk-offline-meta",SHELL="folk-offline-shell",SEEN="folk-offline-seen";
const address=path=>new URL(path,new URL("./",document.baseURI)).href;
const metaKey=name=>address("__offline__/"+name);

async function readMeta(name){
  const stored=await (await caches.open(META)).match(metaKey(name));
  return stored?stored.json():null;
}
async function writeMeta(name,value){
  await (await caches.open(META)).put(metaKey(name),
    new Response(JSON.stringify(value),{headers:{"content-type":"application/json"}}));
}

export async function loadList(){
  const response=await fetch("./offline-files.json",{cache:"no-cache"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  return response.json();
}
export const bytes=files=>files.reduce((sum,file)=>sum+file[1],0);
export const sizeText=size=>size<1024*1024
  ?Math.max(1,Math.round(size/1024))+" kB"
  :(size/1024/1024).toLocaleString("nb-NO",{maximumFractionDigits:1})+" MB";

/** {group: {paths: {path: hash}, build}} for what the visitor has chosen. */
export async function savedGroups(){return await readMeta("saved")||{}}

/** How many of the group's files are stored now. */
export async function storedCount(files){
  const cache=await caches.open(SAVED);
  const have=new Set((await cache.keys()).map(request=>request.url));
  return files.filter(([path])=>have.has(address(path))).length;
}

/** Downloads a group. Files that are stored and unchanged are not downloaded again. */
export async function saveGroup(id,list,{onProgress=()=>{},signal}={}){
  const files=list.groups[id].files,cache=await caches.open(SAVED),saved=await savedGroups();
  const before={};
  for(const group of Object.values(saved))Object.assign(before,group.paths);
  // A new build renames every ?v= address. A file with the same content is copied, not downloaded.
  const bare=path=>path.split("?")[0];
  const older=new Map(Object.entries(before).map(([path,hash])=>[bare(path)+" "+hash,path]));
  const total=bytes(files);
  let done=0,failed=0,next=0;
  const record={build:list.build,paths:{}};
  const save=async()=>{saved[id]=record;await writeMeta("saved",saved)};
  // Noted at once, so that a download that is broken off shows as incomplete.
  await save();
  const one=async([path,size,hash])=>{
    const key=address(path);
    try{
      const earlier=older.get(bare(path)+" "+hash);
      const copy=earlier&&await cache.match(address(earlier),{ignoreVary:true});
      if(copy){
        if(earlier!==path)await cache.put(key,copy);
      }else{
        const response=await fetch(key,{cache:"no-cache",signal});
        if(!response.ok)throw new Error("HTTP "+response.status);
        const body=await response.blob(),headers=new Headers(response.headers);
        headers.delete("content-encoding");
        headers.set("x-folk-size",String(body.size));
        await cache.put(key,new Response(body,{status:200,headers}));
      }
      record.paths[path]=hash;
    }catch(error){
      if(error?.name==="QuotaExceededError")throw error;
      failed++;
    }
    done+=size;
    onProgress(done,total);
  };
  await Promise.all(Array.from({length:4},async()=>{
    while(next<files.length&&!signal?.aborted)await one(files[next++]);
  }));
  await save();
  return {failed};
}

/** Removes a group, but not the files another chosen group also needs. */
export async function removeGroup(id){
  const saved=await savedGroups(),mine=saved[id];
  delete saved[id];
  const still=new Set(Object.values(saved).flatMap(group=>Object.keys(group.paths)));
  const cache=await caches.open(SAVED);
  if(!Object.keys(saved).length)for(const request of await cache.keys())await cache.delete(request);
  else for(const path of Object.keys(mine?.paths||{}))if(!still.has(path))await cache.delete(address(path));
  await writeMeta("saved",saved);
}

async function cacheSize(name){
  const cache=await caches.open(name);
  let total=0,count=0;
  for(const request of await cache.keys()){
    const response=await cache.match(request,{ignoreVary:true});
    total+=Number(response?.headers.get("x-folk-size"))||0;
    count++;
  }
  return {total,count};
}
export const visitedSize=()=>cacheSize(SEEN);
export const shellSize=()=>cacheSize(SHELL);
export const clearVisited=()=>caches.delete(SEEN);

/** After a new build: brings the chosen groups up to date, while there is a net. */
export async function refreshSaved(){
  const saved=await savedGroups();
  if(!Object.keys(saved).length||!navigator.onLine)return;
  const list=await loadList();
  for(const id of Object.keys(saved)){
    if(!list.groups[id])continue;
    if(saved[id].build!==list.build||await storedCount(list.groups[id].files)<list.groups[id].files.length)
      await saveGroup(id,list);
  }
}
