// What the reader has done in the diving section, from this browser only. Every read and write
// survives blocked or broken storage; then nothing is remembered and nothing fails.
import {DIVE_SECTIONS} from "./dykking-sections.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {SESSIONS} from "./ovelser-data.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {GEAR_SCENES} from "./gear-scenes.js?v=ec32913da418ec9165942448f548648e677b90a4";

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
    last:partOf(last.part)?{part:last.part,del:/^[a-z-]+$/.test(last.del)?last.del:"",label:typeof last.label==="string"?last.label.slice(0,60):""}:null};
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

/** A quiet line per part, by section id: {text,done}. done fills the dot in the line of depths. */
export function progressOf(storage=storageOrNull()){
  const portal=readPortal(storage),practised=read(storage,DONE_KEY),exam=read(storage,EXAM_KEY);
  const sessions=SESSIONS.filter(item=>typeof practised[item.id]==="string").length;
  const right=["p2","gass"].reduce((sum,set)=>sum+Object.values(object(exam[set]?.right)).filter(value=>value===1).length,0);
  const tried=right>0||["p2","gass"].some(set=>Object.keys(object(exam[set]?.right)).length||Number(exam[set]?.sums?.[1])>0);
  const seen=name=>portal.seen.includes(name);
  const line=(text,done)=>({text:done?text:"",done:Boolean(done)});
  return {
    utstyr:line(`${portal.gear.length} av ${GEAR_SCENES.length} deler åpnet`,portal.gear.length),
    teknikk:line("Du har vært her",seen("teknikk")),
    ovelser:line(`${sessions} av ${SESSIONS.length} økter øvd på`,sessions),
    planlegging:line("Du har laget en plan",portal.plan),
    eksamen:line(right===1?"1 spørsmål riktig":`${right} spørsmål riktige`,tried),
    gass:line("Du har vært her",seen("gass"))
  };
}
/** Where to go on: {href,text} or null for a first visit. */
export function resume(storage=storageOrNull()){
  const {last}=readPortal(storage);
  if(!last)return null;
  const title=partOf(last.part).title;
  return {href:`#/dykking/${last.part}${last.del?`?del=${last.del}`:""}`,text:last.label?`${title}: ${last.label}`:title};
}
