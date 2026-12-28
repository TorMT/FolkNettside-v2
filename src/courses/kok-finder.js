// "Finn kok i emnet" on the Studier page: own courses first, then folk pages that mention the course.
import {folkUsername,mergeKokSources,safeCatalogUrl,studyLabel,validateDiverseCatalog} from "../diverse/study-catalog-core.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";

const SOURCES=["kok-sites","kok-perrur","kok-ntnu"];
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const fold=value=>String(value??"").toLocaleLowerCase("nb-NO").replace(/[-_]+/g," ");

export function findKok({query,semesters=[],sites=[],limit=8}){
  const words=fold(query).split(/\s+/).filter(Boolean);
  if(!words.length||words.join("").length<2)return [];
  const match=text=>{const value=fold(text);return words.every(word=>value.includes(word))};
  const own=semesters.flatMap(semester=>(semester.courses||[]).filter(course=>match([course.code,course.title,course.description,...(course.tags||[])].join(" ")))
    .map(course=>({title:course.title,text:`Mine filer, ${semester.label}`,route:`/courses/${semester.id}/${encodeURIComponent(course.code)}`})));
  const pages=sites.filter(site=>site.status!=="closed"&&match([site.name,site.description,site.specialization,site.study,studyLabel(site.study)].join(" ")))
    .sort((a,b)=>(b.rating??-1)-(a.rating??-1))
    .map(site=>({title:site.name||folkUsername(site.url),text:site.description||[studyLabel(site.study),site.specialization,site.cohort&&"Klasse "+site.cohort].filter(value=>value&&!["Ingen","Irrelevant"].includes(value)).join(", "),href:safeCatalogUrl(site.url)}))
    .filter(site=>site.href);
  return [...own,...pages].slice(0,limit);
}
export function kokFinderHTML(){
  return `<form class="kok-finder" data-kok-finder role="search"><label for="kok-query">Finn kok i emnet</label>
    <input id="kok-query" type="search" autocomplete="off" enterkeyhint="search" placeholder="Emnekode eller navn, for eksempel TMA4121">
    <div data-kok-results aria-live="polite"></div></form>`;
}
export function resultsHTML(items){
  return items.length?`<ul>${items.map(item=>`<li><a href="${esc(item.route?"#"+item.route:item.href)}"${item.route?"":' target="_blank" rel="noopener noreferrer"'}><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span></a></li>`).join("")}</ul>`:"";
}
let loaded=null;
async function loadSites(){
  const [base,perrur,register]=await Promise.all(SOURCES.map(name=>fetch(`./data/diverse/${name}.json`).then(response=>response.ok?response.json():null).catch(()=>null)));
  return mergeKokSources(base?validateDiverseCatalog(base,"kok"):{items:[]},perrur,register).items;
}
export function mountKokFinder(root,{semesters=[]}={}){
  const form=root.querySelector("[data-kok-finder]");
  if(!form)return;
  const input=form.querySelector("input"),box=form.querySelector("[data-kok-results]");
  let sites=[];
  const render=()=>{
    const query=input.value.trim(),items=findKok({query,semesters,sites});
    box.innerHTML=resultsHTML(items)||(query.length>1?'<p>Ingen treff. <a href="#/diverse/andrekok">Se alle koksidene</a>, for de fleste oppgir ikke emner.</p>':"");
  };
  const load=()=>{(loaded??=loadSites().catch(()=>{loaded=null;return []})).then(items=>{sites=items;if(form.isConnected)render()})};
  input.addEventListener("focus",load,{once:true});
  input.addEventListener("input",()=>{load();render()});
  form.addEventListener("submit",event=>{event.preventDefault();load();render()});
}
