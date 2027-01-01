import {pageHead,stateMessage} from "../shell/page-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {fileFieldHTML,showFileNames} from "../tools/file-field.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {norwegianMessage} from "./messages.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {MUNIN_PARTS,annotateMunin} from "./munin-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {DIVE_PARTS,annotateDive} from "./dive-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {DPV_PARTS,annotateDpv} from "./dpv-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {parseCADBuffer,isCADFile} from "../model/parsers/cad-runtime.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {parseGLB} from "../model/parsers/gltf.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {parseSTL} from "../model/parsers/stl.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {formatMeters,modelExtentMeters,unitPlausibilityAdvisory} from "../model/model-extent.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {parse3MF} from "../model/parsers/three-mf.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {renderModelWorkbench} from "../viewers/model-workbench.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {renderFusionPackage} from "../viewers/fusion-package-view.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {parseFusionEngineeringBundle} from "../model/parsers/fusion-engineering-bundle.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {fusionEngineeringReportHTML} from "./fusion-engineering-report.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {downloadFusionScriptPackage} from "./fusion-installer.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {mountAutodeskHubBrowser} from "./fusion-hub-browser.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {createModelDocument} from "../model/model-document.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {boxMesh} from "../hydro/fixtures.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

/** Verified public originals on the NTNU file server; never mirrored to GitHub. */
export const MUNIN_CAD_SOURCES=Object.freeze({
 f3z:"https://tormt.folk.ntnu.no/diverse/Njord/filer/MuninTing/NJ26_MUN_HULL_ASM_MASTER.f3z",
 step:"https://tormt.folk.ntnu.no/diverse/Njord/filer/MuninTing/NJ26_MUN_HULL_ASM_MASTER.step",
 drawing:"https://tormt.folk.ntnu.no/diverse/Njord/filer/MuninTing/NJ26_MUN_HULL_ASM_MASTER%20Drawing%20v1.pdf"
});
/** Full rev B3 assembly STEP (19 MB) on the owner's NTNU web space; step.php adds the CORS header for GitHub Pages. */
export const DIVE_STEP_URL="https://tormt.folk.ntnu.no/diverse/Dykkecomputer/step.php";
export const DIVE_STEP_DOWNLOAD="https://tormt.folk.ntnu.no/diverse/Dykkecomputer/dykkecomputer-revB3-sammenstilling.step";
export const DIVE_PREVIEW_URL=new URL("../../assets/models/dykkecomputer-revb3.glb",import.meta.url).href;
export const DPV_PREVIEW_URL=new URL("../../assets/models/dpv-reva2.glb",import.meta.url).href;
export const MUNIN_PREVIEW_URL=new URL("../../assets/models/munin-mobile-preview.glb",import.meta.url).href;
export function cadToolHTML(){
 return `<main class="section engineering-cad-page" id="main" tabindex="-1">
 ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"CAD",lead:"Se modeller i 3D, med deler, mål og masse. Målene leses av 3D-visningen og er omtrentlige."})}
 <section class="cad-local-import" aria-labelledby="cad-import-heading">
  <header><div><h2 id="cad-import-heading" class="sr-only">Åpne en modell</h2>
    <p class="muted">Filen blir i nettleseren din. Fusion-filer (.f3z og .f3d) viser innhold og bilde. Bruk Fusion-skriptet lenger ned for å få med form og masse.</p></div></header>
  <label for="cad-import-file" id="cad-drop-zone" class="cad-drop-zone">
    <strong>Slipp en fil her</strong>
    <span>eller velg en fra enheten. ZIP, STEP, IGES, BREP, STL, 3MF, F3D og F3Z, opptil 55 MB.</span>
  </label>
  <div class="cad-import-bar">
   ${fileFieldHTML({id:"cad-import-file",label:"Modellfil",accept:".step,.stp,.iges,.igs,.brep,.stl,.3mf,.f3d,.f3z,.zip"})}
   <label>Enhet i filen (STL og BREP)
    <select id="cad-brep-units"><option value="millimeter">mm</option><option value="meter">m</option><option value="inch">tommer</option><option value="centimeter">cm</option></select>
   </label>
   <button class="btn" id="cad-import-cancel" type="button" disabled>Avbryt</button>
  </div>
  <p id="cad-import-status" role="status" aria-live="polite">Velg en fil eller vis et eksempel.</p>
 </section>
 <section id="cad-geometry-stage" class="cad-geometry-stage" aria-label="3D-visning"></section>
 <h2 class="cad-heading">Modeller fra prosjektene</h2>
 <div class="cad-examples">
 <section class="cad-example-munin" aria-labelledby="cad-munin-heading">
  <img src="./assets/engineering/munin.webp" alt="" loading="lazy" decoding="async">
  <h3 id="cad-munin-heading">Munin</h3>
  <p>Katamaranen fra Njord, med to skrog, fire thrustere og 130 deler. Omtrent 1,02 × 0,89 × 0,81 m.</p>
  <button class="btn" data-cad-munin-preview type="button">Vis Munin i 3D</button>
  <details><summary>Filer</summary><div class="cad-munin-actions">
   <a href="${MUNIN_CAD_SOURCES.step}" target="_blank" rel="noopener noreferrer">STEP (37 MB)</a>
   <a href="${MUNIN_CAD_SOURCES.f3z}" target="_blank" rel="noopener noreferrer">Fusion-fil (.f3z)</a>
   <a href="${MUNIN_CAD_SOURCES.drawing}" target="_blank" rel="noopener noreferrer">Tegning (PDF)</a>
   <button data-cad-munin-choose type="button">Åpne en fil du har lastet ned</button></div></details>
 </section>
 <section class="cad-example-munin" aria-labelledby="cad-dive-heading">
  <img src="./assets/scenes/dykkecomputer.webp" alt="" loading="lazy" decoding="async">
  <h3 id="cad-dive-heading">Dykkecomputer</h3>
  <p>Rev B3 med 120 deler: hus i aluminium og POM, skjerm, kretskort, batteri og spoler.</p>
  <button class="btn" data-cad-dive-preview type="button">Vis dykkecomputeren i 3D</button>
  <details><summary>Filer</summary><div class="cad-example-actions">
   <button data-cad-dive-step type="button">Åpne hele STEP-filen her (19 MB)</button>
   <a href="${DIVE_STEP_DOWNLOAD}" target="_blank" rel="noopener noreferrer">Last ned STEP</a>
   <a href="./assets/models/dykkecomputer-revb3.glb" download>GLB (2 MB)</a>
   <a href="./assets/demos/dykkecomputer/dykkecomputer-revb3.zip" download>STEP-deler (120 filer, zip)</a>
   <a href="#/projects/dykkecomputer" >Om prosjektet</a></div></details>
 </section>
 <section class="cad-example-munin" aria-labelledby="cad-dpv-heading">
  <img src="./assets/scenes/dpv.webp" alt="" loading="lazy" decoding="async">
  <h3 id="cad-dpv-heading">Undervannsscooter</h3>
  <p>DPV rev A2 med 32 deler. Målene er typiske verdier til delene er målt. Prototype, ikke sertifisert dykkeutstyr.</p>
  <button class="btn" data-cad-dpv-preview type="button">Vis DPV-en i 3D</button>
  <details><summary>Filer</summary><div class="cad-example-actions">
   <a href="./assets/models/dpv-reva2.glb" download>GLB (0,6 MB)</a>
   <a href="./assets/demos/dpv/dpv-reva2-step.zip" download>STEP-deler (zip)</a>
   <a href="./assets/demos/dpv/dpv-reva2-print-stl.zip" download>Printdeler (STL, zip)</a>
   <a href="#/projects/dpv" >Om prosjektet</a></div></details>
 </section>
 </div>
 <section class="cad-fusion-quickstart" aria-labelledby="cad-fusion-heading">
   <header class="cad-fusion-quickstart-head"><div>
     <h2 id="cad-fusion-heading">Få med masse og treghet fra Fusion</h2>
     <p>Skriptet henter form, masse, volum, tyngdepunkt og treghet fra modellen du har åpen i Fusion. <strong>Det virker med studentlisens, og ingenting lastes opp.</strong></p>
   </div><button class="btn primary" id="cad-fusion-install" type="button">Last ned skriptet</button></header>
   <ol class="cad-fusion-steps">
     <li><strong>Installer én gang</strong><span>Pakk ut filen. Velg Utilities → Scripts and Add-ins → Add (+) i Fusion, og pek på mappen FolkNetFusion.</span></li>
     <li><strong>Kjør det i Fusion</strong><span>Åpne modellen og kjør FolkNetFusion. ZIP-filen havner i Documents/FolkNet_Fusion_Exports.</span></li>
     <li><strong>Åpne filen her</strong><span>Slipp ZIP-filen i feltet øverst, så ser du modell og egenskaper sammen.</span></li>
   </ol>
   <p class="muted cad-fusion-script-fallback">Vil du gjøre det selv?
     <a href="./scripts/fusion_export_folknet.py" download>Hent bare Python-skriptet</a> ·
     <a href="https://github.com/TorMT/FolkNettside-v2/blob/main/docs/FUSION_IMPORT.md" target="_blank" rel="noopener noreferrer">Veiledning</a>
   </p>
   <p data-cad-fusion-install-status role="status" aria-live="polite"></p>
  </div></details>
 </section>
 <details class="cad-hub-advanced">
   <summary>Autodesk Fusion Hub</summary>
   <p class="muted">For de som har en egen Autodesk-app med tilgang. Du trenger ikke dette for å åpne filer her.</p>
   <div id="cad-fusion-hub-browser" class="cad-hub-section"></div>
 </details>
 </main>`;
}
/** Status line after a mesh import: parts, unit, overall size and, when the
 * size is implausible for a vessel/part, a prompt to pick the right unit. */
