// #/courses/utveksling: where others have been, which courses were approved, and a plan of one's own.
// #/courses/utveksling/<place> opens one place.
import {pageHead,stateMessage} from "../shell/page-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {STATUS,countStatus,courseKey,describePlan,findPlaces,findSubjects,planText,readPlan,realCode,subjectName,togglePlan,writePlan} from "./utveksling-core.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {createGlobe} from "./globe.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const HOME="/courses/utveksling";
const TABS=[["steder","Steder"],["emner","NTNU-emner"],["plan","Min plan"],["sok","Slik søker du"]];
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const sp=value=>String(value).replace(".",",")+" sp";

export function utvekslingPageHTML(){
  return `<main class="section ut" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/courses",label:"Studier"},title:"Utveksling",lead:"Hvilke emner som er godkjent hvor, for marin teknikk. Finn et sted, eller start med emnet du må erstatte."})}
    <div class="ut-layout">
      <div class="ut-globe"><canvas data-ut-globe role="img" aria-label="Globus med stedene i listen"></canvas></div>
      <div class="ut-main">
        <div class="tabs" role="tablist" aria-label="Utveksling">${TABS.map(([id,label])=>`<button type="button" role="tab" id="ut-tab-${id}" aria-controls="ut-panel" data-ut-tab="${id}">${label}${id==="plan"?' <span data-ut-count></span>':""}</button>`).join("")}</div>
        <div id="ut-panel" role="tabpanel" data-ut-panel>${stateMessage({kind:"loading",text:"Laster …"})}</div>
      </div>
    </div>
    <p class="ut-live" role="status" data-ut-live></p>
  </main>`;
}

function ensureStyles(){
  if(document.querySelector("link[data-ut-css]"))return Promise.resolve();
  const link=document.createElement("link");
  link.rel="stylesheet";link.href=new URL("../../assets/pages-utveksling.css",import.meta.url).href;link.dataset.utCss="";
  return new Promise(resolve=>{link.onload=link.onerror=resolve;document.head.append(link)});
}
const load=path=>fetch(new URL("../../data/"+path,import.meta.url),{cache:"no-cache"}).then(response=>{if(!response.ok)throw new Error(String(response.status));return response.json()});

const STEPS=`
  <section><h2>Frister</h2>
    <dl class="ut-dates"><div><dt>1. februar</dt><dd>For å reise om høsten eller hele året</dd></div><div><dt>12. september</dt><dd>For å reise om våren</dd></div></dl>
    <p>Noen læresteder har tidligere frist, og datoene kan endre seg. Sjekk alltid hos NTNU. Skal du til to steder samme år, søker du i to omganger.</p></section>
  <section><h2>Steg for steg</h2><ol class="ut-steps">
    <li><strong>Velg inntil tre læresteder</strong><span>Sjekk at NTNU har avtale for marin teknikk, og når semesteret starter.</span></li>
    <li><strong>Sett opp 30 studiepoeng per semester</strong><span>Velg emner her og kopier planen din. Ta med et par i reserve.</span></li>
    <li><strong>Få emnene forhåndsgodkjent</strong><span>Hovedprofilansvarlig går gjennom skjemaet. Legg ved emnebeskrivelser på engelsk eller norsk. Send det godkjente skjemaet til fakultetet.</span></li>
    <li><strong>Søk i Mobility-Online</strong><span>Når NTNU har nominert deg, søker du også direkte til lærestedet, med egen frist.</span></li>
    <li><strong>Etter oppholdet</strong><span>Lever erfaringsrapporten, og søk om endelig godkjenning av emnene.</span></li></ol></section>
  <section><h2>Dette er greit å vite</h2><ul class="ut-facts">
    <li>Elementmetoden og Sjøbelastninger går bare om høsten på NTNU. De kan flyttes til høsten i 5. klasse.</li>
    <li>De valgfrie hydroemnene om våren kan ikke flyttes, for våren i 5. klasse er masteroppgaven.</li>
    <li>Ingeniøremnet fra et annet program er ofte lett å dekke. Lærestedet ute regnes som et annet program.</li>
    <li>Eksperter i team må erstattes av et emne som er relevant for marin teknikk eller hovedprofilen.</li>
    <li>Lærestedene godtar sjelden at du kommer flere uker for sent. Sjekk startdatoen før du sier ja til en lang sommerjobb.</li></ul></section>
  <section><h2>Hos NTNU</h2><ul class="rows">
    <li><a href="https://www.ntnu.no/iv/student" target="_blank" rel="noopener"><strong>Spørsmål og svar for IV-studenter</strong><span>Regler, skjema og kontakt</span></a></li>
    <li><a href="https://www.ntnu.no/wiki/spaces/utland/pages/97257718/Industrial+Economics+and+Technology+Management+Master+Program" target="_blank" rel="noopener"><strong>Godkjente emner for Indøk</strong><span>Nyttig for økonomi, ledelse og optimering</span></a></li>
    <li><a href="https://www.ntnu.no/studier/mtiot/praktiskinformasjon" target="_blank" rel="noopener"><strong>Sjekkliste for utveksling</strong><span>Laget for Indøk, men stegene er de samme</span></a></li></ul></section>`;

