import {getKekule} from "../vendor/kekule-runtime.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {CHEM_IMPORT_EXTENSIONS,chemActionForEvent} from "./chem-editor-core.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";

function downloadText(filename,text){
  const blob=new Blob([text],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function chemEditorHTML(){
  const button=(action,label,primary)=>'<button class="btn'+(primary?" primary":"")+'" data-chem-action="'+action+'">'+label+'</button>';
  const group=(label,buttons)=>'<div class="chem-group" role="group" aria-label="'+label+'">'+buttons+'</div>';
  const keys=[["Ny","N"],["Importer","I"],["Angre","Z"],["Gjør om","Y"],["Rydd opp","L"],["Lagre MOL","M"],["Lagre SMILES","E"],["Kopier SMILES","K"]];
  return '<main class="section tool-page chem-tool" id="main" tabindex="-1">'+
    '<p class="crumbs"><a href="#/tools">Verktøy</a></p>'+
    '<h1>Molekyltegner</h1>'+
    '<p class="muted">Tegn molekyler, hent inn filer og lagre som MOL eller SMILES.</p>'+
    '<section class="chem-toolbar" aria-label="Verktøylinje">'+
      group("Fil",button("new","Ny")+button("import","Importer"))+
      group("Rediger",button("undo","Angre")+button("redo","Gjør om")+button("clean","Rydd opp"))+
      group("Eksporter",button("exportSmiles","Lagre SMILES",true)+button("exportMol","Lagre MOL")+button("copySmiles","Kopier SMILES"))+
      group("Hjelp",button("tips","Snarveier"))+
    '</section>'+
    '<div class="chem-state"><strong id="chem-status" role="status">Laster tegneverktøyet …</strong><span id="chem-message"></span></div>'+
    '<div id="chem-composer" class="chem-composer"><div class="chem-placeholder">Laster tegneverktøyet …</div></div>'+
    '<dialog id="chem-tips" class="chem-tips"><form method="dialog"><h2>Snarveier</h2><p>Hold Ctrl (Cmd på Mac) og trykk:</p><dl>'+
      keys.map(([label,key])=>'<div><dt>'+label+'</dt><dd><kbd>'+key+'</kbd></dd></div>').join("")+
    '</dl><p>Tegneverktøyene ligger i menyene inne i selve tegneflaten.</p><button class="btn primary">Lukk</button></form></dialog>'+
  '</main>';
}

export async function bindChemEditor(root){
  const host=root.querySelector("#chem-composer");
  const status=root.querySelector("#chem-status");
  const message=root.querySelector("#chem-message");
  const tips=root.querySelector("#chem-tips");
  const fileInput=document.createElement("input");
  fileInput.type="file";
  fileInput.accept=CHEM_IMPORT_EXTENSIONS.map(ext=>"."+ext).join(",");
  fileInput.hidden=true;
  root.append(fileInput);

  let composer=null;
  let disposed=false;

  function setStatus(left,right=""){
    if(status)status.textContent=left;
    if(message)message.textContent=right;
  }

  function showLoadError(error){
    console.error(error);
    host.innerHTML='<div class="chem-placeholder error"><h2>Tegneverktøyet kunne ikke lastes</h2><p>Sjekk nettforbindelsen og prøv igjen.</p><button class="btn primary" type="button">Prøv igjen</button></div>';
    host.querySelector("button").addEventListener("click",()=>ensureComposer().catch(()=>{}));
    setStatus("Ikke lastet");
  }

  async function ensureComposer(){
    if(composer)return composer;
    setStatus("Laster tegneverktøyet …");
    host.classList.remove("ready");
    host.innerHTML='<div class="chem-placeholder">Laster tegneverktøyet …</div>';
    let Kekule;
    try{Kekule=await getKekule()}
    catch(error){if(!disposed)showLoadError(error);throw error}
    if(disposed)throw new Error("Editor was disposed during load");
    host.replaceChildren();
    host.classList.add("ready");
    // Kekule takes over the size of its own element, so it gets one inside the frame.
    const board=document.createElement("div");host.append(board);
    composer=new Kekule.Editor.Composer(board);
    composer.setEnableOperHistory(true);
    composer.setChemObj(new Kekule.StructureFragment());
    fit();
    setStatus("Klar til tegning");
    return composer;
  }

  // Kekule sizes its canvas in pixels, so it follows the frame.
  function fit(){
    if(composer&&host.clientWidth>0)composer.setDimension(host.clientWidth+"px",host.clientHeight+"px");
  }
  const observer=new ResizeObserver(fit);observer.observe(host);

  async function save(format,filename){
    const active=await ensureComposer();
    const Kekule=globalThis.Kekule;
    const text=Kekule.IO.saveFormatData(active.getChemObj(),format);
    downloadText(filename,text);
    setStatus("Lagret "+filename,text.length+" tegn");
    return text;
  }

  async function copySmiles(){
    const active=await ensureComposer();
    const text=globalThis.Kekule.IO.saveFormatData(active.getChemObj(),"smi");
    await navigator.clipboard.writeText(text);
    setStatus("SMILES kopiert",text.slice(0,120));
    return text;
  }

  async function action(name){
    try{
      if(name==="tips"){tips?.showModal?.();return}
      if(name==="import"){await ensureComposer();fileInput.click();return}
      const active=await ensureComposer();
      if(name==="new"){active.setChemObj(new globalThis.Kekule.StructureFragment());setStatus("Ny tegning");return}
      if(name==="undo"){active.undo();setStatus("Angret");return}
      if(name==="redo"){active.redo();setStatus("Gjort om");return}
      if(name==="clean"){active.execCommand?.("clean");setStatus("Ryddet opp i tegningen");return}
      if(name==="exportMol"){await save("mol","structure.mol");return}
      if(name==="exportSmiles"){await save("smi","structure.smi");return}
      if(name==="copySmiles"){await copySmiles();return}
    }catch(error){
      // A load failure already has its own message in the drawing area.
      if(composer){console.error(error);setStatus("Noe gikk galt","Handlingen kunne ikke utføres.")}
    }
  }

  const clickHandlers=[];
  root.querySelectorAll("[data-chem-action]").forEach(button=>{
    const handler=()=>action(button.dataset.chemAction);
    button.addEventListener("click",handler);
    clickHandlers.push([button,handler]);
  });

  fileInput.addEventListener("change",async()=>{
    const file=fileInput.files?.[0];
    if(!file)return;
    try{
      const active=await ensureComposer();
      const text=await file.text();
      const obj=globalThis.Kekule.IO.loadFormatData(text,null);
      if(!obj)throw new Error("Format not recognized");
      active.setChemObj(obj);
      setStatus("Hentet inn "+file.name);
    }catch(error){
      console.error(error);
      setStatus("Kunne ikke hente inn filen","Filformatet ble ikke gjenkjent.");
    }finally{
      fileInput.value="";
    }
  });

  const keyHandler=event=>{
    const target=event.target;
    if(target&&(target.tagName==="INPUT"||target.tagName==="TEXTAREA"||target.isContentEditable))return;
    const name=chemActionForEvent(event);
    if(!name)return;
    event.preventDefault();
    event.stopPropagation();
    action(name);
  };
  document.addEventListener("keydown",keyHandler,true);

  const resize=()=>{
    try{composer?.resize?.();composer?.updateSize?.();composer?.refresh?.()}catch{}
  };
  window.addEventListener("resize",resize);

  ensureComposer().catch(()=>{});

  return {
    cleanup(){
      disposed=true;observer.disconnect();
      document.removeEventListener("keydown",keyHandler,true);
      window.removeEventListener("resize",resize);
      clickHandlers.forEach(([button,handler])=>button.removeEventListener("click",handler));
      try{composer?.finalize?.()}catch{}
      fileInput.remove();
    }
  };
}