export function importSummary(documentModel){
  const parts=documentModel.components.filter(c=>c.geometry).length;
  const extent=modelExtentMeters(documentModel);
  const size=extent?" · "+extent.size.map(formatMeters).join(" × "):"";
  const advisory=unitPlausibilityAdvisory(extent,documentModel.unit);
  const unit={inch:"tommer"}[documentModel.unit]||documentModel.unit;
  return "Åpnet "+parts+(parts===1?" del · ":" deler · ")+unit+size+
    "."+(advisory?" Sjekk enheten: "+norwegianMessage(advisory):"");
}
/** `open:"dykkecomputer"` or `open:"dpv"` loads that example straight away (route /engineering/cad/<name>). */
export function mountCADTool(root,{open=""}={}){
 const picker=root.querySelector("#cad-import-file"),stage=root.querySelector("#cad-geometry-stage");
 const cancel=root.querySelector("#cad-import-cancel"),status=root.querySelector("#cad-import-status");
 const dropZone=root.querySelector("#cad-drop-zone");
 const installer=root.querySelector("#cad-fusion-install");
 const muninChoose=root.querySelector("[data-cad-munin-choose]");
 const muninPreview=root.querySelector("[data-cad-munin-preview]");
 const divePreview=root.querySelector("[data-cad-dive-preview]");
 const diveStep=root.querySelector("[data-cad-dive-step]");
 const dpvPreview=root.querySelector("[data-cad-dpv-preview]");
 const installerStatus=root.querySelector("[data-cad-fusion-install-status]");
 if(!picker||!stage)return ()=>{};
 let controller=null,cleanup=()=>{},request=0,disposed=false;
 let lastUnitlessFile=null; // STL/BREP carry no unit: re-read when the unit choice changes.
 const unitSelect=root.querySelector("#cad-brep-units");
 const hubDetails=root.querySelector(".cad-hub-advanced");
 let hubMounted=false,stopHubBrowser=()=>{};
 const maybeMountHub=()=>{
   // Optional APS browsing is intentionally lazy: no config/network lookup
   // when the CAD user only wants to import local files.
   if(!disposed&&hubDetails?.open&&!hubMounted){
     hubMounted=true;
     stopHubBrowser=mountAutodeskHubBrowser(root.querySelector("#cad-fusion-hub-browser"));
   }
 };
 hubDetails?.addEventListener("toggle",maybeMountHub);
 maybeMountHub();
 function showEmpty(message="Dra for å snu modellen, og velg deler i treet."){
   stage.replaceChildren();
   const box=document.createElement("div");
   box.className="cad-empty-state";
   box.innerHTML=stateMessage({title:"3D-visning",text:message,action:{label:"Vis et eksempel",attributes:"data-cad-demo"}})+
     '<small>Enkle former for å prøve visningen.</small>';
   stage.append(box);
   box.querySelector("[data-cad-demo]").addEventListener("click",()=>void loadDemo());
 }
 // On a phone the view is scrolled into sight, so it must say what is loading and offer to stop.
 function showBusy(){
   const box=document.createElement("div");
   box.className="cad-empty-state";
   box.innerHTML='<strong></strong><button class="btn" type="button" data-cad-busy-cancel>Avbryt</button>';
   box.querySelector("strong").textContent=status.textContent;
   box.querySelector("button").addEventListener("click",()=>onCancel());
   stage.replaceChildren(box);
 }
 async function presentModel(documentModel,current){
   if(current!==request||disposed)return;
   const rendered=await renderModelWorkbench(stage,documentModel,{mobileCompact:true});
   if(current!==request||disposed){rendered?.cleanup?.();return}
   cleanup=rendered?.cleanup||(()=>{});
 }
 async function loadDemo(){
   const current=++request;stop();showFileNames(picker,[]);
   status.textContent="Åpner eksempelet…";
   const transform=[1,0,0,0,0,1,0,0,0,0,1,0,1.4,0,1.2,1];
   const demo=createModelDocument({name:"CAD demo",format:"demo",unit:"meter",components:[
     {id:"demo-main",name:"Hoveddel",geometry:boxMesh({L:8,B:3,H:2})},
     {id:"demo-equipment",name:"Overbygg",geometry:boxMesh({L:1.3,B:1,H:.5}),transform}
   ]});
   try{
     await presentModel(demo,current);
     if(current===request&&!disposed)
       status.textContent="Eksempelet er åpnet · 2 deler · hoveddelen er 8 × 3 × 2 m.";
   }catch(error){
     if(current===request&&!disposed){
       status.textContent="Eksempelet kunne ikke åpnes: "+norwegianMessage(error)+" Slå på maskinvareakselerasjon i nettleseren.";
       showEmpty();
     }
   }
 }
 function stop(){
   stage.classList.remove("is-fusion-archive","is-fusion-bundle");
   controller?.abort();controller=null;
   cleanup();cleanup=()=>{};
   cancel.disabled=true;
 }
 async function loadDive(){
   const current=++request;stop();stage.replaceChildren();
   controller=new AbortController();cancel.disabled=false;
   status.textContent="Laster dykkecomputeren…";
   showBusy();
   stage.scrollIntoView({block:"start",behavior:"instant"});
   const activeController=controller;
   const timeout=setTimeout(()=>activeController.abort(),30000);
   try{
     const response=await fetch(DIVE_PREVIEW_URL,{signal:controller.signal});
     if(!response.ok)throw Error("HTTP "+response.status);
     const buffer=await response.arrayBuffer();
     if(current!==request||disposed)return;
     if(buffer.byteLength>15_000_000)throw Error("Modellen overskrider størrelsesgrensen");
     const model=await parseGLB(buffer,"Dykkecomputer rev B3",{coordinateSystem:"z-up",
       partMetadata:DIVE_PARTS,
       source:{url:"./assets/demos/dykkecomputer/dykkecomputer-revb3.zip",notes:"Tessellert fra STEP. Illustrative farger."}});
     if(current!==request||disposed)return;
     await presentModel(annotateDive(model),current);
     if(current===request&&!disposed)status.textContent="Dykkecomputer lastet · "+
       model.components.filter(c=>c.geometry).length+" deler · meter. Velg en gruppe i treet og dra «Trekk delene fra hverandre» for å ta den fra hverandre.";
   }catch(error){
     if(current===request&&!disposed){
       status.textContent="Kunne ikke åpne dykkecomputeren: "+norwegianMessage(error)+". STEP-filene kan lastes ned over.";
       showEmpty("Dykkecomputeren kunne ikke lastes. STEP-filene finnes under Filer.");
     }
   }finally{clearTimeout(timeout);if(current===request&&!disposed){cancel.disabled=true;controller=null}}
 }
 async function loadDpv(){
   const current=++request;stop();stage.replaceChildren();
   controller=new AbortController();cancel.disabled=false;
   status.textContent="Laster DPV-en…";
   showBusy();
   stage.scrollIntoView({block:"start",behavior:"instant"});
   const activeController=controller;
   const timeout=setTimeout(()=>activeController.abort(),30000);
   try{
     const response=await fetch(DPV_PREVIEW_URL,{signal:controller.signal});
     if(!response.ok)throw Error("HTTP "+response.status);
     const buffer=await response.arrayBuffer();
     if(current!==request||disposed)return;
     if(buffer.byteLength>15_000_000)throw Error("Modellen overskrider størrelsesgrensen");
     const model=await parseGLB(buffer,"DPV rev A2",{coordinateSystem:"z-up",
       partMetadata:DPV_PARTS,
       source:{url:"./assets/demos/dpv/dpv-reva2-step.zip",notes:"Startmodell med typiske mål. Illustrative farger."}});
     if(current!==request||disposed)return;
     await presentModel(annotateDpv(model),current);
     if(current===request&&!disposed)status.textContent="DPV lastet · "+
       model.components.filter(c=>c.geometry).length+" deler · meter. Velg en gruppe i treet og dra «Trekk delene fra hverandre» for å ta den fra hverandre.";
   }catch(error){
     if(current===request&&!disposed){
       status.textContent="Kunne ikke åpne DPV-en: "+norwegianMessage(error)+". STEP-filene kan lastes ned over.";
       showEmpty("DPV-en kunne ikke lastes. STEP-filene finnes under Filer.");
     }
   }finally{clearTimeout(timeout);if(current===request&&!disposed){cancel.disabled=true;controller=null}}
 }
 async function loadDiveStep(){
   const current=++request;stop();stage.replaceChildren();
   controller=new AbortController();cancel.disabled=false;
   status.textContent="Henter full STEP fra NTNU (19 MB)…";
   showBusy();
   stage.scrollIntoView({block:"start",behavior:"instant"});
   const activeController=controller;
   const timeout=setTimeout(()=>activeController.abort(),120000);
   try{
     const response=await fetch(DIVE_STEP_URL,{signal:controller.signal});
     if(!response.ok)throw Error("HTTP "+response.status);
     const buffer=await response.arrayBuffer();
     if(current!==request||disposed)return;
     status.textContent="Tesselerer STEP med OpenCascade…";
     showBusy();
     const documentModel=await parseCADBuffer(buffer,"dykkecomputer-revB3-sammenstilling.step",{format:"step",signal:controller.signal});
     if(current!==request||disposed)return;
     await presentModel(documentModel,current);
     if(current===request&&!disposed)status.textContent="Full STEP lastet · "+importSummary(documentModel);
   }catch(error){
     if(current===request&&!disposed){
       status.textContent="Kunne ikke åpne full STEP fra NTNU: "+norwegianMessage(error)+". Den lette 3D-visningen og nedlastingen virker fortsatt.";
       showEmpty("Full STEP kunne ikke lastes. Prøv «Vis dykkecomputeren i 3D».");
     }
   }finally{clearTimeout(timeout);if(current===request&&!disposed){cancel.disabled=true;controller=null}}
 }
 async function loadMunin(){
   const current=++request;stop();stage.replaceChildren();
   controller=new AbortController();cancel.disabled=false;
   status.textContent="Laster Munin…";
   showBusy();
   stage.scrollIntoView({block:"start",behavior:"instant"});
   const activeController=controller;
   const timeout=setTimeout(()=>activeController.abort(),30000);
   try{
     const response=await fetch(MUNIN_PREVIEW_URL,{signal:controller.signal});
     if(!response.ok)throw Error("HTTP "+response.status);
     const buffer=await response.arrayBuffer();
     if(current!==request||disposed)return;
     if(buffer.byteLength>15_000_000)throw Error("Modellen overskrider størrelsesgrensen");
     const model=await parseGLB(buffer,"Munin · Njord",{coordinateSystem:"z-up",
       partMetadata:MUNIN_PARTS,
       source:{url:MUNIN_CAD_SOURCES.step,notes:"Fargene er illustrative."}});
     if(current!==request||disposed)return;
     await presentModel(annotateMunin(model),current);
     if(current===request&&!disposed)status.textContent="Munin lastet · "+
       model.components.filter(c=>c.geometry).length+" deler · meter. Dra for å rotere, og tilpass visningen for å se hele modellen.";
   }catch(error){
     if(current===request&&!disposed){
       status.textContent="Kunne ikke åpne Munin: "+norwegianMessage(error)+". Prøv igjen eller bruk originaltegningen og lokal import.";
       showEmpty("Munin kunne ikke lastes. Tegning og STEP finnes under Filer.");
     }
   }finally{clearTimeout(timeout);if(current===request&&!disposed){cancel.disabled=true;controller=null}}
 }
 const onCancel=()=>{request++;stop();showEmpty();status.textContent="Avbrutt"};
 cancel.addEventListener("click",onCancel);
 const loadFile=async file=>{
   request++;const current=request;
   stop();stage.replaceChildren();
   if(!file)return;
   const ext=file.name.split(".").pop().toLowerCase();
   lastUnitlessFile=/^(stl|step|stp|iges|igs|brep)$/.test(ext)?file:null;
   controller=new AbortController();cancel.disabled=false;
   status.textContent="Leser "+file.name+" i nettleseren…";
   try{
     const fusion=ext==="f3d"||ext==="f3z"||ext==="zip";
     if(file.size>((fusion||isCADFile(file.name))?55:25)*1024*1024)throw Error("Filen er for stor");
     const buffer=await file.arrayBuffer();
     if(current!==request||disposed)return;
     if(ext==="zip"){
       stage.classList.add("is-fusion-bundle");
       status.textContent="Leser ZIP-filen fra Fusion…";
       const documentModel=await parseFusionEngineeringBundle(buffer,file.name,{
         signal:controller.signal
       });
       if(current!==request||disposed)return;
       const report=document.createElement("div");
       report.className="cad-fusion-report";
       report.innerHTML=fusionEngineeringReportHTML(documentModel.fusionEngineering);
       const viewer=document.createElement("div");
       viewer.className="cad-fusion-model";
       stage.replaceChildren(report,viewer);
       const result=await renderModelWorkbench(viewer,documentModel,{mobileCompact:true});
       if(current!==request||disposed){result?.cleanup?.();return}
       cleanup=result?.cleanup||(()=>{});
       const shown=documentModel.components.filter(c=>c.geometry).length;
       status.textContent="Egenskaper fra Fusion er åpnet · "+shown+
         (shown===1?" del vises.":" deler vises.");
       return;
     }
     if(fusion){
       stage.classList.add("is-fusion-archive");
       status.textContent="Leser Fusion-filen…";
       const preview=await renderFusionPackage(stage,buffer,file.name);
       if(current!==request||disposed){preview.cleanup?.();return}
       cleanup=preview.cleanup||(()=>{});
       status.textContent=preview.info+
         (preview.info.includes("bare innhold og bilde")?
          " · Bruk Fusion-skriptet lenger ned for å få med form, masse og treghet.":"");
       return;
     }
     status.textContent=isCADFile(file.name)?"Henter STEP-leseren for "+file.name+"…":"Leser modellen…";
     const fileUnit=unitSelect?.value||"millimeter";
     const documentModel= isCADFile(file.name)?
       await parseCADBuffer(buffer,file.name,{format:ext,signal:controller.signal,
         brepUnit:fileUnit}):
       ext==="stl"?parseSTL(buffer,file.name,{unit:fileUnit}):
       ext==="3mf"?await parse3MF(buffer,file.name):
       (()=>{throw Error("Filtypen støttes ikke")})();
     if(current!==request||disposed)return;
     status.textContent=importSummary(documentModel);
     await presentModel(documentModel,current);
   }catch(error){
     if(current!==request||disposed)return;
     status.textContent="Filen kunne ikke åpnes: "+norwegianMessage(error);
     showEmpty("Sjekk enhet og filtype, eller se et eksempel.");
   }finally{if(current===request&&!disposed){cancel.disabled=true;controller=null}}
 };
 const onUnitChange=()=>{if(lastUnitlessFile&&!disposed)void loadFile(lastUnitlessFile)};
 const onChange=()=>{
   const file=picker.files?.[0];
   picker.value=""; // Choosing the same file again must trigger a fresh import.
   if(file)void loadFile(file);
 };
 const onDrag=event=>{
   event.preventDefault();
   if(event.type==="dragover")dropZone?.classList.add("is-dragging");
   if(event.type==="dragleave")dropZone?.classList.remove("is-dragging");
   if(event.dataTransfer)event.dataTransfer.dropEffect="copy";
 };
 const onDrop=event=>{
   event.preventDefault();
   dropZone?.classList.remove("is-dragging");
   const file=event.dataTransfer?.files?.[0];
   if(file)void loadFile(file);
 };
 const onInstall=async()=>{
   if(!installer)return;
   installer.disabled=true;
   installerStatus.textContent="Lager ZIP-filen…";
   try{
     await downloadFusionScriptPackage();
     if(!disposed)installerStatus.textContent="Lastet ned. Pakk ut mappen FolkNetFusion, legg den til i Fusion og kjør den.";
   }catch(error){
     if(!disposed)installerStatus.textContent="Skriptet kunne ikke lages: "+
       norwegianMessage(error)+". Bruk heller lenken til Python-skriptet.";
   }finally{if(!disposed)installer.disabled=false}
 };
 showEmpty();
 if(open==="dykkecomputer")void loadDive();
 if(open==="dpv")void loadDpv();
 const onMuninChoose=()=>picker.click();
 muninChoose?.addEventListener("click",onMuninChoose);
 muninPreview?.addEventListener("click",loadMunin);
 divePreview?.addEventListener("click",loadDive);
 diveStep?.addEventListener("click",loadDiveStep);
 dpvPreview?.addEventListener("click",loadDpv);
 picker.addEventListener("change",onChange);
 unitSelect?.addEventListener("change",onUnitChange);
 dropZone?.addEventListener("dragover",onDrag);
 dropZone?.addEventListener("dragleave",onDrag);
 dropZone?.addEventListener("drop",onDrop);
 installer?.addEventListener("click",onInstall);
 return ()=>{
   disposed=true;request++;stop();stopHubBrowser();
   hubDetails?.removeEventListener("toggle",maybeMountHub);
   picker.removeEventListener("change",onChange);
   unitSelect?.removeEventListener("change",onUnitChange);
   cancel.removeEventListener("click",onCancel);
   dropZone?.removeEventListener("dragover",onDrag);
   dropZone?.removeEventListener("dragleave",onDrag);
   dropZone?.removeEventListener("drop",onDrop);
   installer?.removeEventListener("click",onInstall);
   muninChoose?.removeEventListener("click",onMuninChoose);
   muninPreview?.removeEventListener("click",loadMunin);
  divePreview?.removeEventListener("click",loadDive);
  diveStep?.removeEventListener("click",loadDiveStep);
  dpvPreview?.removeEventListener("click",loadDpv);
 };
}
