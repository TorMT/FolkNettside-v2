/* The "Uten nett" part of the settings page. */
import {bytes,clearVisited,loadList,removeGroup,saveGroup,savedGroups,shellSize,sizeText,storedCount,visitedSize} from "./offline-store.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {buildId,mayRegister} from "../platform/offline.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {stateMessage} from "../shell/page-parts.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const GROUPS=[
  ["tools","Verktøy","Alle beregninger og filvisere, med CoolProp og Python. Python-pakker som numpy og import av STEP-filer krever fortsatt nett."],
  ["projects","Prosjektene med 3D-modeller","3D-modellene, bildene og byggesidene. Nedlastinger (ZIP, PDF) er ikke med."]
];
/** Waits for the worker, which registers a moment after the first load of the site. */
async function workerReady(){
  if(!globalThis.caches||!navigator.serviceWorker)return false;
  if(!mayRegister({build:buildId(),protocol:location.protocol,hostname:location.hostname,search:location.search}))return false;
  return Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(done=>setTimeout(done,20000,false))]);
}

// A download goes on when the visitor looks at something else.
const running=new Map();
let redraw=()=>{};

const row=(title,text,control,extra="")=>
  `<div class="setting-row" ${extra}><div><strong>${title}</strong><small>${text}</small></div><div class="setting-control">${control}</div></div>`;

async function groupRow([id,title,text],list,saved){
  const files=list.groups[id].files,size=sizeText(bytes(files)),job=running.get(id);
  let state=`${size}.`,control=`<button class="btn primary" type="button" data-offline-save="${id}">Lagre</button>`;
  if(job){
    state=`<span data-offline-percent>${job.percent}</span> % av ${size}.`;
    control=`<progress max="100" value="${job.percent}" aria-label="Lagrer ${title}"></progress><button class="btn" type="button" data-offline-stop="${id}">Avbryt</button>`;
  }else if(saved[id]){
    const complete=await storedCount(files)===files.length;
    state=complete?`Lagret, ${size}.`:`Bare delvis lagret. Fullfør mens du har nett.`;
    control=`${complete?"":`<button class="btn primary" type="button" data-offline-save="${id}">Fullfør</button>`}<button class="btn" type="button" data-offline-remove="${id}">Slett</button>`;
  }
  return row(title,`${text} <span class="offline-state">${state}</span>`,control,`data-offline-group="${id}"`);
}

export async function mountOfflinePanel(root,{note=""}={}){
  const draw=async(message=note)=>{
    if(!root.isConnected)return;
    if(!await workerReady()){
      if(!root.isConnected)return;
      root.innerHTML=stateMessage({text:"Denne nettleseren lagrer ikke siden her. Det virker i den publiserte siden, ikke i privat vindu."});
      return;
    }
    let list;
    try{list=await loadList()}
    catch{root.innerHTML=stateMessage({kind:"error",text:"Fikk ikke hentet listen over filer. Prøv igjen når du har nett.",action:{label:"Prøv igjen",attributes:"data-offline-retry"}});return}
    const saved=await savedGroups(),visited=await visitedSize(),shell=await shellSize();
    const rows=(await Promise.all(GROUPS.filter(([id])=>list.groups[id]).map(group=>groupRow(group,list,saved)))).join("");
    if(!root.isConnected)return;
    root.innerHTML=`<div class="settings-card">${rows}
      ${row("Sider du har besøkt",`Lagres av seg selv, opptil 150 MB. De eldste fjernes først. <span class="offline-state">${visited.count?sizeText(visited.total):"Ingenting ennå"}.</span>`,
        visited.count?'<button class="btn" type="button" data-offline-clear>Slett</button>':"")}
      ${row("Selve siden",`Forsiden og menyene, så siden kan åpnes uten nett. <span class="offline-state">${shell.count?sizeText(shell.total):"Lagres nå"}.</span>`,"")}
      </div>
      <p class="settings-feedback" role="status">${message}</p>
      <div class="settings-note"><span>Fagfilene ligger hos NTNU og kan ikke lagres her. De krever nett. Vil du ha siden som app, velg «Legg til på Hjem-skjerm» eller «Installer» i nettleserens meny.</span></div>`;
  };
  redraw=draw;
  root.addEventListener("click",async event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if("offlineRetry" in button.dataset){await draw();return}
    const {offlineSave:save,offlineStop:stop,offlineRemove:remove}=button.dataset;
    if(save&&!running.has(save))await download(save);
    else if(stop)running.get(stop)?.controller.abort();
    else if(remove){await removeGroup(remove);await draw("Slettet.")}
    else if("offlineClear" in button.dataset){await clearVisited();await draw("Slettet.")}
  });
  async function download(id){
    const job={percent:0,controller:new AbortController()};
    running.set(id,job);
    let message="";
    try{
      const list=await loadList();
      navigator.storage?.persist?.().catch(()=>{});
      await redraw("");
      root.querySelector(`[data-offline-stop="${id}"]`)?.focus();
      const {failed}=await saveGroup(id,list,{signal:job.controller.signal,onProgress:(done,total)=>{
        job.percent=Math.floor(100*done/total);
        const at=document.querySelector(`[data-offline-group="${id}"]`);
        if(!at)return;
        const bar=at.querySelector("progress"),text=at.querySelector("[data-offline-percent]");
        if(bar)bar.value=job.percent;
        if(text)text.textContent=job.percent;
      }});
      message=job.controller.signal.aborted?"Avbrutt.":failed?`${failed} filer ble ikke hentet. Trykk «Fullfør» når nettet er bedre.`:"Lagret. Virker nå uten nett.";
    }catch(error){
      message=error?.name==="QuotaExceededError"?"Det er ikke plass nok på enheten.":"Fikk ikke lagret. Sjekk nettet og prøv igjen.";
    }
    running.delete(id);
    await redraw(message);
    // The pressed button is gone; keep the keyboard where it was.
    if(document.activeElement===document.body)document.querySelector(`[data-offline-group="${id}"] button`)?.focus();
  }
  await draw();
}
