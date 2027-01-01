// #/courses/utveksling: where others have been, which courses were approved, and a plan of one's own.
// #/courses/utveksling/<place> opens one place.
import {pageHead,stateMessage} from "../shell/page-parts.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {STATUS,countStatus,courseKey,describePlan,findPlaces,findSubjects,planText,readPlan,realCode,subjectName,togglePlan,writePlan} from "./utveksling-core.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {TERMS,checkPlan,cleanCode,emptyChoice,findProfile,isSure,rankPlaces,fitPlace,readChoice,requirements,writeChoice} from "./studie-core.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {createGlobe} from "./globe.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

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
        <section class="ut-study" data-ut-study aria-label="Studiet ditt"></section>
        <div class="tabs" role="tablist" aria-label="Utveksling">${TABS.map(([id,label])=>`<button type="button" role="tab" id="ut-tab-${id}" aria-controls="ut-panel" data-ut-tab="${id}">${label}${id==="plan"?' <span data-ut-count></span>':""}</button>`).join("")}</div>
        <div id="ut-panel" role="tabpanel" data-ut-panel>${stateMessage({kind:"loading",text:"Laster …"})}</div>
      </div>
    </div>
    <p class="ut-live" role="status" data-ut-live></p>
  </main>`;
}

let styles=null;
function ensureStyles(){
  return styles??=new Promise(resolve=>{
    const link=document.createElement("link");
    link.rel="stylesheet";link.href=new URL("../../assets/pages-utveksling.css",import.meta.url).href;
    link.onload=link.onerror=resolve;document.head.append(link);
  });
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
  let plan=readPlan(storage),studies=null,choice=readChoice(storage),editing=!choice.profile,slots=[];
  const panel=root.querySelector("[data-ut-panel]"),live=root.querySelector("[data-ut-live]");
  const say=message=>{live.textContent=message;clearTimeout(quiet);quiet=setTimeout(()=>{live.textContent=""},4000)};

  const chip=course=>`<span class="ut-status is-${course.status}">${esc(STATUS[course.status].label)}${course.year?` ${course.year}`:""}</span>`;
  const inPlan=key=>plan.some(item=>item.key===key);
  const addButton=(place,course)=>{
    const key=courseKey(place,course),on=inPlan(key);
    return `<button type="button" class="btn ut-add${on?" is-on":""}" aria-pressed="${on}" data-ut-add="${esc(key)}" data-term="${esc(course.term||"høst")}" aria-label="${esc(course.name)} i planen">${on?"I planen":"Legg i plan"}</button>`;
  };
  const needed=code=>slots.some(slot=>!slot.done&&!slot.free&&slot.any.includes(code));
  const courseHTML=(place,course,{where=false}={})=>`<li class="ut-course${!where&&needed(course.to)?" is-needed":""}"><div>
      <p class="ut-from">${esc([where?`${place.short}, ${place.city}`:"",course.code].filter(Boolean).join(" · "))}</p>
      <strong>${course.url?`<a href="${esc(course.url)}" target="_blank" rel="noopener">${esc(course.name)}</a>`:esc(course.name)}</strong>
      ${where?"":`<p class="ut-to">Erstatter ${esc(subjectName(data,course.to))}${needed(course.to)?' <b>Du trenger dette</b>':""}</p>`}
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

  const mark=item=>`<span class="ut-mark is-${item?item.status:"none"}" aria-hidden="true"></span>`;
  /** One line for each requirement, with what covers it. */
  const needsHTML=(cover,{empty="Ikke dekket",action=null}={})=>`<ul class="ut-needs">${cover.map(({slot,item})=>`<li class="${item?"is-met":slot.done?"is-done":""}">${mark(item)}<span><strong>${esc(slot.name)}</strong><small>${slot.done?"Tatt på NTNU":item?esc(item.courses.map(course=>course.name).join(" + "))+". "+esc(STATUS[item.status].label)+".":slot.free?"Fri plass. Ofte lett å dekke.":empty}</small></span>${action?action(slot,item):""}</li>`).join("")}</ul>`;
  function studyHTML(){
    const box=root.querySelector("[data-ut-study]"),profile=findProfile(studies,choice.profile);
    slots=requirements(data,studies,choice);
    if(!editing&&profile){
      box.innerHTML=`<p class="ut-chosen"><span><strong>${esc(profile.name)}</strong><small>${esc(TERMS[choice.term])}</small></span><button type="button" class="btn" data-ut-edit>Endre</button></p>`;return;
    }
    const common=(profile?.study.common||[]).filter(code=>!choice.add.includes(code));
    box.innerHTML=`<h2>Studiet ditt</h2>
      <p>${profile?"Merk av det du har tatt, så regnes det ikke med.":"Velg studiet ditt, så får du se hvilke steder som passer, og hvilke emner du må ha med."}</p>
      <div class="ut-filters"><label><span>Retning</span><select data-ut-profile><option value="">Velg</option>${studies.studies.map(study=>study.profiles.length>1?`<optgroup label="${esc(study.name)}">${study.profiles.map(option).join("")}</optgroup>`:study.profiles.map(option).join("")).join("")}</select></label>
        <label><span>Når reiser du?</span><select data-ut-term>${Object.entries(TERMS).map(([id,label])=>`<option value="${id}"${id===choice.term?" selected":""}>${label}</option>`).join("")}</select></label></div>
      ${profile?`<fieldset class="ut-own"><legend>Dette må dekkes</legend>${slots.map(slot=>`<div><label class="ut-check"><input type="checkbox" data-ut-done="${esc(slot.id)}"${slot.done?" checked":""}><span>${esc(slot.name)}<small>${slot.done?"Tatt":"Har tatt"}</small></span></label>${slot.added?`<button type="button" class="btn" data-ut-drop="${esc(slot.any[0])}" aria-label="Fjern ${esc(slot.name)}">Fjern</button>`:""}</div>`).join("")}</fieldset>
      <p class="ut-note">${profile.complete?`Kilde: ${esc(profile.source)}. Sjekk mot planen for ditt kull.`:"Listen er ikke komplett for denne retningen. Legg til de obligatoriske emnene fra studieplanen din."} <a href="https://www.ntnu.no/studier/studieplan#programmeCode=MTMART" target="_blank" rel="noopener">Åpne studieplanen</a></p>
      <form class="ut-add-form" data-ut-form><label><span>Legg til emne</span><input data-ut-code-input list="ut-codes" placeholder="TMR4190" autocomplete="off" autocapitalize="characters" maxlength="12"></label><datalist id="ut-codes">${Object.keys(data.subjects).filter(realCode).map(code=>`<option value="${code}">${esc(data.subjects[code])}</option>`).join("")}</datalist><button class="btn">Legg til</button></form>
      <p class="ut-form-error" role="alert" data-ut-form-error></p>
      ${common.length?`<p class="ut-common"><span>Andre på studiet har erstattet:</span>${common.map(code=>`<button type="button" class="btn" data-ut-common="${esc(code)}">${esc(data.subjects[code])}</button>`).join("")}</p>`:""}
      <p class="ut-plan-actions"><button type="button" class="btn primary" data-ut-ready>Vis steder som passer</button><button type="button" class="btn" data-ut-forget>Nullstill</button></p>`:""}`;
  }
  const option=profile=>`<option value="${esc(profile.id)}"${profile.id===choice.profile?" selected":""}>${esc(profile.name)}</option>`;
  const fitLine=fit=>{
    const names=test=>fit.cover.filter(({slot,item})=>!slot.free&&test(item)).map(({slot,item})=>item&&slot.any.length>1?data.subjects[item.to]:slot.label||data.subjects[slot.any[0]]||slot.name);
    const sureOnes=names(item=>item&&isSure(item.status)),before=fit.cover.some(({slot,item})=>!slot.free&&item?.status==="godkjent"),maybe=names(item=>item&&!isSure(item.status));
    return `${sureOnes.length?`<span class="ut-fit">${mark({status:before?"godkjent":"oversikt"})}${esc(sureOnes.join(", "))}</span>`:""}${maybe.length?`<span class="ut-fit">${mark({status:"forslag"})}Kanskje: ${esc(maybe.join(", "))}</span>`:""}`;
  };
  function rankedList(){
    const list=rankPlaces(data,slots,{term:choice.term,text,subject,sure});
    const groups=[["Passer best",list.filter(entry=>entry.best)],["Dekker noe",list.filter(entry=>!entry.best&&entry.fit.met)],["Dekker ingen av kravene",list.filter(entry=>!entry.fit.met)]];
    globe?.only(list.filter(entry=>entry.fit.met).map(({place})=>place.id),groups[0][1].map(({place})=>place.id));
    if(!list.length)return stateMessage({title:"Ingen treff",text:"Prøv et annet ord, eller ta med forslagene."});
    const hint=findProfile(studies,choice.profile)?.complete?"":`<p class="ut-note">Listen over krav er ikke komplett for retningen din. Legg til emnene dine under «Endre», så blir treffene bedre.</p>`;
    return hint+groups.filter(([,entries])=>entries.length).map(([title,entries],index)=>{
      const rows=`<ul class="rows${title==="Passer best"?" ut-best":""}">${entries.map(({place,fit})=>`<li><a href="#${HOME}/${esc(place.id)}"><strong>${esc(place.city)}, ${esc(place.country)}</strong><span>${esc(place.name)}</span>${fit.met?`${fitLine(fit)}<span class="ut-sum">Dekker ${fit.met} av ${fit.hard} krav</span>`:`<span class="ut-sum">${esc(summary(place))}</span>`}</a></li>`).join("")}</ul>`;
      return title==="Dekker ingen av kravene"?`<details class="ut-rest"><summary>${title} (${entries.length})</summary>${rows}</details>`:`<h2 class="ut-group">${title}</h2>${rows}`;
    }).join("");
  }
  const hardLeft=()=>slots.some(slot=>!slot.free&&!slot.done);

  function placesList(){
    if(hardLeft())return rankedList();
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
      ${hardLeft()?`<section class="ut-place-fit"><h3>Dette trenger du</h3>${needsHTML(fitPlace({...place,all:place.courses},slots,choice.term).cover,{empty:"Ikke funnet her"})}</section>`:""}
      ${hardLeft()?"<h3>Alle emner</h3>":""}<ul class="ut-courses">${[...courses].sort((a,b)=>needed(b.to)-needed(a.to)).map(course=>courseHTML(place,course)).join("")}</ul>${legend()}</article>`;
  }
  function subjectsList(){
    const groups=findSubjects(data,{text,sure});
    if(!groups.length)return stateMessage({title:"Ingen treff",text:"Prøv et annet ord, eller ta med forslagene."});
    const html=group=>`<details class="ut-subject" data-ut-code="${esc(group.code)}"${groups.length===1||group.code===subject?" open":""}><summary><span><strong>${esc(group.name)}</strong><small>${esc([realCode(group.code),group.places+(group.places===1?" sted":" steder")].filter(Boolean).join(" · "))}</small></span></summary>
      <ul class="ut-courses">${group.options.map(({place,course})=>courseHTML(place,course,{where:true})).join("")}</ul></details>`;
    const mine=groups.filter(group=>needed(group.code)),rest=groups.filter(group=>!needed(group.code));
    return mine.length?`<h2 class="ut-group">Du trenger</h2>${mine.map(html).join("")}${rest.length?`<h2 class="ut-group">Andre emner</h2>${rest.map(html).join("")}`:""}`:rest.map(html).join("");
  }
  function planHTML(){
    const {rows,terms,notes}=describePlan(data,plan);
    const cover=checkPlan(data,plan,slots),left=cover.filter(({slot,item})=>!item&&!slot.done);
    const needs=slots.length?`<section class="ut-check-list"><h2>Må inn i planen<span>${left.length?`${left.length} mangler`:"Alt er dekket"}</span></h2>${needsHTML(cover,{action:(slot,item)=>item||slot.done||slot.free?"":`<button type="button" class="btn" data-ut-find="${esc(slot.any.length===1?slot.any[0]:"")}" aria-label="Finn steder for ${esc(slot.name)}">Finn steder</button>`})}</section>`:"";
    if(!rows.length&&needs)return needs+'<p class="ut-note">Trykk «Legg i plan» ved emnene du vurderer. Planen lagres bare på denne enheten.</p>';
    if(!rows.length)return stateMessage({title:"Planen er tom",text:"Trykk «Legg i plan» ved emnene du vurderer. Planen lagres bare på denne enheten."});
    return `${needs}${terms.map(({term,rows:list,sp:sum,unknown})=>`<section class="ut-term"><h2>${term==="høst"?"Høst":"Vår"}<span>${list.length?`${sp(sum)}${unknown?` + ${unknown} uten oppgitt poeng`:""} av 30`:""}</span></h2>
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
    if(studies.studies.length)studyHTML();
    const place=tab==="steder"&&data.places.find(item=>item.id===open);
    globe?.show(place?.id||"");if(!place&&tab!=="steder")globe?.only(null);
    if(place)globe?.only(null);
    panel.innerHTML=place?placeHTML(place):tab==="plan"?planHTML():tab==="sok"?`<div class="ut-apply">${STEPS}</div>`
      :filters({withSubject:tab==="steder"})+`<div data-ut-list>${list()}</div>`+legend();
  }
  const refill=()=>{panel.querySelector("[data-ut-list]").innerHTML=list()};

  const keep=()=>{writeChoice(storage,choice);draw()};
  root.addEventListener("submit",event=>{
    event.preventDefault();const input=event.target.querySelector("input"),code=cleanCode(input.value);
    if(!code){root.querySelector("[data-ut-form-error]").textContent="Skriv en emnekode, for eksempel TMR4190.";input.focus();return}
    if(!choice.add.includes(code))choice.add.push(code);
    keep();root.querySelector("[data-ut-code-input]").focus();
  });
  root.addEventListener("click",async event=>{
    const button=event.target.closest("button");if(!button)return;const set=button.dataset;
    if(set.utTab){
      tab=set.utTab;text="";
      if(open){open="";history.replaceState(history.state,"","#"+HOME)}
      draw();
    }else if("utEdit" in set){editing=true;draw();root.querySelector("[data-ut-profile]").focus()
    }else if("utReady" in set){editing=false;tab="steder";draw();say("Listen er sortert etter studiet ditt");root.querySelector("[data-ut-tab=steder]").focus({preventScroll:true});root.querySelector(".ut-main").scrollIntoView({block:"start"});
    }else if("utForget" in set){choice=emptyChoice();keep()
    }else if(set.utCommon){choice.add.push(set.utCommon);keep()
    }else if(set.utDrop){choice.add=choice.add.filter(code=>code!==set.utDrop);choice.done=choice.done.filter(id=>id!=="+"+set.utDrop);keep()
    }else if("utFind" in set){tab=set.utFind?"emner":"steder";subject=set.utFind;text="";draw();panel.querySelector(".ut-subject[open]")?.scrollIntoView({block:"center"});subject="";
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
      try{const left=checkPlan(data,plan,slots).filter(({slot,item})=>!item&&!slot.done).map(({slot})=>slot.name);
        await navigator.clipboard.writeText(planText(data,plan)+(left.length?"\n\nIkke dekket ennå: "+left.join(", ")+".":""));say("Planen er kopiert");button.textContent="Kopiert"}catch{say("Kunne ikke kopiere");button.textContent="Kunne ikke kopiere"}
      setTimeout(()=>{button.textContent="Kopier planen"},2500);
    }else if("utRetry" in set)start();
  });
  root.addEventListener("input",event=>{
    if(event.target.matches("[data-ut-text]")){text=event.target.value;refill()}
  });
  root.addEventListener("change",event=>{
    const field=event.target;
    if(field.matches("[data-ut-profile]")){choice={...emptyChoice(),term:choice.term,profile:field.value};keep();root.querySelector("[data-ut-profile]").focus()}
    if(field.matches("[data-ut-term]")){choice.term=field.value;keep();root.querySelector("[data-ut-term]").focus()}
    if(field.matches("[data-ut-done]")){
      const id=field.dataset.utDone;choice.done=field.checked?[...choice.done,id]:choice.done.filter(item=>item!==id);
      keep();root.querySelector(`[data-ut-done="${CSS.escape(id)}"]`)?.focus();
    }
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
    const [found,needs]=await Promise.all([load("utveksling.json").catch(()=>null),load("utveksling-studier.json").catch(()=>null),ensureStyles()]);
    if(stopped)return;
    if(!found){panel.innerHTML=stateMessage({kind:"error",title:"Kunne ikke hente listen",text:"Sjekk nettet og prøv igjen.",action:{label:"Prøv igjen",attributes:"data-ut-retry"}});return}
    data=found;studies=needs||{studies:[]};open=data.places.some(place=>place.id===startPlace)?startPlace:"";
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
