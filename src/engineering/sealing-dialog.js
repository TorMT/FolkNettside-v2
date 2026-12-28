// «Tett modellen»: shows what sealing would change. Nothing is used before the visitor accepts it.
import {defaultGap,sealedDocument,sealedSTL,worldSoup} from "../model/hull-sealing.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";
import {norwegianMessage} from "./messages.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";

const nb=(value,digits)=>Number(value).toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});
const amount=value=>nb(value,value>=100?1:value>=1?2:value>=.01?4:6);
const count=value=>Number(value).toLocaleString("nb-NO");
const size=value=>value.map(v=>nb(v,v>=100?1:v>=1?2:3)).join(" × ")+" m";

/** Rows of the before/after table: [name, before, after, change]. */
export function sealingRows(result){
  const {before,after}=result;
  const volume=before.volume===null?"kan ikke måles (åpen flate)":amount(before.volume)+" m³";
  const change=before.volume?((after.volume/before.volume-1)*100):null;
  return [
    ["Trekanter",count(before.triangles),count(after.triangles),""],
    ["Åpne kanter",count(before.boundaryEdges),count(after.boundaryEdges),""],
    ["Kanter med mer enn to flater",count(before.nonManifoldEdges),count(after.nonManifoldEdges),""],
    ["Volum",volume,amount(after.volume)+" m³",change===null?"":(change>0?"+":"")+nb(change,2)+" %"],
    ["Overflate",amount(before.area)+" m²",amount(after.area)+" m²",
      result.areaAdded?amount(result.areaAdded)+" m² nytt lokk":""],
    ["Mål (L × B × H)",size(before.size),size(after.size),""]
  ];
}

