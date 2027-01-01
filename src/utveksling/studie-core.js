// What a student must cover in the year abroad, and how well a place fits. Pure functions.
// The requirements are data/utveksling-studier.json. `complete` is set only where the whole year has a source.
import {describePlan,findPlaces,realCode,subjectName} from "./utveksling-core.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

export const TERMS={begge:"Hele året",høst:"Høsten",vår:"Våren"};
const SURE=new Set(["godkjent","oversikt"]);
const WEAKEST=["godkjent","oversikt","uavklart","forslag"];
export const isSure=status=>SURE.has(status);

const KEY="folk.utveksling.studie";
export const emptyChoice=()=>({profile:"",term:"begge",add:[],done:[]});
export function readChoice(storage){
  try{
    const saved=JSON.parse(storage?.getItem(KEY)||"{}"),words=value=>Array.isArray(value)?value.filter(item=>typeof item==="string").slice(0,40):[];
    return {profile:typeof saved?.profile==="string"?saved.profile:"",term:Object.hasOwn(TERMS,saved?.term)?saved.term:"begge",add:words(saved?.add).filter(realCode),done:words(saved?.done)};
  }catch{return emptyChoice()}
}
export function writeChoice(storage,choice){try{storage?.setItem(KEY,JSON.stringify(choice))}catch{/* Kept until the page is left. */}}

export function findProfile(studies,id){
  for(const study of studies.studies)for(const profile of study.profiles)if(profile.id===id)return {...profile,study};
  return null;
}
/** "tmr 4190" and "TMR4190" are the same course; anything else is not a course code. */
export const cleanCode=value=>realCode(String(value??"").toUpperCase().replace(/\s/g,""));

/** Everything to cover: the profile's own places in the plan and the courses the student has added. */
export function requirements(data,studies,choice){
  const profile=findProfile(studies,choice.profile);if(!profile)return [];
  const own=profile.slots.map(slot=>({...slot,name:slot.label||subjectName(data,slot.any[0])}));
  const added=choice.add.filter(code=>!own.some(slot=>slot.any.length===1&&slot.any[0]===code))
    .map(code=>({id:"+"+code,any:[code],added:true,name:subjectName(data,code)||code}));
  return [...own,...added].map(slot=>({...slot,done:choice.done.includes(slot.id)}))
    .filter(slot=>!slot.term||choice.term==="begge"||slot.term===choice.term);
}

/** Courses that must be taken together count as one, and no surer than the least sure of them. */
function items(place,courses){
  const groups=new Map();
  for(const course of courses){const id=course.group?place.id+"/"+course.group:course;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(course)}
  return [...groups.values()].filter(list=>!list[0].group||place.all.filter(other=>other.group===list[0].group).length===list.length)
    .map(list=>({to:list[0].to,courses:list,place,status:WEAKEST[Math.max(...list.map(course=>WEAKEST.indexOf(course.status)))]}));
}

/** Give each requirement one of the items. Narrow requirements choose first, and the surest item is used. */
function assign(slots,list,{loose=false}={}){
  const left=[...list].sort((a,b)=>WEAKEST.indexOf(a.status)-WEAKEST.indexOf(b.status)),found=new Map(),used=new Set();
  // Two elective places must be two different NTNU courses.
  const take=(slot,test)=>{const index=left.findIndex(item=>!used.has(item.to)&&test(item));if(index<0)return;const [item]=left.splice(index,1);found.set(slot.id,item);if(realCode(item.to))used.add(item.to)};
  const open=slots.filter(slot=>!slot.done);
  for(const slot of [...open].sort((a,b)=>Number(!!a.free)-Number(!!b.free)||a.any.length-b.any.length))take(slot,item=>slot.any.includes(item.to));
  // In one's own plan any engineering course left over can fill an elective place.
  if(loose)for(const slot of open)if(!found.has(slot.id)&&slot.any.some(code=>code==="VALG"||code==="ING"))take(slot,item=>/^T(?!IØ)/.test(item.to)||item.to==="ING"||item.to==="VALG");
  return open.map(slot=>({slot,item:found.get(slot.id)||null}));
}

/** How a place meets the requirements. The free places in the plan are easy to fill and give few points. */
export function fitPlace(place,slots,term="begge"){
  const courses=place.all.filter(course=>term==="begge"||!course.term||course.term===term);
  const cover=assign(slots,items(place,courses)),hard=cover.filter(({slot})=>!slot.free);
  const met=hard.filter(({item})=>item),sure=met.filter(({item})=>isSure(item.status));
  const score=sure.length*3+(met.length-sure.length)+cover.filter(({slot,item})=>slot.free&&item).length*.25;
  return {cover,hard:hard.length,met:met.length,sure:sure.length,score};
}

/** All places with their fit, the best first. At most three are `best`, and each has something that is sure. */
export function rankPlaces(data,slots,{term="begge",...filters}={}){
  const list=findPlaces(data,filters).map(place=>({place,fit:fitPlace(place,slots,term)}))
    .sort((a,b)=>b.fit.score-a.fit.score);
  const top=list.filter(({fit})=>fit.sure).slice(0,3),least=top[0]?.fit.sure||0;
  return list.map(entry=>({...entry,best:top.includes(entry)&&entry.fit.sure>=Math.max(1,least-1)}));
}

/** The requirements against the student's own plan. */
export function checkPlan(data,plan,slots){
  const places=new Map();
  for(const {place,course} of describePlan(data,plan).rows){if(!places.has(place))places.set(place,[]);places.get(place).push(course)}
  const list=[...places].flatMap(([place,courses])=>items({...place,all:place.courses},courses));
  return [...assign(slots,list,{loose:true}),...slots.filter(slot=>slot.done).map(slot=>({slot,item:null}))];
}
