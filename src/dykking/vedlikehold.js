// Vedlikehold: care of the gear. The same page as Oppsett (oppsett-mal.js), with boxes that the browser remembers.
import {esc} from "./dive-part.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {resolveSteps} from "./montering.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {guidePageHTML,mountGuidePage} from "./oppsett-mal.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as rutine from "./vedlikehold-rutine.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as vest from "./vedlikehold-vest.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as resten from "./vedlikehold-resten.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as service from "./vedlikehold-service.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as regulator from "./vedlikehold-regulator.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as flaske from "./vedlikehold-flaske.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import * as drakt from "./vedlikehold-drakt.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const LEAD="Hva du gjør etter dykket, hvordan du steller hver del, og når den skal til verksted.";
const NOTES=["Produsentens bruksanvisning gjelder foran denne siden.","Er noe skadet, lever det på verksted før neste dykk."];
const STORE="folk.dykk.vedlikehold";

/* The longer guides are tabs on the repair page. The tab stays here, so old links still arrive. */
function moved(id,name,picture,intro,links){
  const custom={
    html:()=>`<header class="dy-oppsett-intro"><h2>${esc(name)}</h2><p>${esc(intro)}</p></header>
      ${links.map(([del,label])=>`<p><a class="dy-link" href="#/dykking/drakt?del=${del}">${esc(label)}</a></p>`).join("")}`,
    endHTML:()=>"",
    viewHTML:()=>`<div class="dy-oppsett-stage"><img alt="" src="./assets/scenes/${picture}.webp"></div>`,
    mount:()=>()=>{}
  };
  return {id,name,title:name,model:picture,custom,steps:[]};
}
export const GUIDES=[
  {id:"rutine",name:"Etter dykket",title:"Hurtigrutine etter dykket",intro:"Omtrent ti minutter, i denne rekkefølgen. Kryssene huskes i nettleseren din.",model:"dykking-vedlikehold-regulator",steps:resolveSteps(rutine.STEPS),blocks:rutine.BLOCKS,remembers:true},
  {id:"regulator",name:"Regulator",title:"Regulator",intro:"Saltet skal ut, og ingenting vått skal inn i førstetrinnet.",model:"dykking-vedlikehold-regulator",steps:resolveSteps(regulator.STEPS)},
  {id:"vest",name:"Vest",title:"Vest og vinge",intro:"Utsiden er lett å huske. Innsiden av blæra trenger like mye.",model:"dykking-vedlikehold-vinge",steps:resolveSteps(vest.STEPS)},
  {id:"flaske",name:"Flaske",title:"Flaske",intro:"Under sokken og inni flaska ruster det uten at du ser det.",model:"dykking-vedlikehold-flaske",steps:resolveSteps(flaske.STEPS)},
  {id:"drakt",name:"Tørrdrakt",title:"Tørrdrakt",intro:"Glidelåsen og mansjettene er det som oftest trenger stell.",model:"dykking-vedlikehold-drakt",steps:resolveSteps(drakt.STEPS)},
  moved("mansjetter","Bytte mansjetter","dykking-drakt-mansjett","Lateks kan limes hjemme av en nøye person, og ringsystemer byttes uten lim. En dårlig liming gir et vått dykk.",
    [["hand","Håndmansjett steg for steg"],["hals","Halsmansjett steg for steg"]]),
  moved("glidelas","Bytte glidelås","dykking-drakt-glidelas","Dette er normalt en verkstedjobb. Slik ser du at låsen er skadet, hvordan den tetter, og hva et bytte går ut på.",
    [["glidelas","Glidelås steg for steg"]]),
  moved("hansker","Tørrhansker","dykking-drakt-hansker","Ringer i ermet og hansken gjør at hånden holdes tørr. Ringene, på og av, lekkasje og stell står under Draktreparasjon.",
    [["hansker","Tørrhansker og ringer steg for steg"]]),
  {id:"resten",name:"Smått",title:"Våtdrakt, maske, lykt og resten",intro:"Små ting som lett blir liggende våte.",model:"dykking-vedlikehold-smaating",steps:resolveSteps(resten.STEPS)},
  // Its own view: the two stages pulled apart, not steps read one after another.
  {id:"service",name:"Årlig service",model:"dykking-service-forstetrinn",custom:service,steps:[]}
];
export const guideOf=id=>GUIDES.find(guide=>guide.id===id)||GUIDES[0];

