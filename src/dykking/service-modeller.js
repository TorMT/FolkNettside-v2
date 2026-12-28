// Which regulator the service page is about. The guides of service.js are written for the DST; for another
// first stage the steps of each tab are swapped for that model's own text, 3D, faults and sources.
// The second stage is the XTX50 for all of them.
import {esc} from "./dive-part.js";
import {STAGES} from "./vedlikehold-service.js";
import {TEXT,FAULTS,STOP,UNKNOWN} from "./service-tekst.js";
import {SCENES} from "./service-scener.js";
import {tekText,tekFaults,tekStop,tekUnknown} from "./service-tek-tekst.js";
import {tekScenes,REPLACED} from "./service-scener-flere.js";
import {guidesOf,partsHTMLOf} from "./service-rega.js";
import * as fsr from "./service-fsr-scener.js";
import * as legend from "./service-legend-scener.js";
import * as mk17 from "./service-mk17-scener.js";

/* `checked` is only said where the numbers have been compared with the manual itself. */
export const MODELS={
  dst:{name:"DST",manual:"Apeks AP5824 utg. 3 (DST og UST)",edition:"AP5824 utg. 3",code:"DST",
    checked:"Moment, trykk, kryp og dreieretninger ved demontering er kontrollert mot manualen. Delelisten er ikke kontrollert mot den."},
  tek3:{name:"TEK3",manual:"Apeks AP5317 utg. 1 (DS, US, TEK3 og Extrair)",edition:"AP5317 utg. 1",code:"DSTEK",checked:"Kontrollert mot manualen."},
  ds4:{name:"DS4",manual:"Apeks AP5317 utg. 1 (DS, US, TEK3 og Extrair)",edition:"AP5317 utg. 1",code:"DSTEK",checked:"Kontrollert mot manualen."},
  fsr:fsr.MODEL,
  legend:legend.MODEL,
  mk17:mk17.MODEL
};
export const SECOND={name:"XTX50",manual:"Apeks AP6209 utg. 4, 2006",checked:"Moment, trykk og dreieretninger ved demontering er kontrollert mot manualen."};

const STORE="folk.dykk.service.modell";
export const storedModel=()=>{try{const id=localStorage.getItem(STORE);return MODELS[id]?id:"dst"}catch{return "dst"}};
export const storeModel=id=>{try{localStorage.setItem(STORE,id)}catch{}};

export const leadOf=model=>MODELS[model].lead||`Apeks ${MODELS[model].name} og ${SECOND.name}: ta fra hverandre, vaske, sette sammen og prøve.`;

export function selectorHTML(model){
  const own=MODELS[model];
  return `<div class="dy-service-model">
    <p class="dy-service-model-title" id="dy-service-model">Din regulator</p>
    <div role="group" aria-label="1. trinn"><span>1. trinn</span>${Object.entries(MODELS).map(([id,item])=>`<button type="button" class="dy-button" data-model="${id}" aria-pressed="${id===model}">${item.name}</button>`).join("")}</div>
    ${own.own?"":`<div><span>2. trinn</span><b>${SECOND.name}</b></div>`}
    <p>${esc(own.name)}: ${esc(own.manual)}. ${esc(own.checked)}</p>
    ${own.own?"":`<p>${esc(SECOND.name)}: ${esc(SECOND.manual)}. ${esc(SECOND.checked)}</p>`}
  </div>`;
}

/* ---------- which parts are replaced ---------- */
const NAMES={
  tek3:{byttes:["Membran (9)","HP-ventil med sete (12)","O-ringer på og i balansepluggen (14, 15, 16)","O-ringer i DIN-enden (19, 26)","Konisk filter (30)","O-ringer på pluggene (19, 21)"],
    beholdes:["Endekappe (1)","Miljømembran (2)","Overføringsstykke (4)","Justeringsskrue (5)","Fjær (6)","Støpt ring (34)","Membranklemme (7)","Fjærholder (8)","Løftepinne (10)","Hus (11)","Fjær (13)","Balanseplugg (17)","Plugger (18, 20)","DIN-ratt og DIN-kobling (31, 32)"]},
  ds4:{byttes:["Miljømembran (2)","Membran (9)","HP-ventil med sete (12)","O-ringer på og i balansepluggen (14, 15, 16)","O-ringer i inntaket (19, 26)","Konisk filter (30) eller skivefilter (24)","O-ringer på pluggene (19, 21)"],
    beholdes:["Endekappe (1)","Dekal (3)","Overføringsstykke (4)","Justeringsskrue (5)","Fjær (6)","Membranklemme (7)","Fjærholder (8)","Løftepinne (10)","Hus (11)","Fjær (13)","Balanseplugg (17)","Plugger (18, 20)","DIN eller bøyle"]}
};
const dstNames=()=>Object.fromEntries(["byttes","beholdes"].map(cat=>[cat,STAGES[0].parts.filter(part=>part.cat===cat).map(part=>part.name)]));
export function partsHTML(model){
  if(MODELS[model].own)return partsHTMLOf(MODELS[model].own);
  const names=NAMES[model]||dstNames();
  const source=NAMES[model]?`Sprengskissen i AP5317 utg. 1 merker delene som alltid byttes med stjerne (s. ${model==="tek3"?20:17}). Servicesettet for 1. trinn er AP0241.`:"Slik delene er delt på Vedlikehold-siden. Kontroller mot sprengskissen og servicesettet for din modell.";
  return `<section class="dy-oppsett-end dy-service-parts"><h3>Deler i ${MODELS[model].name}: byttes og beholdes</h3><p>${source}</p>
    <div>${[["byttes","Byttes hver service"],["beholdes","Beholdes når kontrollen er god"]].map(([cat,title])=>`<div class="is-${cat}"><h4>${title}</h4><ul>${names[cat].map(name=>`<li>${esc(name)}</li>`).join("")}</ul></div>`).join("")}</div>
    <p>For deg som dykker: det som byttes er pakninger, filter og myke deler som eldes og får spor, også når regulatoren har ligget ubrukt. Metalldelene følger regulatoren videre. Er hus, plugg eller annet metall skadet, kommer det i tillegg til servicesettet.</p></section>`;
}

