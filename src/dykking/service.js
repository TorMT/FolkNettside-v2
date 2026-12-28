// The service guide for the club's own regulators (Apeks DST and XTX50): the page of Vedlikehold and Oppsett,
// with the text of service-tekst.js, the 3D of service-scener.js and the drawings of service-art.js.
import {esc} from "./dive-part.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {guidePageHTML,mountGuidePage} from "./oppsett-mal.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {TEXT,SOURCES,FAULTS,STOP,UNKNOWN} from "./service-tekst.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {MODELS,SECONDS,storedModel,storeModel,storedSecond,storeSecond,defaultSecond,leadOf,rulesOf,extraNotes,selectorHTML,forModel} from "./service-modeller.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {SCENES} from "./service-scener.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {dealersHTML,SERVICE_INTRO,SERVICE_PARTS} from "./deler.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {ART} from "./service-art.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as skjema from "./service-skjema.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as utskrift from "./service-verktoy.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const notesFor=(model,second)=>[
  "For deg med opplæring, sammen med servicemanualen og servicesettet til akkurat din modell.",
  "Regulatoren holder deg i live: er du i tvil, stopp.",
  ...rulesOf(model,second),
  ...extraNotes(model,second),
  "Feil kan gi fri strøm, luftstans under vann eller brann i oksygen.",
  "«Mot klokka» betyr sett fra den siden verktøyet står på."
];

/* A pressure or a torque is never shown without the manual it comes from. Where the editions differ, no
   number is shown. These fields replace the ones in the source text. */
export const OWN={
  A5:{se:"At det finnes en vei ut for trykket. Stiger nålen raskt over 11 bar (AP5824 utg. 3): steng kranen og tøm.",
    gjor:"Bruk et mellomtrykksmanometer (måleområde 0–20 bar, AP5824 utg. 3) på en MP-port eller inflatorslange. Ha alltid et innstilt 2. trinn eller en avlastningsventil på trinnet når du trykksetter."},
  C6:{gjor:"Ta ut membranen (5) slik din manual sier: AP5824 utg. 3 lirker den forsiktig med O-ringverktøy, TX40-manualen (2000) blåser den ut med ren luft gjennom en MP-port med de andre plugget (trykket står i den manualen). Ta så ut løftepinnen (6)."},
  C10:{feil:"Feil moment. Utgavene av manualen oppgir ulike momenter for kronebolten og DIN-koblingen. Les i manualen for din modell og årgang, aldri et gjennomsnitt."},
  C11:{gjor:"Sett på manometer og 2. trinn, åpne kranen sakte, og vri justeringsskruen (24) i trinn på 1/8 omdreining. Inn øker trykket, ut senker det. Trykk på dusjen 10–15 ganger etter hver justering, til trykket stopper på 9–10 bar (AP5824 utg. 3).",
    se:"Krypet skal ikke være over 0,25 bar (AP5824 utg. 3, målt over 15 sekunder etter tømming).",
    feil:"Justere opp forbi målet og tro at det setter seg. Stiger det raskt over 11 bar (AP5824 utg. 3), er det HP-lekkasje: steng og tøm.",
    merk:"Eldre manualer har et annet utgangspunkt for skruen. Les i manualen for din årgang."},
  C13:{feil:"Overstramme. Les momentet i manualen for din årgang."},
  D12:{gjor:"Sett venturispak og blindstykke i huset med nye O-ringer. Hold armen nede og skyv røret inn så føttene griper i tappene. Skru på varmeveksleren for hånd og trekk til 5 Nm (AP6209 utg. 4) med armen loddrett."},
  D15:{gjor:"Nye O-ringer i begge ender av mutteren, skru på og trekk til 5 Nm (AP6209 utg. 4) mens du holder varmeveksleren. Med ca. 200 bar (AP6209 utg. 4), justerskruen helt ute og venturi på «+»: trykk dusjen med XTX-verktøyets side «ingen luft», så siden «luft»."},
  D16:{gjor:"Etter AP6209 utg. 4: still med justerskruen eller fjærjusteringen til 1,0–1,5 tommer vannsøyle (2,5–3,7 mbar) ved mellomtrykk 9,5 ±0,5 bar og ca. 200 bar i flasken. Mot klokka gir lettere pust, med klokka tyngre."},
  B1:{se:"9–10 bar (AP5824 utg. 3, DST). Utenfor betyr feil innstilling, sliten fjær eller feil inne i trinnet."},
  B2:{se:"Mer enn 0,25 bar stigning på 15 sekunder er for mye (AP5824 utg. 3). Tyder på slitt HP-ventil eller sete, riper eller O-ringer ved kronebolten, eller for hardt stilt fjær. Stigning over 11 bar: steng og tøm."},
  B3:{se:"XTX (AP6209 utg. 4): 1,0–1,5 tommer vannsøyle ved 9,5 ±0,5 bar. Høyt tall: lav arm, stram fjær, lavt mellomtrykk. Lavt tall eller susing: høy arm, slitt sete."},
  E4:{gjor:"Skyll godt i lunkent ferskvann med en gang, og blås tørt med filtrert luft på lavt trykk (ca. 2 bar, TX40-manualen 2000 og AP5824 utg. 3) eller la lufttørke."},
  F1:{se:"9–10 bar, høyst 0,25 bar kryp på 15 sekunder (AP5824 utg. 3)."},
  F2:{gjor:"Som B4, ved ca. 200 bar (AP5824 utg. 3), ett minutt."}
};
export const textOf=id=>({...TEXT[id],...OWN[id]});