// Opening a place is a new address, so what was searched for and how the globe stood are kept between them.
const kept={text:"",subject:"",sure:false,view:null};

/** Returns a function that stops the globe. */
export function mountUtveksling(app,{place:startPlace="",storage=(()=>{try{return localStorage}catch{return null}})()}={}){
  const root=app.querySelector("main.ut");
  let stopped=false,globe=null,data=null,tab="steder",open="",{text,subject,sure}=kept,quiet=0;
  let plan=readPlan(storage);
  const panel=root.querySelector("[data-ut-panel]"),live=root.querySelector("[data-ut-live]");
  const say=message=>{live.textContent=message;clearTimeout(quiet);quiet=setTimeout(()=>{live.textContent=""},4000)};

  const chip=course=>`<span class="ut-status is-${course.status}">${esc(STATUS[course.status].label)}${course.year?` ${course.year}`:""}</span>`;
  const inPlan=key=>plan.some(item=>item.key===key);
  const addButton=(place,course)=>{
    const key=courseKey(place,course),on=inPlan(key);
    return `<button type="button" class="btn ut-add${on?" is-on":""}" aria-pressed="${on}" data-ut-add="${esc(key)}" data-term="${esc(course.term||"høst")}" aria-label="${esc(course.name)} i planen">${on?"I planen":"Legg i plan"}</button>`;
  };
  const courseHTML=(place,course,{where=false}={})=>`<li class="ut-course"><div>
      <p class="ut-from">${esc([where?`${place.short}, ${place.city}`:"",course.code].filter(Boolean).join(" · "))}</p>
      <strong>${course.url?`<a href="${esc(course.url)}" target="_blank" rel="noopener">${esc(course.name)}</a>`:esc(course.name)}</strong>
      ${where?"":`<p class="ut-to">Erstatter ${esc(subjectName(data,course.to))}</p>`}
      <p class="ut-meta">${chip(course)}${course.sp?`<span>${sp(course.sp)}</span>`:""}${course.term?`<span>${course.term==="høst"?"Høst":"Vår"}</span>`:""}</p>
      ${course.note?`<p class="ut-note">${esc(course.note)}</p>`:""}</div>${addButton(place,course)}</li>`;
  const summary=place=>{
    const parts=[[countStatus(place,"godkjent"),"godkjent"],[countStatus(place,"oversikt"),"i instituttets liste"],[countStatus(place,"forslag"),"forslag"],[countStatus(place,"uavklart"),"uavklart"]];
    return parts.filter(([count])=>count).map(([count,label])=>count+" "+label).join(" · ");
  };
  const legend=()=>`<details class="ut-legend"><summary>Hva betyr merkene?</summary><dl>${Object.entries(STATUS).map(([id,item])=>`<div><dt><span class="ut-status is-${id}">${esc(item.label)}</span></dt><dd>${esc(item.text)}</dd></div>`).join("")}</dl>
    <p>Listen er samlet av studenter og er ikke fullstendig. Et emne som er godkjent før, må godkjennes på nytt for deg.</p></details>`;
  const filters=({withSubject=true}={})=>`<div class="ut-filters">
      <label><span>Søk</span><input type="search" data-ut-text value="${esc(text)}" placeholder="${withSubject?"Sted, land eller emne":"Emnekode eller navn"}" autocomplete="off"></label>
      ${withSubject?`<label><span>Erstatter</span><select data-ut-subject><option value="">Alle emner</option>${Object.entries(data.subjects).filter(([code])=>data.places.some(place=>place.courses.some(course=>course.to===code))).map(([code])=>`<option value="${esc(code)}"${code===subject?" selected":""}>${esc(subjectName(data,code))}</option>`).join("")}</select></label>`:""}
      <label class="ut-check"><input type="checkbox" data-ut-sure${sure?" checked":""}><span>Skjul forslag og uavklarte</span></label></div>`;

  function placesList(){
    const places=findPlaces(data,{text,subject,sure});
    globe?.only(text||subject||sure?places.map(place=>place.id):null);
    if(!places.length)return stateMessage({title:"Ingen treff",text:"Prøv et annet ord, eller ta med forslagene."});
    return `<ul class="rows">${places.map(place=>`<li><a href="#${HOME}/${esc(place.id)}"><strong>${esc(place.city)}, ${esc(place.country)}</strong><span>${esc(place.name)}</span><span class="ut-sum">${esc(summary(place))}</span></a></li>`).join("")}</ul>`;
  }
  function placeHTML(place){
    const courses=findPlaces({...data,places:[place]})[0].courses;
    const facts=[["Høst",place.autumn],["Vår",place.spring],["Studiepoeng",place.credits]].filter(([,value])=>value);
    return `<article class="ut-place"><a class="ut-back" href="#${HOME}">Alle steder</a>
      <h2 tabindex="-1">${esc(place.city)}</h2><p class="ut-name">${esc(place.name)}, ${esc(place.country)}</p>
      ${place.lead?`<p>${esc(place.lead)}</p>`:""}
      ${facts.length?`<dl class="ut-place-facts">${facts.map(([name,value])=>`<div><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`:""}
      ${place.notes?'<p class="ut-note">MarinHjelp har notater eller øvinger fra emner her.</p>':""}
      <ul class="ut-courses">${courses.map(course=>courseHTML(place,course)).join("")}</ul>${legend()}</article>`;
  }
  function subjectsList(){
    const groups=findSubjects(data,{text,sure});
    if(!groups.length)return stateMessage({title:"Ingen treff",text:"Prøv et annet ord, eller ta med forslagene."});
    return groups.map(group=>`<details class="ut-subject" data-ut-code="${esc(group.code)}"${groups.length===1||group.code===subject?" open":""}><summary><span><strong>${esc(group.name)}</strong><small>${esc([realCode(group.code),group.places+(group.places===1?" sted":" steder")].filter(Boolean).join(" · "))}</small></span></summary>
      <ul class="ut-courses">${group.options.map(({place,course})=>courseHTML(place,course,{where:true})).join("")}</ul></details>`).join("");
  }
  function planHTML(){
    const {rows,terms,notes}=describePlan(data,plan);
    if(!rows.length)return stateMessage({title:"Planen er tom",text:"Trykk «Legg i plan» ved emnene du vurderer. Planen lagres bare på denne enheten."});
    return `${terms.map(({term,rows:list,sp:sum,unknown})=>`<section class="ut-term"><h2>${term==="høst"?"Høst":"Vår"}<span>${list.length?`${sp(sum)}${unknown?` + ${unknown} uten oppgitt poeng`:""} av 30`:""}</span></h2>
        ${list.length?`<ul class="ut-courses">${list.map(({key,place,course})=>`<li class="ut-course"><div><p class="ut-from">${esc([place.short+", "+place.city,course.code].filter(Boolean).join(" · "))}</p><strong>${esc(course.name)}</strong><p class="ut-to">Erstatter ${esc(subjectName(data,course.to))}</p><p class="ut-meta">${chip(course)}${course.sp?`<span>${sp(course.sp)}</span>`:""}</p></div>
          <div class="ut-row-actions"><button type="button" class="btn" data-ut-move="${esc(key)}" aria-label="Flytt ${esc(course.name)}">Til ${term==="høst"?"våren":"høsten"}</button><button type="button" class="btn" data-ut-add="${esc(key)}" aria-label="Fjern ${esc(course.name)}">Fjern</button></div></li>`).join("")}</ul>`:'<p class="ut-note">Ingen emner ennå.</p>'}</section>`).join("")}
      ${notes.length?`<section class="ut-warn"><h2>Sjekk dette</h2><ul>${notes.map(note=>`<li>${esc(note)}</li>`).join("")}</ul></section>`:""}
      <p class="ut-plan-actions"><button type="button" class="btn primary" data-ut-copy>Kopier planen</button><button type="button" class="btn" data-ut-clear>Tøm planen</button></p>
      <p class="ut-note">Planen lagres bare på denne enheten.</p>`;
  }

  const list=()=>tab==="steder"?placesList():subjectsList();
  function draw(){
    for(const button of root.querySelectorAll("[data-ut-tab]")){
      const on=button.dataset.utTab===tab;button.setAttribute("aria-selected",on);button.tabIndex=on?0:-1;
    }
    panel.setAttribute("aria-labelledby","ut-tab-"+tab);
    root.querySelector("[data-ut-count]").textContent=data&&describePlan(data,plan).rows.length||"";
    if(!data)return;
    const place=tab==="steder"&&data.places.find(item=>item.id===open);
    globe?.show(place?.id||"");if(!place&&tab!=="steder")globe?.only(null);
    if(place)globe?.only(null);
    panel.innerHTML=place?placeHTML(place):tab==="plan"?planHTML():tab==="sok"?`<div class="ut-apply">${STEPS}</div>`
      :filters({withSubject:tab==="steder"})+`<div data-ut-list>${list()}</div>`+legend();
  }
  const refill=()=>{panel.querySelector("[data-ut-list]").innerHTML=list()};

  root.addEventListener("click",async event=>{
    const button=event.target.closest("button");if(!button)return;const set=button.dataset;
    if(set.utTab){
      tab=set.utTab;text="";
      if(open){open="";history.replaceState(history.state,"","#"+HOME)}
      draw();
    }else if(set.utAdd){
      const on=inPlan(set.utAdd);plan=togglePlan(plan,set.utAdd,set.term);writePlan(storage,plan);
      say(on?"Fjernet fra planen":"Lagt i planen");
      if(tab==="plan"){draw();panel.querySelector("button")?.focus({preventScroll:true})}
      else{
        button.classList.toggle("is-on",!on);button.setAttribute("aria-pressed",String(!on));button.textContent=on?"Legg i plan":"I planen";
        root.querySelector("[data-ut-count]").textContent=describePlan(data,plan).rows.length||"";
      }
    }else if(set.utMove){
      plan=plan.map(item=>item.key===set.utMove?{...item,term:item.term==="høst"?"vår":"høst"}:item);writePlan(storage,plan);draw();
    }else if("utClear" in set){
      const old=plan;plan=[];writePlan(storage,plan);draw();say("Planen er tømt");
      panel.insertAdjacentHTML("beforeend",'<p><button type="button" class="btn" data-ut-undo>Angre</button></p>');
      panel.querySelector("[data-ut-undo]").addEventListener("click",()=>{plan=old;writePlan(storage,plan);draw()});
    }else if("utCopy" in set){
      try{await navigator.clipboard.writeText(planText(data,plan));say("Planen er kopiert");button.textContent="Kopiert"}catch{say("Kunne ikke kopiere");button.textContent="Kunne ikke kopiere"}
      setTimeout(()=>{button.textContent="Kopier planen"},2500);
    }else if("utRetry" in set)start();
  });
  root.addEventListener("input",event=>{
    if(event.target.matches("[data-ut-text]")){text=event.target.value;refill()}
  });
  root.addEventListener("change",event=>{
    if(event.target.matches("[data-ut-subject]")){subject=event.target.value;refill()}
    if(event.target.matches("[data-ut-sure]")){sure=event.target.checked;refill()}
  });
  root.querySelector(".tabs").addEventListener("keydown",event=>{
    const step={ArrowRight:1,ArrowLeft:-1}[event.key];if(!step)return;
    event.preventDefault();const index=TABS.findIndex(([id])=>id===tab);
    const next=root.querySelector(`[data-ut-tab="${TABS[(index+step+TABS.length)%TABS.length][0]}"]`);next.click();next.focus();
  });

  async function start(){
    panel.innerHTML=stateMessage({kind:"loading",text:"Laster …"});
    const [found]=await Promise.all([load("utveksling.json").catch(()=>null),ensureStyles()]);
    if(stopped)return;
    if(!found){panel.innerHTML=stateMessage({kind:"error",title:"Kunne ikke hente listen",text:"Sjekk nettet og prøv igjen.",action:{label:"Prøv igjen",attributes:"data-ut-retry"}});return}
    data=found;open=data.places.some(place=>place.id===startPlace)?startPlace:"";
    draw();
    const land=await load("globe-land.json").catch(()=>null);
    if(stopped||!land||globe)return;
    globe=createGlobe(root.querySelector("[data-ut-globe]"),{land,places:data.places,view:kept.view,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,
      onPick:id=>{location.hash=HOME+"/"+id}});
    globe.show(open);
  }
  draw();start();
  return ()=>{stopped=true;clearTimeout(quiet);Object.assign(kept,{text,subject,sure,view:globe?.view()||kept.view});globe?.stop()};
}