const line=(cls,label,text)=>text?`<p class="dy-oppsett-${cls}">${label?`<strong>${label}</strong> `:""}${esc(text)}</p>`:"";
const check=(id,text,cls="")=>`<label class="${cls}"><input type="checkbox" data-check="${id}"><span>${esc(text)}</span></label>`;
function stepHTML(step,i,number){
  return `<article class="dy-oppsett-step" data-step="${i}" aria-labelledby="dy-vedlikehold-h${i}">
    <h3 id="dy-vedlikehold-h${i}">${number?`<b>${number}</b> `:""}${esc(step.name)}</h3>
    ${line("do","",step.gjor)}${step.list?`<ol class="dy-oppsett-parts">${step.list.map(text=>`<li>${esc(text)}</li>`).join("")}</ol>`:""}${line("why","",step.hvorfor)}
    ${line("check","Sjekk",step.sjekk)}${line("wrong","Vanlig feil",step.feil)}${step.note?`<p class="dy-oppsett-why">${esc(step.note)}</p>`:""}
    ${step.done?check(step.id,step.done,"dy-vedlikehold-done"):""}
  </article>`;
}
/** One block below the steps: {title,text?,list?,ordered?,checks?,rows?,head?}. */
function blockHTML(block){
  const table=block.rows?`<table class="dy-oppsett-table"><thead><tr>${block.head.map(text=>`<th scope="col">${esc(text)}</th>`).join("")}</tr></thead><tbody>${block.rows.map(row=>`<tr>${row.map((text,i)=>i?`<td>${esc(text)}</td>`:`<th scope="row">${esc(text)}</th>`).join("")}</tr>`).join("")}</tbody></table>`:"";
  return `<section class="dy-oppsett-end"><h3>${esc(block.title)}</h3>${block.text?`<p>${esc(block.text)}</p>`:""}
    ${block.list?`<ul class="dy-oppsett-after">${block.list.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>`:""}
    ${block.checks?`<ul class="dy-oppsett-checks">${block.checks.map((text,i)=>`<li>${check(`${block.id}-${i}`,text)}</li>`).join("")}</ul>`:""}${table}</section>`;
}
/** The steps, beside the scene. */
function stepsHTML(guide){
  let number=0;
  return `<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p>${guide.warning?`<p class="dy-vedlikehold-warning">${esc(guide.warning)}</p>`:""}</header>
    ${guide.steps.map((step,i)=>`${step.section?`<h3 class="dy-oppsett-section">${esc(step.section)}</h3>`:""}${stepHTML(step,i,guide.plain?0:++number)}`).join("")}`;
}
/** What comes after the steps, under the first screen. */
function endHTML(guide){
  return `${(guide.blocks||[]).map(blockHTML).join("")}
    ${guide.id==="drakt"?`<section class="dy-oppsett-end"><h3>Lekker drakta</h3><p><a class="dy-link" href="#/dykking/drakt">Finn lekkasjen og reparer den</a></p></section>`:""}
    ${guide.remembers?`<p class="dy-vedlikehold-reset"><button type="button" class="dy-button" data-reset>Fjern alle kryss</button></p>`:""}`.trim();
}
export const guideHTML=guide=>guide.custom?guide.custom.html()+guide.custom.endHTML():stepsHTML(guide)+endHTML(guide);
const render=guide=>({main:stepsHTML(guide),end:endHTML(guide)});

export function pageHTML(del=""){
  return guidePageHTML({id:"vedlikehold",title:"Vedlikehold",lead:LEAD,notes:NOTES,guides:GUIDES,guide:guideOf(del),render});
}

// Private windows and full stores can refuse; the boxes then only last as long as the page.
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}};
const write=value=>{try{localStorage.setItem(STORE,JSON.stringify(value))}catch{}};

export function mount(root,{del=""}={}){
  const ticked=read();
  return mountGuidePage(root,{id:"vedlikehold",del,guides:GUIDES,guideOf,render,
    onRender(page){
      for(const box of page.querySelectorAll("[data-check]"))box.checked=Boolean(ticked[box.dataset.check]);
    },
    onClick(button,{page}){
      if(!button.hasAttribute("data-reset"))return;
      for(const box of page.querySelectorAll("[data-check]")){box.checked=false;delete ticked[box.dataset.check]}
      write(ticked);
    },
    onChange(event){
      const id=event.target.dataset?.check;
      if(!id)return;
      if(event.target.checked)ticked[id]=true;else delete ticked[id];
      write(ticked);
    }});
}
