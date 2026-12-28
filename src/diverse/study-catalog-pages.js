import {pageHead,stateMessage} from "../shell/page-parts.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {plainError} from "../platform/plain-error.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {courseExerciseResources,distinctValues,filterKokSites,filterLAOSAssignments,mergeKokSources,safeCatalogUrl,studyLabel,validateDiverseCatalog} from "./study-catalog-core.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {studyLinkAuditSummary,studyLinkObservation,validateStudyLinkAudit} from "./catalog-link-audit.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
const URLS={
  laos:{data:"./data/diverse/laos-assignments.json"},
  kok:{data:"./data/diverse/kok-sites.json",perrur:"./data/diverse/kok-perrur.json",register:"./data/diverse/kok-ntnu.json",audit:"./data/diverse/kok-link-audit-2026-10-26.json",legacy:"https://tormt.folk.ntnu.no/diverse/AndreKokSider/"}
};
const SUBMIT_URL="https://github.com/TorMT/FolkNettside-v2/issues/new?template=folkside.yml";
const escapeHTML=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const esc=escapeHTML;
const btn=(label,attr)=>`<button type="button" class="btn" ${attr}>${esc(label)}</button>`;
export function studyCatalogPageHTML(kind){
  const kok=kind==="kok";
  if(!URLS[kind])throw new Error("Unknown catalog module");
  const title=kok?"Andre koksider":"LAOS";
  const subtitle=kok?"Folk-sider ved NTNU med øvinger, notater og eksamener, gitt poeng fra 0 til 10 etter mengde fagstoff.":"Øvinger og obligatoriske oppgaver samlet på ett sted.";
  const filterFields=kok?`
    <label>Studie<select id="catalog-study"><option value="all">Alle studier</option></select></label>
    <label>Spesialisering<select id="catalog-specialization"><option value="all">Alle spesialiseringer</option></select></label>
    <label>Årskull<select id="catalog-cohort"><option value="all">Alle årskull</option></select></label>
    <label>Type<select id="catalog-type"><option value="all">Alle typer</option><option value="student">Studentsider</option><option value="fagressurs">Fagressurser fra ansatte</option></select></label>
    <label>Nedlagte<select id="catalog-status-filter"><option value="all">Vis</option><option value="active">Skjul</option></select></label>
    <label>Sorter<select id="catalog-sort"><option value="rating">Mengde fagstoff</option><option value="name">Alfabetisk</option><option value="cohort">Årskull</option></select></label>`:
    `<label>Emne<select id="catalog-course"><option value="all">Alle emner</option></select></label>`;
  return `<main class="section study-catalog-page" id="main" tabindex="-1" data-study-catalog="${kind}">
    ${pageHead({crumb:{route:"/diverse",label:"Diverse"},crumbAttributes:"data-study-catalog-back",title,lead:subtitle})}
    <section class="study-catalog-shell">
      <div class="study-catalog-toolbar">
        <label class="catalog-search">Søk<input id="catalog-search" type="search" placeholder="${kok?"Søk etter side eller studie …":"Søk etter øving eller emne …"}" autocomplete="off"></label>
        ${kok?`<details class="catalog-filters" id="catalog-filters"><summary>Filtre <span data-filter-count></span></summary><div>${filterFields}</div></details>`:filterFields}
      </div>
      <div class="study-catalog-result-head"><strong id="catalog-count">—</strong><span id="catalog-status"></span></div>
      <div class="study-catalog-results" id="catalog-results" aria-live="polite"></div>
      ${kok?`<div class="study-catalog-about"><p>Listen er ikke komplett, for NTNU har ingen offentlig oversikt over folk-sider. Innmeldte sider vises når de er godkjent. Har du ikke GitHub, eller vil du ha siden din fjernet? <a href="#/contact">Si fra her</a>.</p>
        <p><a class="btn" href="${SUBMIT_URL}" target="_blank" rel="noopener noreferrer">Meld inn en side ↗</a> <a class="btn" href="${URLS.kok.legacy}" target="_blank" rel="noopener noreferrer">Den gamle listen ↗</a></p></div>`:""}
      <div class="study-catalog-info" id="catalog-provenance" role="status">Leser listen …</div>
      ${!kok?`<details class="study-catalog-welcome" id="catalog-welcome" hidden><summary>Vis det gamle LAOS-velkomstbildet</summary><img id="catalog-welcome-image" loading="lazy" alt="Det gamle LAOS-velkomstbildet"></details>`:""}
      ${!kok?`<section class="study-catalog-course-section"><h2>Øvingsfiler i Studier</h2>
       <p class="muted">Øvinger og obligatoriske oppgaver fra fagene under Studier.</p>
       <div id="catalog-course-resources" class="study-catalog-results"></div></section>`:""}
      <details class="study-catalog-import-tools"><summary>Vis en egen liste fra en JSON-fil</summary>
      <div class="study-catalog-import">
        <p>Listen vises bare i denne nettleseren og endrer ikke den som er lagt ut.</p>
        ${btn("Velg JSON-fil",'data-catalog-upload')}
        ${btn("Vis den vanlige listen igjen",'data-catalog-reset')}
        <input id="catalog-import-file" type="file" accept=".json,application/json" hidden>
      </div></details>
    </section>
  </main>`;
}
function options(select,values,label,text=value=>value){
  if(!select)return;
  const previous=select.value;
  select.replaceChildren(new Option(label,"all"));
  values.forEach(value=>select.add(new Option(text(value),value)));
  if([...select.options].some(option=>option.value===previous))select.value=previous;
}
function renderCards(entries,{kind,onNavigate,linkAudit=null}){
  return entries.map(item=>{
    const external=Boolean(item.url);
    const href=external?safeCatalogUrl(item.url,{allowRelative:kind==="laos"}):"";
    if(external&&!href)return "";
    const note=kind==="kok"?studyLinkObservation(linkAudit,item.url):null;
    const metadata=kind==="kok"?[
      item.rating===null?"":("★ "+item.rating+"/"+(item.ratingScale||5)),item.status==="closed"?"Nedlagt":"",
      item.type==="fagressurs"?"Fagressurs":"",studyLabel(item.study),
      ["Ingen","Irrelevant"].includes(item.specialization)?"":item.specialization,item.cohort?("Klasse "+item.cohort):""]:[item.courseCode,item.semester?("Semester "+item.semester):"",item.category];
    const link=external?`<a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${/\.pdf$/i.test(item.url)?"Åpne filen":"Åpne side"} ↗</a>`:
      (onNavigate&&item.route?`<button type="button" class="btn" data-catalog-route="${esc(item.route)}">Åpne</button>`:"");
    return `<article class="study-catalog-card"><div class="study-catalog-card-main">
      <h3>${esc(item.name)}</h3>${item.description?`<p class="study-catalog-description">${esc(item.description)}</p>`:""}${note?`<p class="study-catalog-link-caveat">${esc(note)}</p>`:""}<div class="study-catalog-chips">${metadata.filter(Boolean).map(value=>`<span>${esc(value)}</span>`).join("")}</div>
      ${item.source&&!/^https?:|^Fra /.test(item.source)?`<small>Kilde: ${esc(item.source)}</small>`:""}</div>
      <div class="study-catalog-card-actions">${link}</div></article>`;
  }).join("");
}
export async function mountStudyCatalog(root,{kind,semesters=[],onBack=()=>{},onNavigate=()=>{}}={}){
  if(!URLS[kind])throw new Error("Unknown study catalog");
  const input=root.querySelector("#catalog-search"),list=root.querySelector("#catalog-results");
  const provenance=root.querySelector("#catalog-provenance"),count=root.querySelector("#catalog-count");
  const status=root.querySelector("#catalog-status"),fileInput=root.querySelector("#catalog-import-file");
  const courseList=root.querySelector("#catalog-course-resources");
  const ac=new AbortController();
  let current={items:[],verified:false,source:"",sourceUrl:""},published=null,failure="",loading=true,disposed=false,localPreview=false,linkAudit=null;
  const values=()=>({
    query:input.value.trim(),
    study:root.querySelector("#catalog-study")?.value??"all",
    specialization:root.querySelector("#catalog-specialization")?.value??"all",
    cohort:root.querySelector("#catalog-cohort")?.value??"all",
    type:root.querySelector("#catalog-type")?.value??"all",
    status:root.querySelector("#catalog-status-filter")?.value??"all",
    sort:root.querySelector("#catalog-sort")?.value??"name",
    course:root.querySelector("#catalog-course")?.value??"all"
  });
  const filterBox=root.querySelector("#catalog-filters");
  // Folded on a phone, open where there is room.
  if(filterBox)filterBox.open=globalThis.matchMedia?.("(min-width: 851px)").matches??true;
  // Before filtering: a choice that no longer exists must fall back to "all" first.
  function fillChoices(kok){
    const study=root.querySelector("#catalog-study")?.value??"all";
    if(kok){
      options(root.querySelector("#catalog-study"),distinctValues(current.items,"study"),"Alle studier",studyLabel);
      options(root.querySelector("#catalog-specialization"),distinctValues(current.items.filter(item=>study==="all"||item.study===study),"specialization"),"Alle spesialiseringer");
      options(root.querySelector("#catalog-cohort"),distinctValues(current.items,"cohort"),"Alle årskull");
    }else options(root.querySelector("#catalog-course"),distinctValues(current.items,"courseCode"),"Alle emner");
  }
  function render(){
    if(disposed)return;
    fillChoices(kind==="kok");
    if(filterBox){
      const active=["study","specialization","cohort","type","status-filter"].filter(key=>(root.querySelector("#catalog-"+key)?.value||"all")!=="all").length;
      filterBox.querySelector("[data-filter-count]").textContent=active?`(${active} valgt)`:"";
    }
    const filters=values(),kok=kind==="kok";
    const items=kok?filterKokSites(current.items,filters):filterLAOSAssignments(current.items,filters);
    // Loading or failed: one message where the list would have been.
    if((loading||failure)&&!localPreview){
      count.textContent="";provenance.textContent="";
      list.innerHTML=`<div class="study-catalog-empty">${stateMessage(loading?{kind:"loading",text:"Leser listen …"}:
        {kind:"error",title:"Fikk ikke hentet listen",text:failure,action:{label:"Prøv igjen",attributes:"data-catalog-retry"}})}</div>`;
      return;
    }
    count.textContent=items.length+" av "+current.items.length+(kind==="kok"?" sider":" filer");
    const welcome=root.querySelector("#catalog-welcome");
    if(welcome){
      welcome.hidden=!current.welcomeImage;
      const image=welcome.querySelector("img");
      if(current.welcomeImage&&image&&image.getAttribute("src")!==current.welcomeImage)image.setAttribute("src",current.welcomeImage);
    }
    provenance.textContent=!current.items.length?"":(
      kok&&current.verified&&!localPreview?"Satt sammen av den opprinnelige listen"+
        (current.perrurChanged?", perrur sin liste (sist endret "+current.perrurChanged+")":"")+
        (current.registerChecked?" og eget register (kartlagt "+current.registerChecked+")":"")+".":
      current.verified&&!localPreview?"Listen er hentet fra den opprinnelige samlingen.":
        "Denne listen er ikke kontrollert. Sjekk lenkene før du bruker dem.")+
      (kok&&!localPreview&&linkAudit?" "+studyLinkAuditSummary(linkAudit):"");
    list.innerHTML=items.length?renderCards(items,{kind,onNavigate,linkAudit:kok&&!localPreview?linkAudit:null}):
      `<div class="study-catalog-empty">${stateMessage(current.items.length?{title:"Ingen treff",text:"Endre søk eller filtre."}:{title:"Listen er tom",text:"Prøv igjen senere."})}</div>`;
  }
  function renderExercises(){
    if(!courseList)return;
    const entries=courseExerciseResources(semesters).filter(item=>{
      const q=input.value.trim().toLocaleLowerCase("nb-NO");
      return !q||(item.name+" "+item.courseCode).toLocaleLowerCase("nb-NO").includes(q);
    });
    courseList.innerHTML=entries.length?
      renderCards(entries,{kind:"laos",onNavigate}):
      `<div class="study-catalog-empty">${stateMessage({title:"Ingen øvingsfiler i Studier",text:"Det betyr ikke at det gamle LAOS-arkivet er tomt."})}</div>`;
  }
  async function optionalJSON(url){
    try{
      const response=await fetch(url,{cache:"no-store",signal:ac.signal});
      return response.ok?await response.json():null;
    }catch{return null}
  }
  function refresh(){render();renderExercises();}
  root.querySelector("[data-study-catalog-back]")?.addEventListener("click",onBack,{signal:ac.signal});
  root.querySelector("[data-catalog-upload]")?.addEventListener("click",()=>fileInput.click(),{signal:ac.signal});
  root.querySelector("[data-catalog-reset]")?.addEventListener("click",()=>{
    if(published){current=published;localPreview=false;status.textContent="Viser den vanlige listen igjen.";refresh();}
  },{signal:ac.signal});
  root.addEventListener("click",event=>{
    const button=event.target.closest("[data-catalog-route]");
    if(button)onNavigate(button.dataset.catalogRoute);
  },{signal:ac.signal});
  fileInput.addEventListener("change",async()=>{
    const file=fileInput.files?.[0];if(!file)return;
    try{
      if(file.size>1024*1024)throw new Error("Filen kan være høyst 1 MB.");
      current=validateDiverseCatalog(JSON.parse(await file.text()),kind);
      localPreview=true;
      status.textContent="Lokalt importert "+current.items.length+(current.items.length===1?" oppføring":" oppføringer")+", ingen endringer er publisert.";
      refresh();
    }catch(error){status.textContent="Importfeil: "+(error instanceof SyntaxError?"Filen er ikke gyldig JSON.":String(error?.message||error));}
    fileInput.value="";
  },{signal:ac.signal});
  input.addEventListener("input",refresh,{signal:ac.signal});
  ["study","specialization","cohort","type","status-filter","sort","course"].forEach(key=>{
    root.querySelector("#catalog-"+key)?.addEventListener("change",refresh,{signal:ac.signal});
  });
  root.addEventListener("click",event=>{
    if(event.target.closest("[data-catalog-retry]"))load();
  },{signal:ac.signal});
  async function load(){
  loading=true;failure="";render();
  try{
    const response=await fetch(URLS[kind].data,{cache:"no-store",signal:ac.signal});
    if(!response.ok)throw new Error("HTTP "+response.status);
    published=validateDiverseCatalog(await response.json(),kind);
    const original=published;
    if(kind==="kok"){
      const [perrur,register]=await Promise.all([URLS.kok.perrur,URLS.kok.register].map(optionalJSON));
      try{published=mergeKokSources(published,perrur,register);}
      catch{published=original;status.dataset.partial="true";}
    }
    if(!disposed){
      loading=false;current=published;localPreview=false;status.textContent=status.dataset.partial?"Tilleggslistene kunne ikke leses. Viser den opprinnelige listen.":"";refresh();
    }
    if(kind==="kok"&&!disposed){
      try{
        const auditResponse=await fetch(URLS[kind].audit,{cache:"no-store",signal:ac.signal});
        if(auditResponse.ok){
          const auditData=await auditResponse.json();
          linkAudit=validateStudyLinkAudit(auditData,original.items);
          if(!disposed)refresh();
        }
      }catch{
        // Historical directory remains operational without this optional audit.
        // Never mark entries broken merely because an audit fetch was blocked.
      }
    }
  }catch(error){
    if(!disposed){loading=false;failure=plainError(error);refresh();}
  }
  }
  await load();
  return {cleanup(){disposed=true;ac.abort();}};
}
