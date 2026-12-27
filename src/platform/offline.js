/* The page's side of use without a net: registration, the manifest and the calm line.
   The rules for what is stored are in sw.js; docs/OFFLINE.md describes the whole. */

const PAGE_NEEDS_NET=[
  [/^\/(?:courses|study|viewer)(?:\/|$)/,"Uten nett: fagfilene ligger hos NTNU og krever nett."],
  [/^\/diverse\/matpris/,"Uten nett: matprisene hentes fra nettet."],
  [/^\/diverse\/bilder/,"Uten nett: bildene hentes fra nettet."],
  [/^\/diverse\/brewing/,"Uten nett: bryggeserveren og Google Drive krever nett."],
  [/^\/diverse\/(?:diving|dive-map)/,"Uten nett: selve kartet krever nett."]
];

/** The sentence to show, or "" when there is nothing to say. */
export function offlineLine({online=true,stored=false,path="/"}={}){
  if(!online)return PAGE_NEEDS_NET.find(([pattern])=>pattern.test(path))?.[1]||"Uten nett: viser det som er lagret.";
  return stored?"Tregt eller manglende nett: viser det som er lagret.":"";
}

/** Registration needs a production build over https; on localhost only with ?sw=1. */
export function mayRegister({build="",protocol="",hostname="",search=""}={}){
  if(!build)return false;
  if(new URLSearchParams(search).get("sw")==="1")return true;
  return protocol==="https:"&&!["localhost","127.0.0.1","[::1]"].includes(hostname);
}

export const buildId=()=>document.querySelector('meta[name="folk-offline"]')?.content||"";

function addManifest(){
  if(document.querySelector('link[rel="manifest"]'))return;
  const link=document.createElement("link");
  link.rel="manifest";link.href="./manifest.webmanifest";
  document.head.append(link);
}

function watchNet(){
  let stored=document.documentElement.dataset.stored==="1",newer=false,line=null;
  const show=()=>{
    const text=newer?"En nyere utgave av siden er klar.":
      offlineLine({online:navigator.onLine!==false,stored,path:location.hash.slice(1).split("?")[0]});
    if(!text){line?.remove();line=null;document.body.classList.remove("has-net-line");return}
    if(!line){
      line=document.createElement("div");
      line.className="net-line";line.setAttribute("role","status");
      line.append(document.createElement("span"));
      document.body.append(line);
      document.body.classList.add("has-net-line");
    }
    if(line.firstChild.textContent!==text)line.firstChild.textContent=text;
    const reload=(newer||stored)&&navigator.onLine!==false;
    if(reload&&!line.querySelector("button")){
      const button=document.createElement("button");
      button.type="button";button.textContent="Last på nytt";
      button.addEventListener("click",()=>location.reload());
      line.append(button);
    }else if(!reload)line.querySelector("button")?.remove();
  };
  window.addEventListener("online",show);
  window.addEventListener("offline",show);
  window.addEventListener("hashchange",show);
  navigator.serviceWorker?.addEventListener("message",event=>{
    if(event.data?.type==="folk-stored")stored=true;
    else if(event.data?.type==="folk-newer")newer=true;
    else return;
    show();
  });
  navigator.serviceWorker?.startMessages?.();
  show();
}

/** The kill switch: a build without the meta tag removes what an earlier one set up. */
async function removeWorker(){
  const registration=await navigator.serviceWorker?.getRegistration("./");
  if(registration?.scope===new URL("./",location.href).href)await registration.unregister();
  for(const name of await caches.keys())if(name.startsWith("folk-offline-"))await caches.delete(name);
}

async function register(){
  await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"});
  const registration=await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)
    await new Promise(done=>{navigator.serviceWorker.addEventListener("controllerchange",done,{once:true});setTimeout(done,3000)});
  // What this first load fetched went past the worker.
  registration.active?.postMessage({type:"folk-adopt",
    urls:performance.getEntriesByType("resource").map(entry=>entry.name)});
  const {refreshSaved}=await import("../settings/offline-store.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7");
  await refreshSaved();
}

export function initOffline({proff=false}={}){
  // The professional view stays a plain web page: no install offer and no worker.
  if(proff){window.addEventListener("beforeinstallprompt",event=>event.preventDefault());return}
  addManifest();
  watchNet();
  // The list of loaded files is handed to the worker; the default holds only 250.
  performance.setResourceTimingBufferSize?.(600);
  if(!("serviceWorker" in navigator)||!globalThis.caches)return;
  if(!buildId()){
    // Without the build's meta tag this is either the source tree or the kill switch.
    removeWorker().catch(()=>{});
    return;
  }
  if(!mayRegister({build:buildId(),protocol:location.protocol,hostname:location.hostname,search:location.search}))return;
  // After the page is up, so storing it never slows the first view.
  const start=()=>setTimeout(()=>register().catch(()=>{}),1500);
  if(document.readyState==="complete")start();
  else window.addEventListener("load",start,{once:true});
}
