// Which first and second stage the service page is about, and the guides as they read for that choice.
import {esc} from "./dive-part.js";
import {STAGES} from "./vedlikehold-service.js";
import {TEXT,FAULTS,STOP,UNKNOWN,SOURCES} from "./service-tekst.js";
import {SCENES} from "./service-scener.js";
import {tekText,tekFaults,tekStop,tekUnknown} from "./service-tek-tekst.js";
import {tekScenes,REPLACED} from "./service-scener-flere.js";
import {G260} from "./service-g260-scener.js";

/* The two choices of the page. The guides of service.js are written for the DST and the XTX50; every other
   stage is a `pack` that swaps the steps about it for its own text, 3D, faults and sources.

   A new model is one file that exports a pack, and one line below (addFirst or addSecond). Both kinds:
     {id, brand, name, manual, edition, checked, code, rule?, model (GLB name), sources:{CODE:[title,url]},
      text:()=>({id:{navn,gjor,se,feil,kilde,merk}}), scenes:()=>({id:scene}), sections:{id:title},
      faults:()=>rows, stop:()=>rows, unknown:()=>rows, kits:{tab:[keys of deler.js]}}
   First stage: steps:{start,demonter1,vask,montere,slutt} (ids), tabs:{demonter1:{title,intro,after}},
     parts:{byttes,beholdes,source,note?}. scenes.Deler is shown first in demonter1.
   Second stage: steps:{demonter2,montere}, title, intro, after, together (intro of the tab that puts together),
     kit (added to A2), tools (added to A4), layout (tools of A4 in 3D, from its model), parts:{title,intro,lists,note?}.
     Text and scenes for B3, F3 or any other id replace the general ones. */
export const BRANDS=["Apeks","Scubapro","Aqualung"];
const CHECKED="Moment, trykk og dreieretninger ved demontering er kontrollert mot manualen.";
export const MODELS={
  dst:{brand:"Apeks",name:"DST",manual:"Apeks AP5824 utg. 3 (DST og UST)",edition:"AP5824 utg. 3",code:"DST",
    checked:"Moment, trykk, kryp og dreieretninger ved demontering er kontrollert mot manualen. Delelisten er ikke kontrollert mot den."}
};
export const SECONDS={
  xtx50:{brand:"Apeks",name:"XTX50",manual:"Apeks AP6209 utg. 4, 2006",edition:"AP6209 utg. 4",code:"XTX",checked:CHECKED}
};
const add=(map,pack)=>{
  Object.assign(SOURCES,pack.sources);
  map[pack.id]={brand:pack.brand,name:pack.name,manual:pack.manual,edition:pack.edition,code:pack.code,checked:pack.checked,rule:pack.rule,pack};
};
export const addFirst=pack=>add(MODELS,pack),addSecond=pack=>add(SECONDS,pack);

/* Storage can be refused (private windows); the choice then lasts as long as the page. */
const memory={};
const choice=(key,map,fallback)=>({
  get:()=>{let id=memory[key];try{id=localStorage.getItem(key)||id}catch{}return Object.hasOwn(map,id)?id:fallback},
  set:id=>{memory[key]=id;try{localStorage.setItem(key,id)}catch{}}
});
export const {get:storedModel,set:storeModel}=choice("folk.dykk.service.modell",MODELS,"dst");
export const {get:storedSecond,set:storeSecond}=choice("folk.dykk.service.andretrinn",SECONDS,"xtx50");

export function leadOf(model,second="xtx50"){
  const a=MODELS[model],b=SECONDS[second];
  return `${a.brand} ${a.name} og ${a.brand===b.brand?"":`${b.brand} `}${b.name}: ta fra hverandre, vaske, sette sammen og prøve.`;
}
const RULES={
  Apeks:"Apeks tillater service bare av fabrikkopplærte teknikere hos autorisert forhandler, og uautorisert reparasjon er unntatt fra garantien."
};
/** What the maker says about who may do the work, for the brands chosen. */
export const rulesOf=(model,second="xtx50")=>[...new Set([MODELS[model],SECONDS[second]].map(item=>item.rule||RULES[item.brand]).filter(Boolean))];

