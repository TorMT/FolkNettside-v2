import {escapeHTML} from "../viewers/utils.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {stateMessage} from "../shell/page-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

/**
 * A partial NTNU index read is not the same as an empty public semester.
 * Keep successful course data, name failed semester numbers (never URLs or
 * course filenames), and let users navigate to successful semesters.
 *
 * No stale file references are cached or resurrected here: NTNU may have
 * revoked public access since a previous visit.
 */
export function failedNTNUSemesters(source){
  if(source?.mode!=="ntnu"||source.status!=="partial"||
     !Array.isArray(source.failedSemesters))return [];
  return [...new Set(source.failedSemesters.filter(
    id=>Number.isInteger(id)&&id>=1&&id<=20))].sort((a,b)=>a-b);
}

/** Explicit semester links always win; the initial overview prefers a loaded semester. */
export function initialCourseSemester(semesters,source,{requested,preferred}={}){
  const list=Array.isArray(semesters)?semesters:[];
  const byId=id=>list.find(s=>Number(s.id)===id);
  const number=id=>Number.isInteger(Number(id))&&Number(id)>0?Number(id):null;
  const requestedId=number(requested);
  if(requested!=null&&requested!==""&&byId(requestedId))return requestedId;
  const preferredId=number(preferred);
  const unavailable=new Set(failedNTNUSemesters(source));
  const available=list.filter(s=>!unavailable.has(Number(s.id))&&
    Array.isArray(s.courses)&&s.courses.length>0);
  if(preferredId&&available.some(s=>Number(s.id)===preferredId))return preferredId;
  if(available.length)return Number(available[0].id);
  if(preferredId&&byId(preferredId))return preferredId;
  return Number(list[0]?.id)||1;
}

/** Shared production/browser markup for accessible, native semester links. */
export function semesterTabsHTML(semesters,activeId,source){
  const failed=new Set(failedNTNUSemesters(source));
  return (Array.isArray(semesters)?semesters:[]).map(s=>{
    const id=Number(s.id);
    if(!Number.isInteger(id)||id<1||id>20)return "";
    const selected=id===Number(activeId);
    const unavailable=failed.has(id);
    const label=escapeHTML(String(s.label||"Semester "+id));
    const status=unavailable?", kunne ikke oppdateres":"";
    const description=escapeHTML(String(s.label||"Semester "+id)+status);
    return `<a class="${selected?"active":""}${unavailable?" semester-tab-unavailable":""}" href="#/courses/${id}" data-semester="${id}" ${selected?'aria-current="page"':""} aria-label="${description}" title="${description}">
      <span class="semester-label-long">${label}</span>
      <span class="semester-label-short">S${id}</span>
      ${unavailable?'<span class="semester-tab-issue" aria-hidden="true">!</span>':""}
    </a>`;
  }).join("");
}

export function courseCatalogWarningHTML(source){
  // The public copy falls back to sample data; without a note it looks real.
  if(source?.mode==="preview"&&source.catalogSource==="example"){
    return `<div class="course-source-warning" role="status" aria-live="polite">
      <strong>NTNUs kursoversikt kunne ikke lastes.</strong>
      <p>Fagene under er bare eksempler. Prøv å åpne siden på nytt senere.</p>
    </div>`;
  }
  if(source?.mode!=="ntnu")return "";
  if(source.status==="partial"){
    const failed=failedNTNUSemesters(source);
    const names=failed.map(id=>"S"+id).join(", ");
    return `<div class="course-source-warning" role="status" aria-live="polite">
      <strong>En del av NTNUs kursoversikt kunne ikke oppdateres.</strong>
      <p>${failed.length?`Utilgjengelige semestre: ${names}. `:""}
      Fag fra semestre som kunne leses, vises fortsatt. Ingen originale kursfiler er endret.</p>
    </div>`;
  }
  if(source.status==="unavailable"){
    return `<div class="course-source-warning" role="status" aria-live="polite">
      <strong>NTNUs kursoversikt kunne ikke lastes.</strong>
      <p>Prøv å åpne siden på nytt senere. Ingen originale kursfiler er endret.</p>
    </div>`;
  }
  return "";
}

export function emptySemesterHTML(semester,source){
  const id=Number(semester?.id);
  const retry={label:"Prøv igjen",attributes:"data-catalog-retry"};
  if(failedNTNUSemesters(source).includes(id)){
    return `<div class="course-semester-unavailable">${stateMessage({kind:"error",title:`Semester ${id} kunne ikke oppdateres`,
      text:"NTNUs offentlige indeks for dette semesteret svarte ikke. Det betyr ikke at fagene eller filene er slettet. Velg et annet semester over, eller prøv igjen senere.",action:retry})}</div>`;
  }
  if(source?.mode==="ntnu"&&source.status==="unavailable"){
    return stateMessage({kind:"error",title:"Kursdata er midlertidig utilgjengelige.",text:"Dette betyr ikke at originalfilene er slettet.",action:retry});
  }
  if(source?.mode==="github-ntnu"||source?.mode==="ntnu"){
    return stateMessage({title:"Ingen offentlige fag registrert i dette semesteret ennå.",text:"Når det opprettes og godkjennes offentlige fag på NTNU, kan de vises her uten å kopiere kursfilene til GitHub."});
  }
  return stateMessage({title:"Ingen eksempeldata i dette semesteret ennå.",text:"Forhåndsvisningen inneholder bare et begrenset utvalg av testressurser."});
}
