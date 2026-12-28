import {escapeHTML as esc} from "../viewers/utils.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {checkCourseAdmin,saveCourseLabel,deleteCourseLabel} from "../platform/folk-course-admin.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {getFolkAccountSnapshot,initializeFolkAccount} from "../platform/folkside-auth.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {accountMessage} from "../settings/messages.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {stateMessage} from "../shell/page-parts.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

const ERRORS=[
  [/^FolkNet metadata HTTP (\d+)/,"Tjeneren svarte med en feil (HTTP $1)."],
  [/^Admin access denied/,"Kontoen har ikke administratorrettigheter."],
  [/^Account changed/,"Kontoen ble byttet underveis. Ingenting mer ble gjort."],
  [/^Change not confirmed/,"Tjeneren bekreftet ikke endringen. Last siden på nytt og sjekk."],
  [/^No matching course-label override/,"Det er ikke lagret noe eget navn her, så det er ingenting å tilbakestille."],
  [/^Invalid course label/,"Teksten kan ikke lagres. Sjekk at den ikke er tom eller for lang."],
  [/aborted|timed out|timeout/i,"Tjeneren svarte ikke i tide. Prøv igjen."]
];
export function courseAdminMessage(error){
  const text=String(error?.message||error);
  const found=ERRORS.find(([pattern])=>pattern.test(text));
  return found?found[1].replace("$1",text.match(found[0])[1]??""):accountMessage(text);
}

export function courseAdminTargets(course){
  if(!course||!Number.isInteger(Number(course.semester))||!course.code)return [];
  const prefix=course.semester+"/"+course.code;
  const result=[
    {kind:"course-title",key:prefix,title:"Fagnavn",value:course.title||""},
    {kind:"course-description",key:prefix,title:"Fagbeskrivelse",value:course.description||""}
  ];
  const sections=new Set();
  for(const item of course.resources||[]){
    const original=item.originalSection||item.section;
    if(original&&!sections.has(original)){
      sections.add(original);
      result.push({kind:"section",key:prefix+"/"+original,
        title:"Seksjon: "+original,value:item.section||original});
    }
  }
  for(const item of course.resources||[]){
    if(!item.relativePath)continue;
    result.push({kind:"file",key:prefix+"/"+item.relativePath,
      title:"Fil: "+item.name,value:item.label||item.name});
  }
  return result;
}

export async function mountCourseAdmin(host,{semesters=[]}={}){
  if(!host)return;
  // On a reload the saved session is restored after the page is first drawn.
  if(["loading","connecting"].includes(getFolkAccountSnapshot().status)){
    host.innerHTML=stateMessage({kind:"loading",text:"Kontrollerer innlogging …"});
    await initializeFolkAccount();
    if(!host.isConnected)return;
  }
  const account=getFolkAccountSnapshot();
  if(account.status!=="signed-in"){
    host.innerHTML='<div class="state"><strong>Du er ikke logget inn</strong><p>Logg inn med FolkNet-kontoen under <a href="#/settings/connections">Innstillinger → Konto og tilkoblinger</a> for å redigere kurs.</p></div>';
    return;
  }
  host.innerHTML=stateMessage({kind:"loading",text:"Kontrollerer administratorrettigheter …"});
  let admin;
  try{admin=await checkCourseAdmin()}catch(error){
    if(host.isConnected){
      host.innerHTML=stateMessage({kind:"error",title:"Kan ikke kontrollere adminrettigheter",text:courseAdminMessage(error),action:{label:"Prøv igjen",attributes:"data-admin-retry"}});
      host.querySelector("[data-admin-retry]")?.addEventListener("click",()=>void mountCourseAdmin(host,{semesters}));
    }
    return;
  }
  if(!host.isConnected)return;
  if(!admin){
    host.innerHTML=stateMessage({title:"Ingen tilgang",text:"Denne kontoen har ikke administratorrettigheter. Bare kontoer som har fått tilgang, kan endre fagene."});
    return;
  }
  const courses=semesters.flatMap(semester=>(semester.courses||[])
    .map(course=>({...course,semester:Number(semester.id)})));
  if(!courses.length){host.innerHTML=stateMessage({text:"Ingen fag er tilgjengelige."});return}
  host.innerHTML='<div class="course-admin">'+
    '<p>Filene og mappene hos NTNU endres ikke.</p>'+
    '<label for="admin-course-select">Fag</label>'+
    '<select id="admin-course-select">'+courses.map((course,index)=>
      '<option value="'+index+'">'+esc(course.semester+" · "+course.title)+'</option>').join("")+'</select>'+
    '<label for="admin-target-select">Hva skal endres?</label>'+
    '<select id="admin-target-select"></select>'+
    '<label for="admin-label-value">Nytt visningsnavn / beskrivelse</label>'+
    '<textarea rows="3" id="admin-label-value" maxlength="300" spellcheck="true"></textarea>'+
    '<div class="course-admin-actions">'+
      '<button class="btn primary" id="admin-save-label" type="button">Lagre</button>'+
      '<button class="btn" id="admin-delete-label" type="button">Tilbakestill til standardnavn</button>'+
    '</div><p id="admin-status" role="status"></p></div>';
  const courseSelect=host.querySelector("#admin-course-select");
  const targetSelect=host.querySelector("#admin-target-select");
  const input=host.querySelector("#admin-label-value");
  const status=host.querySelector("#admin-status");
  const save=host.querySelector("#admin-save-label");
  const reset=host.querySelector("#admin-delete-label");
  let targets=[];
  const selected=()=>targets[Number(targetSelect.value)]||null;
  const showValue=()=>{
    const item=selected();
    input.value=item?.value||"";
    input.maxLength=item?.kind==="course-description"?300:item?.kind==="course-title"?130:160;
    status.textContent="";
  };
  const showCourse=()=>{
    targets=courseAdminTargets(courses[Number(courseSelect.value)]).filter(item=>item.key);
    targetSelect.innerHTML=targets.map((item,index)=>
      '<option value="'+index+'">'+esc(item.title)+'</option>').join("");
    showValue();
  };
  const busy=on=>{save.disabled=on;reset.disabled=on;courseSelect.disabled=on;targetSelect.disabled=on;};
  const perform=async(remove=false)=>{
    const item=selected();
    if(!item)return;
    const value=input.value.trim();
    if(!remove&&(!value||value.length>input.maxLength)){status.textContent="Feltet er tomt eller teksten er for lang.";return}
    if(remove&&!window.confirm("Gå tilbake til standardnavnet?"))return;
    busy(true);
    status.textContent=remove?"Tilbakestiller …":"Lagrer …";
    try{
      if(remove)await deleteCourseLabel(item);
      else await saveCourseLabel({kind:item.kind,key:item.key,label:value});
      if(!host.isConnected)return;
      status.textContent="Endringen er lagret. Oppdaterer kursoversikten …";
      window.location.reload();
    }catch(error){
      if(host.isConnected)status.textContent=courseAdminMessage(error);
      busy(false);
    }
  };
  courseSelect.addEventListener("change",showCourse);
  targetSelect.addEventListener("change",showValue);
  save.addEventListener("click",()=>perform());
  reset.addEventListener("click",()=>perform(true));
  showCourse();
}