export function selectorHTML(model,second="xtx50"){
  const stage=(label,map,kind,chosen)=>`<div class="dy-service-stage" role="group" aria-label="${label}"><span>${label}</span><div>${BRANDS.map(brand=>{
    const own=Object.entries(map).filter(([,item])=>item.brand===brand);
    return own.length?`<div class="dy-service-brand" role="group" aria-label="${label}, ${brand}"><span>${brand}</span><div>${own.map(([id,item])=>
      `<button type="button" class="dy-button" data-${kind}="${id}" aria-pressed="${id===chosen}">${esc(item.name)}</button>`).join("")}</div></div>`:"";
  }).join("")}</div></div>`;
  return `<div class="dy-service-model">
    <p class="dy-service-model-title" id="dy-service-model">Din regulator</p>
    ${stage("1. trinn",MODELS,"model",model)}
    ${stage("2. trinn",SECONDS,"second",second)}
    ${[MODELS[model],SECONDS[second]].map(own=>`<p>${esc(own.name)}: ${esc(own.manual)}. ${esc(own.checked)}</p>`).join("")}
    <p>Bruk manualen for din modell og årgang.</p>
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
const listsHTML=({title,intro,lists,note})=>`<section class="dy-oppsett-end dy-service-parts"><h3>${esc(title)}</h3><p>${esc(intro)}</p>
    <div>${lists.map(([cat,head,names])=>`<div class="is-${cat}"><h4>${esc(head)}</h4><ul>${names.map(name=>`<li>${esc(name)}</li>`).join("")}</ul></div>`).join("")}</div>
    ${note?`<p>${esc(note)}</p>`:""}</section>`;
const DIVER="For deg som dykker: det som byttes er pakninger, filter og myke deler som eldes og får spor, også når regulatoren har ligget ubrukt. Metalldelene følger regulatoren videre. Er hus, plugg eller annet metall skadet, kommer det i tillegg til servicesettet.";
/** The overview of one first stage: the Apeks ones here, another from its pack. */
export function partsHTML(model){
  const pack=MODELS[model].pack,names=pack?.parts||NAMES[model]||dstNames();
  const source=pack?.parts?.source||(NAMES[model]?`Sprengskissen i AP5317 utg. 1 merker delene som alltid byttes med stjerne (s. ${model==="tek3"?20:17}). Servicesettet for 1. trinn er AP0241.`:"Slik delene er delt på Vedlikehold-siden. Kontroller mot sprengskissen og servicesettet for din modell.");
  return listsHTML({title:`Deler i ${MODELS[model].name}: byttes og beholdes`,intro:source,
    lists:[["byttes","Byttes hver service",names.byttes],["beholdes","Beholdes når kontrollen er god",names.beholdes]],note:pack?.parts?pack.parts.note:DIVER});
}

/* ---------- the guides of one choice ---------- */
const PARTS_STEP={id:"Deler",name:"Byttes og beholdes",short:"Deler"};
const PARTS_TEXT=model=>({navn:"Byttes og beholdes",gjor:"Legg delene i den rekkefølgen de kommer ut. De røde byttes hver service og kastes når jobben er godkjent. Resten vaskes, kontrolleres og brukes igjen.",
  se:"Nye deler fra settet ligger klare, en for hver som kastes.",feil:"Blande brukte og nye O-ringer.",kilde:model==="dst"?"Listen under denne fanen.":`[DSTEK] s. ${model==="tek3"?20:17}.`});
const run=(prefix,from,to)=>Array.from({length:to-from+1},(_,i)=>`${prefix}${from+i}`);

/** TEK3 and DS4 as packs: one text file and one set of scenes for both. */
function tekPack(id,name){
  const tek=id==="tek3",edition="AP5317 utg. 1";
  return {id,brand:"Apeks",name,manual:`Apeks ${edition} (DS, US, TEK3 og Extrair)`,edition,code:"DSTEK",checked:"Kontrollert mot manualen.",
    model:`dykking-service-${id}`,text:()=>tekText(id),
    scenes:()=>{const made=tekScenes(id);return {...made,Deler:{...made.Deler,text:PARTS_TEXT(id)}}},
    steps:{start:[...run("A",1,tek?8:7),...run("B",1,4)],demonter1:run("C",1,7),vask:run("E",1,17),montere:run("C",8,13),slutt:run("F",1,6)},
    sections:{A1:"Klargjør",B1:"Mål før du åpner",E1:"Vanlig servicevask",E5:"Oksygenvask",E15:`Grenser for oksygen, ${name} og XTX50`,C8:`1. trinn (${name})`,F1:"Sluttprøve"},
    tabs:{demonter1:{title:`Demontere 1. trinn (${name})`,
      intro:`Tall i parentes er delnummer i ${edition} (sprengskissen på s. ${tek?20:17}).${tek?" Venstre og høyre hus er speilvendt, ellers er de like. Huset har ingen dreibar krone.":" Tegningen viser vanlig DS4 med DIN-kobling."}`,
      after:"Vask delene før du setter noe sammen igjen. Se fanen «Vask og O2-rens»."}},
    faults:()=>[...tekFaults(),...FAULTS.filter(row=>!/DST|TX40/.test(row[3]))],stop:tekStop,unknown:()=>tekUnknown(id)};
}
addFirst(tekPack("tek3","TEK3"));
addFirst(tekPack("ds4","DS4"));
addSecond(G260);

/* The drawings carry the edition of the DST manual. */
const artOf=guides=>Object.fromEntries(guides.flatMap(guide=>guide.steps).filter(step=>step.art).map(step=>[step.id,step.art]));
const made=(id,section,text,drawn,scene)=>{
  const base={id,name:text.navn,short:id==="Deler"||id==="Virker"?text.navn:`${id} ${text.navn}`,section,text};
  return drawn?{...base,art:drawn}:{...base,...scene};
};

function firstStage(guides,model){
  const own=MODELS[model],pack=own.pack;
  const partsStep=scene=>({...PARTS_STEP,text:PARTS_TEXT(model),...scene});
  if(!pack)return guides.map(guide=>guide.id==="demonter1"?{...guide,steps:[partsStep(SCENES.Deler),...guide.steps],partsHTML:partsHTML(model)}:guide);

  const texts=pack.text(),scenes=pack.scenes(),drawn=artOf(guides);
  const stepOf=id=>{
    const scene=scenes[id]||(id==="E14"?{...scenes.E13,tag:[]}:SCENES[id]);
    return made(id,pack.sections?.[id],texts[id]||TEXT[id],drawn[id]?.replaceAll(MODELS.dst.edition,own.edition),scene);
  };
  const codes=["XTX",own.code,"DAN","BRUK"];
  const rows={faultRows:pack.faults(),stopRows:pack.stop(),unknown:pack.unknown()};
  const ids={start:pack.steps.start,demonter1:pack.steps.demonter1,vask:pack.steps.vask,
    sammen:[...pack.steps.montere,...run("D",9,17),...pack.steps.slutt]};
  return guides.map(guide=>{
    const shared={...guide,...rows,codes,kits:pack.kits?.[guide.id]};
    if(guide.id==="demonter2")return {...guide,...rows,codes};
    const whole={...shared,model:pack.model,poster:pack.model};
    if(!ids[guide.id])return whole;
    const steps=ids[guide.id].map(id=>{
      const step=stepOf(id);
      return id==="D9"?{...step,section:"2. trinn (XTX50)"}:step;
    });
    if(guide.id!=="demonter1")return {...whole,steps};
    const {title,intro,after}=pack.tabs.demonter1;
    return {...whole,title,intro,after,steps:[made("Deler",undefined,scenes.Deler.text||PARTS_TEXT(model),null,scenes.Deler),...steps],partsHTML:partsHTML(model)};
  });
}

/* A step about the first stage or the washing may lean on the XTX manual; with another second stage that goes. */
const noXTX=value=>String(value).replace("[XTX] og ","").replace(", [XTX]","").replace(" [XTX].","")
  .split("; ").filter(part=>!part.startsWith("[XTX]")).join("; ").replace(/([^.])$/,"$1.");
const XTX_TOOL=/XTX|Seteverktøy|2\. trinn|Avbiter/;

function secondStage(guides,second,textOf){
  const own=SECONDS[second],pack=own.pack;
  if(!pack)return guides;
  const texts=pack.text(),scenes=pack.scenes(),sections=pack.sections||{};
  const replaced=step=>{
    const section=sections[step.id]||step.section?.replace("XTX50",own.name);
    if(texts[step.id]){
      const {id}=step,name=texts[id].navn;
      return {...step,...scenes[id],id,name,short:`${id} ${name}`,section,text:texts[id]};
    }
    const text={...(step.text||textOf(step.id))};
    text.kilde=noXTX(text.kilde);
    if(step.id==="A2")text.gjor+=` ${pack.kit}`;
    if(step.id==="A2")text.se=String(text.se).replace(/, \[XTX\] AP0219/,"");
    if(step.id==="A4")text.se=[...text.se.filter(line=>!XTX_TOOL.test(line)),...pack.tools];
    const out={...step,section,text};
    if(out.layout){
      const names=item=>item.parts.some(part=>/^(XTX-verktøy|Seteverktøy|Avbiter)$/.test(part));
      out.layout=[...out.layout.filter(item=>!names(item)),...pack.layout];
      out.model=`${out.model||pack.model}+${pack.toolModel||pack.model}`;
    }
    return out;
  };
  const stepOf=id=>made(id,sections[id],texts[id],null,scenes[id]);
  const stop=rows=>rows.map(noXTX);
  return guides.map(guide=>{
    const rows={codes:[own.code,...(guide.codes||["DST","DAN","BRUK"]).filter(code=>code!=="XTX")],
      faultRows:[...(guide.faultRows||FAULTS).filter(row=>!row[3].includes("XTX")),...pack.faults()],
      stopRows:[...stop(guide.stopRows||STOP),...pack.stop()],
      unknown:[...(guide.unknown||UNKNOWN).filter(line=>!/XTX|AP6209/.test(line)),...pack.unknown()]};
    const out={...guide,...rows};
    if(guide.id==="demonter2")return {...out,title:pack.title,intro:pack.intro,after:pack.after,model:pack.model,poster:pack.model,
      steps:pack.steps.demonter2.map(stepOf),partsHTML:listsHTML(pack.parts)};
    if(guide.id==="sammen"){
      const first=guide.steps.filter(step=>step.id.startsWith("C")),last=guide.steps.filter(step=>step.id.startsWith("F"));
      return {...out,intro:pack.together,steps:[...first.map(replaced),...pack.steps.montere.map(stepOf),...last.map(replaced)]};
    }
    return {...out,steps:guide.steps.map(replaced)};
  });
}

export const forModel=(guides,model,second="xtx50",textOf=id=>TEXT[id])=>secondStage(firstStage(guides,model),second,textOf);
export {REPLACED,STOP,UNKNOWN};