const EDITION={DST:"AP5824 utg. 3",DSTEK:"AP5317 utg. 1",TX40:"TX40-manualen (2000)",XTX:"AP6209 utg. 4",BRUK:"brukerhåndboken"};
const clean=value=>String(value).replace(/\[([A-Z0-9]+)\]/g,(_,code)=>EDITION[code]||code).replace("(se C10)","(se C10 og manualen)");

const art=(name,paused=true)=>`${ART[name]}${paused?`<button type="button" class="dy-button dy-service-pause" data-pause aria-pressed="false">Pause</button>`:""}`;
/* Steps that are drawn instead of shown in 3D. */
const DRAWN={B2:art("creep"),C11:null,E11:art("film",false),E17:art("stop",false),F1:art("still"),F4:art("still")};
const SHOWN={E7:art("baths",false),E14:null};

const stepOf=id=>{
  const name=TEXT[id].navn,drawn=DRAWN[id]||SHOWN[id];
  const scene=id==="E14"?{...SCENES.E13,tag:[]}:SCENES[id];
  return drawn?{id,name,short:`${id} ${name}`,art:drawn}:{id,name,short:`${id} ${name}`,...scene};
};
const run=(prefix,from,to)=>Array.from({length:to-from+1},(_,i)=>`${prefix}${from+i}`);
const FIRST="dykking-service-forstetrinn",SECOND="dykking-service-andretrinn";
const tab=(id,name,title,intro,ids,poster,sections={},extra={})=>({id,name,title,intro,model:poster,poster,
  steps:ids.map(key=>({...stepOf(key),section:sections[key]})),...extra});