/* ---------- the guides of one model ---------- */
const PARTS_STEP={id:"Deler",name:"Byttes og beholdes",short:"Deler"};
const PARTS_TEXT=model=>({navn:"Byttes og beholdes",gjor:"Legg delene i den rekkefølgen de kommer ut. De røde byttes hver service og kastes når jobben er godkjent. Resten vaskes, kontrolleres og brukes igjen.",
  se:"Nye deler fra settet ligger klare, en for hver som kastes.",feil:"Blande brukte og nye O-ringer.",kilde:model==="dst"?"Listen under denne fanen.":`[DSTEK] s. ${model==="tek3"?20:17}.`});
const run=(prefix,from,to)=>Array.from({length:to-from+1},(_,i)=>`${prefix}${from+i}`);

export function forModel(guides,model){
  const own=MODELS[model];
  if(own.own)return guidesOf(guides,own.own);
  const partsStep={...PARTS_STEP,...SCENES.Deler,text:PARTS_TEXT(model)};
  if(model==="dst")return guides.map(guide=>guide.id==="demonter1"?{...guide,steps:[partsStep,...guide.steps],parts:model}:guide);

  const texts=tekText(model),scenes=tekScenes(model),glb=`dykking-service-${model}`;
  const drawn=Object.fromEntries(guides.flatMap(guide=>guide.steps).filter(step=>step.art).map(step=>[step.id,step.art]));
  const stepOf=(id,section)=>{
    const text=texts[id]||TEXT[id],base={id,name:text.navn,short:`${id} ${text.navn}`,section,text};
    if(drawn[id])return {...base,art:drawn[id].replaceAll(MODELS.dst.edition,own.edition)};
    const scene=scenes[id]||(id==="E14"?{...scenes.E13,tag:[]}:SCENES[id]);
    return {...base,...scene};
  };
  const tek=model==="tek3";
  const tabs={
    start:{ids:[...run("A",1,tek?8:7),...run("B",1,4)],sections:{A1:"Klargjør",B1:"Mål før du åpner"}},
    demonter1:{ids:run("C",1,7),title:`Demontere 1. trinn (${own.name})`,
      intro:`Tall i parentes er delnummer i ${own.edition} (sprengskissen på s. ${tek?20:17}).${tek?" Venstre og høyre hus er speilvendt, ellers er de like. Huset har ingen dreibar krone.":" Tegningen viser vanlig DS4 med DIN-kobling."}`,
      after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens»."},
    vask:{ids:run("E",1,17),sections:{E1:"Vanlig servicevask",E5:"Oksygenvask",E15:`Grenser for oksygen, ${own.name} og XTX50`}},
    sammen:{ids:[...run("C",8,13),...run("D",9,17),...run("F",1,6)],sections:{C8:`1. trinn (${own.name})`,D9:"2. trinn (XTX50)",F1:"Sluttprøve"}}
  };
  const codes=["XTX",own.code,"DAN","BRUK"];
  const rows={faultRows:[...tekFaults(),...FAULTS.filter(row=>!/DST|TX40/.test(row[3]))],stopRows:tekStop(),unknown:tekUnknown(model)};
  return guides.map(guide=>{
    const made={...guide,...rows,codes,model:glb,poster:glb},change=tabs[guide.id];
    if(!change)return guide.id==="demonter2"?{...guide,...rows,codes}:made;
    const {ids,sections={},...words}=change;
    const steps=ids.map(id=>stepOf(id,sections[id]));
    return {...made,...words,steps:guide.id==="demonter1"?[{...partsStep,...scenes.Deler},...steps]:steps,...guide.id==="demonter1"?{parts:model}:{}};
  });
}
export {REPLACED,STOP,UNKNOWN};
