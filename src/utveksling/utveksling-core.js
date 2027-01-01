// What has been approved where, and the visitor's own plan. Pure functions; the page is in utveksling-page.js.
// The data is data/utveksling.json. `sp` is NTNU credits, only where the source gives them.

/** From surest to least sure. Only "godkjent" has an answer from NTNU for that exact course. */
export const STATUS={
  godkjent:{label:"Godkjent før",text:"En student har fått emnet godkjent."},
  oversikt:{label:"I instituttets liste",text:"Instituttet fører emnet opp som en erstatning."},
  uavklart:{label:"Uavklart",text:"Står i listen over søknader, men uten svar."},
  forslag:{label:"Forslag",text:"Ligner på papiret. Ingen har vurdert det."}
};
const ORDER=Object.keys(STATUS);
const fold=value=>String(value??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ø/g,"o").replace(/æ/g,"ae");

export const courseKey=(place,course)=>[place.id,course.code||course.name,course.to].join("|");
/** A course code such as TMR4190 is shown; the made-up keys for free slots (K, ING …) are not. */
export const realCode=code=>/^[A-ZÆØÅ]{2,4}\d{4}$/.test(code)?code:"";
export const subjectName=(data,code)=>[realCode(code),data.subjects[code]].filter(Boolean).join(" ");
export const byStatus=(a,b)=>ORDER.indexOf(a.status)-ORDER.indexOf(b.status);
export const countStatus=(place,status)=>place.courses.filter(course=>course.status===status).length;

/** Places with the courses that match. Places with most sure courses come first. */
export function findPlaces(data,{text="",subject="",sure=false}={}){
  const words=fold(text).split(/\s+/).filter(Boolean);
  return data.places.map(place=>{
    const about=fold([place.name,place.short,place.city,place.country].join(" "));
    const courses=place.courses.filter(course=>{
      if(subject&&course.to!==subject)return false;
      if(sure&&course.status!=="godkjent"&&course.status!=="oversikt")return false;
      const own=about+" "+fold([course.name,course.code,course.to,data.subjects[course.to]].join(" "));
      return words.every(word=>own.includes(word));
    }).sort(byStatus);
    return {...place,courses,all:place.courses};
  }).filter(place=>place.courses.length)
    .sort((a,b)=>countStatus(b,"godkjent")-countStatus(a,"godkjent")||countStatus(b,"oversikt")-countStatus(a,"oversikt")||a.short.localeCompare(b.short,"no"));
}

/** Every NTNU course with the places that can replace it, the best covered first and the free slots last. */
export function findSubjects(data,{text="",sure=false}={}){
  const groups=new Map();
  for(const place of findPlaces(data,{sure}))for(const course of place.courses){
    if(!groups.has(course.to))groups.set(course.to,[]);
    groups.get(course.to).push({place,course});
  }
  const words=fold(text).split(/\s+/).filter(Boolean);
  return [...groups].map(([code,options])=>({code,name:data.subjects[code],options:options.sort((a,b)=>byStatus(a.course,b.course)),
      places:new Set(options.map(option=>option.place.id)).size}))
    .filter(group=>words.every(word=>fold(group.code+" "+group.name).includes(word)))
    .sort((a,b)=>Number(!realCode(a.code))-Number(!realCode(b.code))||b.places-a.places||a.code.localeCompare(b.code,"no"));
}

/* ----- the visitor's plan: a list of {key, term} ----- */
const PLAN="folk.utveksling.plan";
export function readPlan(storage){
  try{
    const saved=JSON.parse(storage?.getItem(PLAN)||"[]");
    return Array.isArray(saved)?saved.filter(item=>typeof item?.key==="string").map(item=>({key:item.key,term:item.term==="vår"?"vår":"høst"})):[];
  }catch{return []}
}
export function writePlan(storage,plan){try{storage?.setItem(PLAN,JSON.stringify(plan))}catch{/* Kept until the page is left. */}}

export function togglePlan(plan,key,term="høst"){
  return plan.some(item=>item.key===key)?plan.filter(item=>item.key!==key):[...plan,{key,term:term==="vår"?"vår":"høst"}];
}

/** The plan with names, sums and what does not add up. Courses that have left the data are dropped. */
export function describePlan(data,plan){
  const all=new Map(data.places.flatMap(place=>place.courses.map(course=>[courseKey(place,course),{place,course}])));
  const rows=plan.filter(item=>all.has(item.key)).map(item=>({...item,...all.get(item.key)}));
  const terms=["høst","vår"].map(term=>{
    const list=rows.filter(row=>row.term===term);
    return {term,rows:list,sp:list.reduce((sum,row)=>sum+(row.course.sp||0),0),unknown:list.filter(row=>!row.course.sp).length,
      places:[...new Set(list.map(row=>row.place.short))]};
  });
  const notes=[];
  for(const {term,places} of terms)if(places.length>1)notes.push(`${term==="høst"?"Høsten":"Våren"} har emner fra flere steder: ${places.join(" og ")}.`);
  const told=new Set();
  for(const {place,course,term} of rows){
    if(course.term&&course.term!==term)notes.push(`${course.name} går om ${course.term==="høst"?"høsten":"våren"}.`);
    const id=place.id+"/"+course.group;
    if(course.group&&!told.has(id)){
      const missing=place.courses.filter(other=>other.group===course.group&&!rows.some(row=>row.course===other));
      if(missing.length){told.add(id);notes.push(`${course.name} må tas sammen med ${missing.map(other=>other.name).join(" og ")}.`)}
    }
  }
  const seen=new Map();
  for(const row of rows)if(realCode(row.course.to)){
    const group=row.course.group?row.place.id+"/"+row.course.group:courseKey(row.place,row.course);
    if(seen.has(row.course.to)&&seen.get(row.course.to)!==group)notes.push(`${subjectName(data,row.course.to)} er dekket to ganger.`);
    seen.set(row.course.to,group);
  }
  return {rows,terms,notes:[...new Set(notes)]};
}

/** The plan as plain text, for an e-mail to the one who approves it. */
export function planText(data,plan){
  const {terms}=describePlan(data,plan);
  return terms.filter(({rows})=>rows.length).map(({term,rows})=>[
    term==="høst"?"Høst":"Vår",
    ...rows.map(({place,course})=>`- ${[course.code,course.name].filter(Boolean).join(" ")} (${place.name}${course.sp?`, ${String(course.sp).replace(".",",")} sp`:""}) erstatter ${subjectName(data,course.to)}. ${STATUS[course.status].label}${course.year?` (${course.year})`:""}.`)
  ].join("\n")).join("\n\n");
}