export const GUIDES=[
  tab("start","Før du begynner","Før du begynner","Alt skal ligge klart, og du skal ha målt, før noe åpnes.",
    [...run("A",1,7),...run("B",1,4)],FIRST,{A1:"Klargjør",B1:"Mål før du åpner"}),
  tab("demonter1","Demontere 1. trinn","Demontere 1. trinn (DST)",
    "Tall i parentes er delnummer i AP5824. Kontroller mot sprengskissen for din modell: UST (uten tørt fjærkammer) har membranhette (2) og justerskrue (1) i stedet for del 23–28.",
    run("C",1,7),FIRST,{},{after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens»."}),
  tab("demonter2","Demontere 2. trinn","Demontere 2. trinn (XTX50)",
    "Etter AP6209 utg. 4. Nyere utgaver og andre modeller kan avvike. «Krone» er metallsetet, «seat» (18) i manualen. «Lavtrykkssetet» er gummiskiven (29) på ventilen.",
    run("D",1,8),SECOND,{},{after:"Vask delene før du setter noe sammen igjen. Gummideler skal ikke i ultralyd eller syre."}),
  tab("vask","Vask og O2-rens","Vask og oksygenrens","Først den vanlige servicevasken. Oksygenvasken er strengere og kommer etterpå.",
    run("E",1,17),FIRST,{E1:"Vanlig servicevask",E5:"Oksygenvask",E15:"Grenser for oksygen, DST og XTX50"}),
  tab("sammen","Sette sammen og prøve","Sette sammen og prøve",
    "Tynn hinne Christo-Lube MCG-111 på nye O-ringer, tørk av det som synes. Membraner og eksosventil smøres ikke. Manualene ber ikke om fett på ventilsetet eller filteret.",
    [...run("C",8,13),...run("D",9,17),...run("F",1,6)],FIRST,{C8:"1. trinn (DST)",D9:"2. trinn (XTX50)",F1:"Sluttprøve"},{faults:true}),
  {id:"utskrift",name:"Skriv ut verktøy",model:FIRST,poster:FIRST,custom:utskrift,steps:[]},
  {id:"skjema",name:"Serviceskjema",model:FIRST,poster:FIRST,custom:skjema,steps:[]}
];
/* The printable tools are drawn for the DST and the XTX50, and say so to anyone with another regulator. */
const forOthers=(custom,chosen)=>({...custom,html:()=>`<p class="dy-oppsett-done">Verktøyene her er laget for Apeks DST og XTX50, ikke for ${esc(chosen)}. Stegene de viser til, hører til dem.</p>${custom.html()}`,
  endHTML:custom.endHTML,viewHTML:custom.viewHTML,mount:custom.mount});
/** The dealers of one tab: the kits and tools of the stages chosen. */
function kitsOf(tab,model,second){
  const first=MODELS[model].pack?.kits||["apeks1","verktoy1"],own=SECONDS[second].pack,other=own?own.kits||own.dealers||[second]:["apeks2","verktoy2"];
  if(tab==="demonter1")return first;
  if(tab==="demonter2")return other;
  if(tab==="vask")return ["o2fett"];
  return tab==="sammen"?[...first,...other.slice(0,1),"o2fett"]:[];
}
/** The tabs as they read for one first stage and one second stage. */
export const guidesFor=(model,asked)=>{
  const second=Object.hasOwn(SECONDS,asked)?asked:defaultSecond(model);
  const first=MODELS[model],own=SECONDS[second],apeks=first.brand==="Apeks",xtx=second==="xtx50";
  const guides=forModel(GUIDES,model,second,textOf);
  if(model==="dst"&&xtx)return guides;
  const chosen=`${first.brand} ${first.name} og ${own.brand} ${own.name}`;
  const codes=[first.code,own.code,"DAN",...apeks||xtx?["BRUK"]:[]];
  return guides.filter(guide=>guide.id!=="utskrift"||apeks||xtx).map(guide=>{
    const out={...guide,kits:kitsOf(guide.id,model,second)};
    if(guide.id==="skjema")out.codes=codes;
    if(guide.id==="utskrift"&&!(apeks&&xtx&&["tek3","ds4"].includes(model))){out.custom=forOthers(utskrift,chosen);out.codes=[...["dst","tek3","ds4"].includes(model)?["DST"]:[],...xtx?["XTX"]:[]]}
    return out;
  });
};
export const guideOf=(id,guides=GUIDES)=>guides.find(guide=>guide.id===id)||guides[0];

const line=(cls,label,value)=>value?`<p class="dy-oppsett-${cls}">${label?`<strong>${label}</strong> `:""}${esc(clean(value))}</p>`:"";
const list=items=>`<ul class="dy-oppsett-after">${items.map(item=>`<li>${esc(clean(item))}</li>`).join("")}</ul>`;
function stepHTML(step,i){
  const text=step.text||textOf(step.id);
  return `<article class="dy-oppsett-step" data-step="${i}" aria-labelledby="dy-service-h${i}">
    <h3 id="dy-service-h${i}">${["Deler","Virker","Verktøy2","Pust"].includes(step.id)?"":`<b>${step.id}</b> `}${esc(text.navn)}</h3>
    ${line("do","",text.gjor)}
    ${Array.isArray(text.se)?`<p class="dy-oppsett-check"><strong>Verktøy</strong></p>${list(text.se)}`:line("check","Sjekk",text.se)}
    ${line("wrong","Vanlig feil",text.feil)}${line("why","",text.merk)}
    <p class="dy-service-from">Kilde: ${esc(String(text.kilde||"").replace(/[[\]]/g,""))}</p>
    ${step.id==="F6"?`<p><a class="dy-link" href="#/dykking/service?del=skjema">Åpne serviceskjemaet</a></p>`:""}
  </article>`;
}
/** The source codes named in the steps of a tab, written out with links. */
export function sourcesOf(guide){
  const named=[...guide.steps.map(step=>(step.text||textOf(step.id)).kilde||""),...guide.faults?(guide.faultRows||FAULTS).map(row=>row[3]):[]].join(" ");
  const codes=Object.keys(SOURCES).filter(code=>guide.custom?(guide.codes||["XTX","DST","DAN","BRUK"]).includes(code)&&(code!=="DAN"||guide.id==="skjema"):named.includes(`[${code}]`));
  return `<section class="dy-oppsett-end dy-service-sources"><h3>Kilder</h3><p>Sidetall er de manualen selv oppgir. Sjekk at utgaven passer din modell og årgang.</p>
    <ul>${codes.map(code=>`<li><b>${code}</b> <a href="${esc(SOURCES[code][1])}" target="_blank" rel="noopener">${esc(SOURCES[code][0])}</a></li>`).join("")}</ul></section>`;
}
const unknownHTML=guide=>`<section class="dy-oppsett-end"><h3>Dette er ikke bekreftet</h3>${list(guide.unknown||UNKNOWN)}</section>`;
const faultsHTML=guide=>`<section class="dy-oppsett-end"><h3>Vanlige feil</h3>${guide.faultsNote?`<p>${esc(guide.faultsNote)}</p>`:""}<table class="dy-oppsett-table"><thead><tr>${["Symptom","Sannsynlig årsak","Hva du gjør","Kilde"].map(name=>`<th scope="col">${name}</th>`).join("")}</tr></thead>
    <tbody>${(guide.faultRows||FAULTS).map(row=>`<tr>${row.map((cell,i)=>i?`<td>${esc(i===3?cell.replace(/[[\]]/g,""):clean(cell))}</td>`:`<th scope="row">${esc(cell)}</th>`).join("")}</tr>`).join("")}</tbody></table></section>
  <section class="dy-oppsett-end"><h3>Stopp og lever til verksted</h3>${list(guide.stopRows||STOP)}</section>`;
/* SF-1 is named for the Apeks kits only. */
const introOf=keys=>keys.some(key=>key.startsWith("apeks"))?SERVICE_INTRO:SERVICE_INTRO.replace(/ SF-1 [^.]*\./,"");
const BACK=`<p class="dy-service-link"><a class="dy-link" href="#/dykking/vedlikehold?del=service">Årlig service: hva byttes, og hva det betyr for deg</a></p>`;

const stepsHTML=guide=>`<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p></header>
  ${guide.steps.map((step,i)=>`${step.section?`<h3 class="dy-oppsett-section">${esc(step.section)}</h3>`:""}${stepHTML(step,i)}`).join("")}
  ${guide.after?`<p class="dy-oppsett-done">${esc(guide.after)}</p>`:""}`;
const endHTML=guide=>`${guide.partsHTML||""}${guide.extra||""}${dealersHTML(guide.kits||SERVICE_PARTS[guide.id]||[],introOf(guide.kits||SERVICE_PARTS[guide.id]||[]))}${guide.faults?faultsHTML(guide):""}${guide.id==="vask"||guide.faults?unknownHTML(guide):""}${sourcesOf(guide)}<section class="dy-oppsett-end"><h3>Hører sammen med</h3>${BACK}</section>`;
export const guideHTML=guide=>guide.custom?guide.custom.html()+sourcesOf(guide):stepsHTML(guide)+endHTML(guide);
const render=guide=>({main:stepsHTML(guide),end:endHTML(guide)});
export function pageHTML(del=""){
  const model=storedModel(),second=storedSecond(model),guides=guidesFor(model,second);
  skjema.setEnd(()=>sourcesOf(guideOf("skjema",guides)));
  return guidePageHTML({id:"service",title:"Service på regulator",lead:leadOf(model,second),actions:selectorHTML(model,second),notes:notesFor(model,second),guides,guide:guideOf(del,guides),render});
}
/* A link may name the stages (?del=demonter1&modell=tek3, or modell=tek3,g260). Old links carried the first
   stage in del: ds4, tek3-demonter1. */
export function mount(root,{del=""}={}){
  const [first,...rest]=del.split("-");
  const asked=new URLSearchParams(String(globalThis.location?.hash||"").split("?")[1]||"").getAll("modell").join(",").split(",");
  if(MODELS[first]){asked.unshift(first);del=rest.join("-")}
  let named=false;
  for(const id of asked){
    if(Object.hasOwn(MODELS,id)){storeModel(id);named=true}
    if(Object.hasOwn(SECONDS,id)){storeSecond(id);named=true}
  }
  if(named)root.querySelector(".dy-page").outerHTML=pageHTML(del);
  let cleanup=null;
  const start=del=>{
    const guides=guidesFor(storedModel(),storedSecond(storedModel()));
    cleanup=mountGuidePage(root,{id:"service",del,guides,guideOf:id=>guideOf(id,guides),render,
      onClick(button,{page,guide}){
        const kind=button.dataset.model?"model":button.dataset.second?"second":"";
        if(kind){
          // The whole page follows the choice, so it is written out again on the same tab.
          const id=button.dataset[kind];
          if(id===(kind==="model"?storedModel():storedSecond(storedModel())))return;
          (kind==="model"?storeModel:storeSecond)(id);cleanup();
          page.outerHTML=pageHTML(guide.id);
          // A model named in the address would otherwise come back on reload.
          globalThis.history?.replaceState(history.state,"",`#/dykking/service?del=${guide.id}`);
          start(guide.id);
          root.querySelector(`[data-${kind}="${id}"]`)?.closest("details")?.querySelector("summary")?.focus({preventScroll:true});
          return;
        }
        if(!button.hasAttribute("data-pause"))return;
        const paused=page.classList.toggle("is-paused");
        button.setAttribute("aria-pressed",String(paused));button.textContent=paused?"Spill av":"Pause";
      }});
  };
  start(del);
  return ()=>cleanup();
}