export function openSealingDialog({modelDocument,selectedIds,fileName="skrog",onAccept,
  mountScene,downloadBlob,createWorker=()=>new Worker(new URL("../model/hull-sealing-worker.js?v=4765c12418da706e530dab12d03c74bd8ec75cae",import.meta.url),{type:"module"})}){
  document.querySelector("dialog.sealing")?.remove();
  const soup=worldSoup(modelDocument,selectedIds);
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<soup.positions.length;i++){const d=i%3,v=soup.positions[i];if(v<low[d])low[d]=v;if(v>high[d])high[d]=v}
  const gapMm=defaultGap(high.map((v,i)=>v-low[i]))*1000;

  const dialog=document.createElement("dialog");
  dialog.className="sealing";
  dialog.setAttribute("aria-labelledby","sealing-title");
  dialog.innerHTML=`<header><h2 id="sealing-title">Tett modellen</h2>
      <button type="button" class="btn" data-sealing="close">Lukk</button></header>
    <p>Lager én lukket flate av ${selectedIds.length===1?"den valgte flaten":"de "+selectedIds.length+" valgte flatene"}. Du ser hva som endres før noe tas i bruk.</p>
    <details class="sealing-options"><summary>Innstillinger</summary>
      <label class="field"><span>Største glipe som lukkes (mm)</span><input type="number" id="sealing-gap" min="0" step="any" value="${Number(gapMm.toPrecision(3))}"></label>
      <label class="check"><input type="checkbox" id="sealing-mirror" checked> Speil et halvt skrog</label>
      <label class="check"><input type="checkbox" id="sealing-voxel"> Lag hele flaten på nytt fra et rutenett</label>
      <button type="button" class="btn" data-sealing="run">Tett på nytt</button>
    </details>
    <p class="sealing-status" role="status" aria-live="polite"></p>
    <button type="button" class="btn" data-sealing="cancel" hidden>Avbryt</button>
    <div class="sealing-result" hidden></div>`;
  document.body.append(dialog);
  const status=dialog.querySelector(".sealing-status"),cancel=dialog.querySelector("[data-sealing=cancel]");
  const output=dialog.querySelector(".sealing-result"),run=dialog.querySelector("[data-sealing=run]");
  let worker=null,scene=null,result=null,preview=null,generation=0;

  function stop(){worker?.terminate();worker=null;cancel.hidden=true;run.disabled=false}
  function clear(){generation++;scene?.cleanup();scene=null;result=preview=null;output.hidden=true;output.innerHTML=""}
  function close(){stop();clear();window.removeEventListener("hashchange",close);dialog.close?.();dialog.remove()}

  function show(){
    preview=sealedDocument(modelDocument,selectedIds,result);
    const hull=preview.components.at(-1);
    const added=result.method==="voxel"
      ?`Hele flaten er ny, med oppløsning ${nb(result.resolution*1000,0)} mm.`
      :result.newFaces.some(Boolean)?"Nye flater er markert med oransje.":"Ingen nye flater er lagt til.";
    const failed=result.status==="failed";
    status.textContent=failed?"Modellen kunne ikke tettes helt.":
      result.status==="already"?"Modellen er allerede tett. Det er ingenting å endre.":"Ferdig. Ingenting er endret ennå.";
    output.innerHTML=`${failed?`<ul>${result.errors.map(e=>`<li>${norwegianMessage(e)}</li>`).join("")}</ul>`:""}
      <table><thead><tr><th scope="col"></th><th scope="col">Før</th><th scope="col">Etter</th></tr></thead><tbody>${
        sealingRows(result).map(([name,before,after,change])=>
          `<tr><th scope="row">${name}</th><td>${before}</td><td>${after}${change?`<small>${change}</small>`:""}</td></tr>`).join("")
      }</tbody></table>
      ${result.steps.length?`<ul class="sealing-steps">${result.steps.map(step=>`<li>${step}</li>`).join("")}</ul>`:""}
      <p>${added}</p>
      <div class="sealing-view"></div>
      <div class="sealing-actions">
        ${failed||result.status==="already"?"":`<button type="button" class="btn primary" data-sealing="accept">Bruk det tettede skroget</button>`}
        ${failed?"":`<button type="button" class="btn" data-sealing="download">Last ned STL (meter)</button>`}
        <button type="button" class="btn" data-sealing="close">Forkast</button>
      </div>`;
    output.hidden=false;
    const mine=generation;
    mountScene(output.querySelector(".sealing-view"),{...preview,components:[hull]},{showSidebar:false}).then(handle=>{
      if(mine!==generation)handle.cleanup();else scene=handle;
    }).catch(error=>{
      const view=output.querySelector(".sealing-view");
      if(view&&mine===generation)view.textContent="3D-visningen virker ikke: "+norwegianMessage(error);
    });
  }

  function start(){
    stop();clear();
    const gap=Number(dialog.querySelector("#sealing-gap").value);
    status.textContent="Starter …";cancel.hidden=false;run.disabled=true;
    const fail=message=>{stop();status.textContent="Kunne ikke tette modellen: "+norwegianMessage(message)};
    try{worker=createWorker()}catch(error){return fail(error.message)}
    worker.onmessage=event=>{
      const data=event.data;
      if(data.progress)status.textContent=data.progress+" …";
      else if(data.error)fail(data.error);
      else{stop();result=data.result;show()}
    };
    worker.onerror=event=>fail(event.message||"Arbeidet kunne ikke starte");
    worker.postMessage({model:modelDocument,selectedIds,options:{
      gap:Number.isFinite(gap)&&gap>=0?gap/1000:null,
      mirror:dialog.querySelector("#sealing-mirror").checked,
      voxel:dialog.querySelector("#sealing-voxel").checked}});
  }

  dialog.addEventListener("click",event=>{
    const action=event.target.closest("[data-sealing]")?.dataset.sealing;
    if(action==="close")close();
    else if(action==="run")start();
    else if(action==="cancel"){stop();status.textContent="Avbrutt. Ingenting er endret."}
    else if(action==="download")downloadBlob(new Blob([sealedSTL(result.geometry)],{type:"model/stl"}),
      fileName.replace(/\.[a-z0-9]+$/i,"")+"-tettet.stl");
    else if(action==="accept"){const accepted=preview,info=result;close();onAccept(accepted,info)}
  });
  dialog.addEventListener("cancel",event=>{event.preventDefault();close()});
  window.addEventListener("hashchange",close);
  dialog.showModal();
  start();
  return {close};
}
