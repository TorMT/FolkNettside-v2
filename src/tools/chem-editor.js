import {pageHead,stateMessage} from "../shell/page-parts.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {getKekule} from "../vendor/kekule-runtime.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {CHEM_IMPORT_EXTENSIONS,acceptedChemFile,chemActionForEvent,chemImportFormat} from "./chem-editor-core.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {relayoutMolfile,smilesToMolfile} from "./chem-smiles.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {translateHints,translateKekule} from "./chem-editor-nb.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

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

const loading=()=>'<div class="chem-placeholder">'+stateMessage({kind:"loading",text:"Laster tegneverktøyet …"})+"</div>";

export function chemEditorHTML(){
  const button=(action,label,primary)=>'<button class="btn'+(primary?" primary":"")+'" data-chem-action="'+action+'">'+label+'</button>';
  const group=(label,buttons)=>'<div class="chem-group" role="group" aria-label="'+label+'">'+buttons+'</div>';
  const keys=[["Ny","N"],["Importer","I"],["Angre","Z"],["Gjør om","Y"],["Rydd opp","L"],["Lagre MOL","M"],["Lagre SMILES","E"],["Kopier SMILES","K"]];
  return '<main class="section tool-page chem-tool" id="main" tabindex="-1">'+
    pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Molekyltegner",lead:"Tegn molekyler, hent inn filer og lagre som MOL eller SMILES."})+
    '<section class="chem-toolbar" aria-label="Verktøylinje">'+
      group("Fil",button("new","Ny")+button("import","Importer"))+
      group("Rediger",button("undo","Angre")+button("redo","Gjør om")+button("clean","Rydd opp"))+
      group("Eksporter",button("exportSmiles","Lagre SMILES",true)+button("exportMol","Lagre MOL")+button("copySmiles","Kopier SMILES"))+
      group("Hjelp",button("tips","Snarveier"))+
    '</section>'+
    '<div class="chem-state"><strong id="chem-status" role="status"></strong><span id="chem-message"></span></div>'+
    '<div id="chem-composer" class="chem-composer">'+loading()+'</div>'+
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
  // Pop-up tool menus can be placed directly under body.
  const hints=translateHints(root.ownerDocument?.body||document.body);

  function setStatus(left,right=""){
    if(status)status.textContent=left;
    if(message)message.textContent=right;
  }

  function showLoadError(error){
    console.error(error);
    host.innerHTML='<div class="chem-placeholder error">'+stateMessage({kind:"error",title:"Tegneverktøyet kunne ikke lastes",text:"Sjekk nettforbindelsen og prøv igjen.",action:{label:"Prøv igjen"}})+'</div>';
    host.querySelector("button").addEventListener("click",()=>ensureComposer().catch(()=>{}));
    setStatus("");
  }

  async function ensureComposer(){
    if(composer)return composer;
    setStatus("");
    host.classList.remove("ready");
    host.innerHTML=loading();
    let Kekule;
    try{Kekule=await getKekule()}
    catch(error){if(!disposed)showLoadError(error);throw error}
    if(disposed)throw new Error("Editor was disposed during load");
    host.replaceChildren();
    host.classList.add("ready");
    // Kekule takes over the size of its own element, so it gets one inside the frame.
    const board=document.createElement("div");host.append(board);
    translateKekule(Kekule);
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

  // The whole drawing as text, or "" when there are no atoms in it.
  function drawingAs(active,format){
    const {IO}=globalThis.Kekule,current=active.getChemObj();
    // Kekule throws when asked to write a drawing without atoms.
    const hasAtoms=object=>object?.getNodeCount?.()>0||
      Array.from({length:object?.getChildCount?.()||0},(_,i)=>object.getChildAt(i)).some(hasAtoms);
    if(!hasAtoms(current))return "";
    const molfile=IO.saveFormatData(current,"mol");
    return format==="mol"?molfile:IO.saveFormatData(current,format);
  }

  async function save(format,filename){
    const text=drawingAs(await ensureComposer(),format);
    if(!text){setStatus("Ingenting å lagre","Tegn eller hent inn et molekyl først.");return}
    downloadText(filename,text);
    setStatus("Lagret "+filename,text.length+" tegn");
  }

  async function copySmiles(){
    const text=drawingAs(await ensureComposer(),"smi");
    if(!text){setStatus("Ingenting å kopiere","Tegn eller hent inn et molekyl først.");return}
    try{await navigator.clipboard.writeText(text)}
    catch(error){console.warn(error);setStatus("Kunne ikke kopiere","Nettleseren tillot det ikke. Bruk «Lagre SMILES».");return}
    setStatus("SMILES kopiert",text.slice(0,120));
  }

  function clean(active){
    const {IO}=globalThis.Kekule,molfile=drawingAs(active,"mol");
    const result=molfile&&relayoutMolfile(molfile);
    if(!result){setStatus("Ingenting å rydde opp i");return}
    if(result.stereo){setStatus("Ikke ryddet","Tegningen har kilebindinger, og de kan bli feil hvis atomene flyttes.");return}
    active.setChemObj(IO.loadFormatData(result.molfile,"mol"));
    setStatus("Ryddet opp i tegningen","Angre henter tilbake slik den var.");
  }

  async function action(name){
    try{
      if(name==="tips"){tips?.showModal?.();return}
      if(name==="import"){await ensureComposer();fileInput.click();return}
      const active=await ensureComposer();
      if(name==="new"){active.setChemObj(new globalThis.Kekule.StructureFragment());setStatus("Ny tegning");return}
      if(name==="undo"){active.undo();setStatus("Angret");return}
      if(name==="redo"){active.redo();setStatus("Gjort om");return}
      if(name==="clean"){clean(active);return}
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
      if(!acceptedChemFile(file.name))throw new Error("Velg en MOL-, SDF-, RXN-, CML-, JSON-, KCX- eller SMILES-fil.");
      const active=await ensureComposer();
      const text=await file.text();
      let format=chemImportFormat(file.name,text),data=text,note="";
      if(format==="smi"){
        const result=smilesToMolfile(text);
        format="mol";data=result.molfile;
        if(result.stereo)note="Romlig form (@, / og \\) er ikke tatt med.";
      }
      let obj=null;
      try{obj=globalThis.Kekule.IO.loadFormatData(data,format)}
      catch(error){console.warn(error)}
      if(!obj)throw new Error("Innholdet kunne ikke leses. Sjekk at filen ikke er skadet.");
      active.setChemObj(obj);
      setStatus("Hentet inn "+file.name,note);
    }catch(error){
      console.warn(error);
      setStatus("Kunne ikke hente inn filen",error.message);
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
      disposed=true;observer.disconnect();hints.disconnect();
      document.removeEventListener("keydown",keyHandler,true);
      window.removeEventListener("resize",resize);
      clickHandlers.forEach(([button,handler])=>button.removeEventListener("click",handler));
      try{composer?.finalize?.()}catch{}
      fileInput.remove();
    }
  };
}