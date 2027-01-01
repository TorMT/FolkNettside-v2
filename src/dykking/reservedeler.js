// #/dykking/reservedeler: the parts that wear out, one at a time in 3D, with what to check before ordering,
// where they are sold and which guide shows the job. A tick puts a part on the list, kept in this browser.
import {esc} from "./dive-part.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {guidePageHTML,mountGuidePage} from "./oppsett-mal.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {TABS,ALL} from "./reservedeler-data.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {SEEN} from "./deler.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const STORE="folk.dykk.deler.liste";
const LEAD="Finn riktig del, hva du må sjekke før du bestiller, og hvor den selges.";
export const NOTES=["Spør alltid butikken om delen passer din modell og årgang.",`Butikkene er funnet i nettsøk ${SEEN}. Lager og utvalg kan være endret, og vi har ingen avtale med dem.`];
export const read=()=>{try{const list=JSON.parse(localStorage.getItem(STORE)||"[]");return Array.isArray(list)?list.filter(id=>ALL.some(item=>item.id===id)):[]}catch{return []}};
const write=list=>{try{localStorage.setItem(STORE,JSON.stringify(list))}catch{/* the list then lasts as long as the page */}};
let list=null;
const chosen=()=>list||=read();

export const GUIDES=TABS.map(tab=>({id:tab.id,name:tab.name,title:tab.title,intro:tab.intro,warning:tab.warning,model:tab.model,poster:tab.model,items:tab.items,
  steps:tab.items.map((item,i)=>({id:item.id,name:item.name,short:item.name,...(item.scene||tab.items.slice(0,i).reverse().find(other=>other.scene)?.scene||tab.items.find(other=>other.scene)?.scene)}))}));
export const guideOf=id=>GUIDES.find(guide=>guide.id===id)||GUIDES[0];

function itemHTML(item,i){
  return `<article class="dy-oppsett-step dy-del" data-step="${i}" aria-labelledby="dy-del-${item.id}">
    <h3 id="dy-del-${item.id}">${esc(item.name)}</h3>
    ${item.nr?`<p class="dy-del-nr">${esc(item.nr)}</p>`:""}
    ${item.passer?`<p class="dy-oppsett-check"><strong>Før du bestiller</strong> ${esc(item.passer)}</p>`:""}
    ${item.note?`<p class="dy-oppsett-why">${esc(item.note)}</p>`:""}
    ${item.shops.length?`<p class="dy-del-shops">${item.shops.map(([shop,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(shop)}</a>`).join("")}</p>`:""}
    <p class="dy-del-row"><label><input type="checkbox" data-del="${item.id}"${chosen().includes(item.id)?" checked":""}> Sett på handlelisten</label>${item.link?`<a class="dy-link" href="${esc(item.link.href)}">${esc(item.link.text)}</a>`:""}</p>
  </article>`;
}
/** The list as plain text, for the clipboard. */
export const listText=ids=>["Deler til dykkeutstyr",...ids.map(id=>ALL.find(item=>item.id===id)).filter(Boolean).map(item=>`- ${item.name}${item.nr?` (${item.nr})`:""}${item.shops.length?`: ${item.shops.map(([shop,url])=>`${shop} ${url}`).join(" | ")}`:""}`)].join("\n");
export const listHTML=()=>{
  const items=chosen().map(id=>ALL.find(item=>item.id===id)).filter(Boolean);
  return `<h3>Handlelisten din</h3>${items.length?`<ul>${items.map(item=>`<li><span>${esc(item.name)}${item.nr?`<small>${esc(item.nr)}</small>`:""}</span><button type="button" class="dy-button" data-remove="${item.id}" aria-label="Fjern ${esc(item.name)}">Fjern</button></li>`).join("")}</ul>
    <p class="dy-del-buttons"><button type="button" class="dy-button" data-copy>Kopier listen</button><span role="status" data-copied></span></p>`:"<p>Huk av delene du trenger, så samles de her. Listen lagres bare i denne nettleseren.</p>"}`;
};
const render=guide=>({main:`<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p>${guide.warning?`<p class="dy-del-warning">${esc(guide.warning)}</p>`:""}</header>${guide.items.map(itemHTML).join("")}`,
  end:`<section class="dy-oppsett-end dy-del-list" data-list>${listHTML()}</section>`});

export const pageHTML=(del="")=>guidePageHTML({id:"reservedeler",title:"Deler",lead:LEAD,notes:NOTES,guides:GUIDES,guide:guideOf(del),render});
export function mount(root,{del=""}={}){
  const update=()=>{const holder=root.querySelector("[data-list]");if(holder)holder.innerHTML=listHTML()};
  return mountGuidePage(root,{id:"reservedeler",del,guides:GUIDES,guideOf,render,
    onChange(event){
      const id=event.target.dataset?.del;if(!id)return;
      list=event.target.checked?[...chosen().filter(item=>item!==id),id]:chosen().filter(item=>item!==id);write(list);update();
    },
    async onClick(button){
      if(button.dataset.remove){
        list=chosen().filter(id=>id!==button.dataset.remove);write(list);
        const box=root.querySelector(`[data-del="${button.dataset.remove}"]`);if(box)box.checked=false;
        update();root.querySelector("[data-remove],[data-list]")?.focus?.();
      }else if(button.hasAttribute("data-copy")){
        const status=root.querySelector("[data-copied]");
        try{await navigator.clipboard.writeText(listText(chosen()));status.textContent="Kopiert."}catch{status.textContent="Nettleseren slapp oss ikke til utklippstavlen."}
      }
    }});
}
