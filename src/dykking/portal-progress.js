// What the reader has done in the diving section, from this browser only. Every read and write
// survives blocked or broken storage; then nothing is remembered and nothing fails.
import {DIVE_SECTIONS} from "./dykking-sections.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {LEVELS} from "./ovelser-data.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {GEAR_SCENES} from "./gear-scenes.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

export const PORTAL_KEY="folknet:dykking:portal:v1";
const DONE_KEY="folknettside.dykking-ovelser",EXAM_KEY="folknet:dykking:eksamen:v1";
const storageOrNull=()=>{try{return globalThis.localStorage??null}catch{return null}};
const object=value=>value&&typeof value==="object"&&!Array.isArray(value)?value:{};
const read=(storage,key)=>{try{return object(JSON.parse(storage?.getItem(key)||"null"))}catch{return {}}};
const strings=value=>Array.isArray(value)?value.filter(item=>typeof item==="string"):[];
const partOf=name=>typeof name==="string"&&name?DIVE_SECTIONS.find(item=>item.part===name):undefined;

export function readPortal(storage=storageOrNull()){
  const data=read(storage,PORTAL_KEY),last=object(data.last);
  return {gear:strings(data.gear).filter(id=>GEAR_SCENES.some(scene=>scene.id===id)),
    seen:strings(data.seen).filter(partOf),plan:data.plan===true,
    level:LEVELS.some(item=>item.id===data.level)?data.level:"",
    last:partOf(last.part)?{part:last.part,del:/^[a-z][a-z0-9-]*$/.test(last.del)?last.del:"",label:typeof last.label==="string"?last.label.slice(0,60):""}:null};
}
function change(storage,edit){
  const data=readPortal(storage);
  edit(data);
  try{storage?.setItem(PORTAL_KEY,JSON.stringify(data))}catch{}
}
const add=(list,item)=>{if(!list.includes(item))list.push(item)};
/** The page, and if known the piece of it, that the reader is on. */
export const noteVisit=(part,del="",label="",storage=storageOrNull())=>change(storage,data=>{
  if(!partOf(part))return;
  // Coming back to a page without naming a piece keeps the piece from last time.
  if(!del&&data.last?.part===part)({del,label}=data.last);
  add(data.seen,part);data.last={part,del,label};
});
/** One of the pieces of equipment in the 3D scene was opened. */
export const noteGear=(id,storage=storageOrNull())=>change(storage,data=>add(data.gear,id));
export const notePlan=(storage=storageOrNull())=>change(storage,data=>{data.plan=true});

/** The level the reader chose at the exercises, "p1" to "p3". */
export const noteLevel=(level,storage=storageOrNull())=>change(storage,data=>{if(LEVELS.some(item=>item.id===level))data.level=level});
/** Where the reader is at the exercises: the level, how many are done there, and the first one not practised (or null).
 *  started is false until a level is chosen or something is practised. */
export function trainingOf(storage=storageOrNull()){
  const chosen=readPortal(storage).level,practised=read(storage,DONE_KEY),has=item=>typeof practised[item.id]==="string";
  const level=LEVELS.find(item=>item.id===chosen)||LEVELS[0];
  return {level,done:level.sessions.filter(has).length,next:level.sessions.find(item=>!has(item))||null,
    after:LEVELS[LEVELS.indexOf(level)+1]||null,started:Boolean(chosen)||LEVELS.some(item=>item.sessions.some(has))};
}

/** A quiet line per part, by section id: {text,done}. done fills the dot in the line of depths. */
export function progressOf(storage=storageOrNull()){
  const portal=readPortal(storage),training=trainingOf(storage),exam=read(storage,EXAM_KEY);
  const right=["p2","gass"].reduce((sum,set)=>sum+Object.values(object(exam[set]?.right)).filter(value=>value===1).length,0);
  const tried=right>0||["p2","gass"].some(set=>Object.keys(object(exam[set]?.right)).length||Number(exam[set]?.sums?.[1])>0);
  const seen=name=>portal.seen.includes(name);
  const line=(text,done)=>({text:done?text:"",done:Boolean(done)});
  return {
    utstyr:line(`${portal.gear.length} av ${GEAR_SCENES.length} deler åpnet`,portal.gear.length),
    oppsett:line("Du har vært her",seen("oppsett")),
    vedlikehold:line("Du har vært her",seen("vedlikehold")),
    drakt:line("Du har vært her",seen("drakt")),
    reservedeler:line("Du har vært her",seen("reservedeler")),
    teknikk:line("Du har vært her",seen("teknikk")),
    ovelser:line(`${training.done} av ${training.level.sessions.length} økter ${training.level.id==="p1"?"":`på ${training.level.name} `}øvd på`,training.done),
    planlegging:line("Du har laget en plan",portal.plan),
    eksamen:line(right===1?"1 spørsmål riktig":`${right} spørsmål riktige`,tried),
    forstehjelp:line("Du har vært her",seen("forstehjelp")),
    gass:line("Du har vært her",seen("gass")),
    rebreather:line("Du har vært her",seen("rebreather"))
  };
}
/** Where to go on: {href,text} or null for a first visit. */
export function resume(storage=storageOrNull()){
  const {last}=readPortal(storage);
  if(!last)return null;
  const title=partOf(last.part).title;
  return {href:`#/dykking/${last.part}${last.del?`?del=${last.del}`:""}`,text:last.label?`${title}: ${last.label}`:title};
}
