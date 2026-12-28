import {inspectFusionPackage} from "../model/parsers/fusion-preview.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {parseFusionArchive} from "../model/parsers/fusion-archive.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {renderModelWorkbench} from "./model-workbench.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {downloadFusionScriptPackage} from "../engineering/fusion-installer.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {norwegianMessage} from "../engineering/messages.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

const esc=value=>String(value??"").replace(/[&<>"']/g,c=>
 ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=name=>String(name||"Uten navn").split("/").pop();

/** Archive-level preview, never a fake representation of proprietary B-rep. */
export async function renderFusionPackage(container,buffer,name){
 const archive=await inspectFusionPackage(buffer,name);
 let disposed=false,modelCleanup=()=>{};
 const urls=[];
 const entries=archive.documents.length?archive.documents:
   [{path:archive.name,kind:archive.format,preview:archive.preview,neutral:archive.neutral,entries:archive.entries}];
 const hasGeometry=archive.neutral.length>0||entries.some(doc=>doc.neutral?.length);
 const neutralCount=archive.neutral.length+
   entries.reduce((sum,doc)=>sum+(doc.neutral?.length||0),0);
 const savedPreviewCount=entries.filter(doc=>doc.preview).length;
 container.innerHTML='<section class="fusion-inspector">'+
  '<header class="fusion-inspector-heading"><div>'+
  '<h2>'+esc(archive.name)+'</h2><p>'+esc(archive.format)+' · '+archive.entries+(archive.entries===1?' fil':' filer')+' i arkivet'+
  (archive.designsTotal?' · '+archive.designsTotal+' design':'')+'</p></div>'+
  (hasGeometry?'<button class="btn primary" type="button" data-fusion-model>Åpne tilgjengelig 3D-geometri</button>':'')+
  '</header>'+
  '<section class="fusion-geometry-state" aria-label="Om 3D-visning">'+
  '<strong>'+(hasGeometry?'Noe 3D-geometri kan vises':'Fusion-legemene kan ikke vises direkte')+'</strong>'+
  '<p>'+(archive.designsTotal?esc(archive.designsTotal)+' Fusion-design · ':'')+
    esc(savedPreviewCount)+(savedPreviewCount===1?' lagret 2D-bilde · ':' lagrede 2D-bilder · ')+
    esc(neutralCount)+(neutralCount===1?' nøytral geometrifil. ':' nøytrale geometrifiler. ')+
    (hasGeometry?
      '3D-knappen åpner den første støttede mesh- eller CAD-filen; det kan være bare en del av sammenstillingen.':
      'Selve modellen er i Fusions eget format. Lagrede bilder kan ikke roteres.')+
  '</p>'+
  '<p>Vil du se hele modellen: åpne den i Autodesk Fusion, kjør eksportskriptet FolkNetFusion og importer ZIP-filen i Engineering. Filen her endres ikke.</p>'+
  '<button class="btn" type="button" data-fusion-export-script>Last ned eksportskriptet (.zip)</button>'+
  '</section>'+
  '<div class="fusion-inspector-layout">'+
  '<aside class="fusion-design-list" aria-label="Design i arkivet">'+
  '<h3>Design og dokumenter</h3>'+
  entries.map((entry,i)=>'<button type="button" data-fusion-design="'+i+'" '+
   (i===0?'aria-pressed="true"':'aria-pressed="false"')+'>'+
   '<span>'+esc(label(entry.path))+'</span>'+
   '<small>'+esc(entry.preview?"Lagret bilde":entry.error?"Kan ikke leses":"Dokument")+'</small>'+
   '</button>').join("")+
  '</aside>'+
  '<div class="fusion-design-content" data-fusion-content></div></div>'+
  '<div class="fusion-live-model" data-fusion-3d hidden></div>'+
  '<p role="status" aria-live="polite" data-fusion-status></p>'+
  '</section>';
 const $=sel=>container.querySelector(sel),slot=$("[data-fusion-content]"),
  status=$("[data-fusion-status]"),three=$("[data-fusion-3d]");
 function display(index){
   if(disposed)return;
   const chosen=entries[index];
   if(!chosen)return;
   container.querySelectorAll("[data-fusion-design]").forEach(button=>
     button.setAttribute("aria-pressed",String(Number(button.dataset.fusionDesign)===index)));
   slot.replaceChildren();
   const heading=document.createElement("h3");
   heading.textContent=label(chosen.path);slot.append(heading);
   if(chosen.preview){
     const preview=chosen.preview;
     const url=URL.createObjectURL(new Blob([preview.data],{type:preview.mime}));
     urls.push(url);
     const picture=document.createElement("img");
     picture.className="fusion-native-thumbnail";
     picture.alt="Miniatyrbilde fra Fusion-filen (flatt bilde, ikke 3D)";
     picture.src=url;picture.decoding="async";
     slot.append(picture);
     const caption=document.createElement("p");caption.className="muted";
     caption.textContent="Lagret 2D-bilde · "+preview.path;
     slot.append(caption);
   }else{
     const notice=document.createElement("p");notice.className="muted";
     notice.textContent=chosen.error?
       "Dokumentet kan ikke leses: "+norwegianMessage(chosen.error):
       "Dette designet har ikke noe lagret bilde. Selve CAD-modellen ligger i arkivet.";
     slot.append(notice);
   }
   const details=document.createElement("p");
   details.textContent=(chosen.entries||0)+(chosen.entries===1?" fil":" filer")+" i dokumentet"+
     (chosen.neutral?.length?" · "+chosen.neutral.length+(chosen.neutral.length===1?" nøytral geometrifil":" nøytrale geometrifiler"):"");
   slot.append(details);
   if(chosen.neutral?.length){
     const p=document.createElement("p");p.className="muted";
     p.textContent="Geometri som kan vises: "+chosen.neutral.slice(0,8).map(label).join(", ");
     slot.append(p);
   }
 }
 entries.forEach((entry,i)=>container.querySelector('[data-fusion-design="'+i+'"]')
   ?.addEventListener("click",()=>display(i)));
 display(0);
 const exportScript=$("[data-fusion-export-script]");
 exportScript?.addEventListener("click",async()=>{
   exportScript.disabled=true;
   status.textContent="Lager eksportskriptet …";
   try{
     await downloadFusionScriptPackage();
     if(!disposed)status.textContent="Skriptet er lastet ned. Pakk det ut, legg til FolkNetFusion under Scripts and Add-ins i Fusion, kjør det på sammenstillingen og importer ZIP-filen i Engineering.";
   }catch(error){
     if(!disposed)status.textContent="Kunne ikke laste ned skriptet: "+norwegianMessage(error)+
       ". Åpne Engineering / CAD for en direkte lenke.";
   }finally{if(!disposed)exportScript.disabled=false}
 });
 const open3D=$("[data-fusion-model]");
 open3D?.addEventListener("click",async()=>{
   open3D.disabled=true;
   status.textContent="Leser geometrien i nettleseren …";
   try{
     const model=await parseFusionArchive(buffer.slice(0),name);
     if(disposed)return;
     modelCleanup();
     three.hidden=false;
     const rendered=await renderModelWorkbench(three,model);
     if(disposed){rendered?.cleanup?.();return}
     modelCleanup=rendered?.cleanup||(()=>{});
     const shown=model.components.filter(part=>part.geometry).length;
     status.textContent="3D · "+shown+
       (shown===1?" synlig del fra ":" synlige deler fra ")+(model.source.archiveEntries?
         model.source.archiveEntries.length+" "+model.source.embeddedFormat+" legemer"+
         (model.source.omittedBodies?" (+"+model.source.omittedBodies+" ikke lastet)":""):
         model.source.archiveEntry+" ("+model.source.embeddedFormat+")")+
       ". Dette er geometrien som ligger i filen, ikke nødvendigvis hele sammenstillingen.";
     three.scrollIntoView?.({block:"nearest"});
   }catch(error){
     if(disposed)return;
     three.hidden=true;
     status.textContent="Kunne ikke vise 3D-geometrien: "+norwegianMessage(error)+
       ". Arkivet og eventuelle bilder kan fortsatt brukes.";
   }finally{if(!disposed)open3D.disabled=false}
 });
 return {info:archive.format+" · "+(archive.designsTotal?archive.designsTotal+" design · ":"")+
   (hasGeometry?"3D tilgjengelig":"bare arkiv og bilder"),
   cleanup(){
     disposed=true;modelCleanup();
     for(const url of urls)URL.revokeObjectURL(url);
   }};
}
