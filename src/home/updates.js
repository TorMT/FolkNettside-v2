// "Sist oppdatert" on the front page: the newest log entry of each project, plus data/updates.json for
// the parts of the site that keep no log of their own.
const MONTHS=["jan.","feb.","mars","april","mai","juni","juli","aug.","sep.","okt.","nov.","des."];
const ISO=/^(\d{4})-(\d\d)-(\d\d)$/,NORWEGIAN=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;

/** A date from a project log (24.12.2026) or updates.json (2026-12-24) as 2026-12-24, or "". */
export function isoDate(value){
  const text=String(value??"").trim(),match=NORWEGIAN.exec(text);
  if(ISO.test(text))return text;
  return match?`${match[3]}-${match[2].padStart(2,"0")}-${match[1].padStart(2,"0")}`:"";
}
export function shortDate(iso,today=""){
  if(iso===today)return "I dag";
  const [,year,month,day]=ISO.exec(iso)||[];
  return year?`${Number(day)}. ${MONTHS[Number(month)-1]||""}${today&&!today.startsWith(year)?" "+year:""}`:"";
}

/** Newest first, one line per page. `allows` leaves out routes the current view does not have. */
export function latestUpdates({projects=[],updates=[],limit=4,allows=()=>true}={}){
  const all=[
    ...(Array.isArray(updates)?updates:[]).map(item=>({date:isoDate(item?.date),title:item?.title,text:item?.text,route:String(item?.route||"")})),
    ...projects.map(project=>{
      const entry=(project.log||[]).find(item=>item?.title&&isoDate(item.date));
      return entry&&{date:isoDate(entry.date),title:project.shortTitle||project.title,text:entry.title,route:"/projects/"+encodeURIComponent(project.slug)};
    }).filter(Boolean)
  ].filter(item=>item.date&&item.title&&/^\/[a-z0-9/%-]*$/i.test(item.route)&&allows(item.route));
  const seen=new Set();
  return all.sort((a,b)=>b.date.localeCompare(a.date)).filter(item=>!seen.has(item.route)&&seen.add(item.route)).slice(0,limit);
}
export async function loadUpdates(fetcher=fetch){
  try{const response=await fetcher("./data/updates.json",{cache:"no-cache"});return response.ok?await response.json():[]}
  catch{return []}
}
