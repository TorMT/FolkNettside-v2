// Vedlikehold: care of the gear. The same page as Oppsett, a guide read on the left with one scene on
// the right (on top on phones), and boxes that the browser remembers.
import {partHTML,esc,reducedMotion} from "./dive-part.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {loadThree} from "./dykker3d.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {createMontering,resolveSteps} from "./montering.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as rutine from "./vedlikehold-rutine.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as vest from "./vedlikehold-vest.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as resten from "./vedlikehold-resten.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as mansjett from "./vedlikehold-mansjett.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as hansker from "./vedlikehold-hansker.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as glidelas from "./vedlikehold-glidelas.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as service from "./vedlikehold-service.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as regulator from "./vedlikehold-regulator.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as flaske from "./vedlikehold-flaske.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as drakt from "./vedlikehold-drakt.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

const LEAD="Hva du gjør etter dykket, hvordan du steller hver del, og når den skal til verksted.";
const NOTES=["Produsentens bruksanvisning gjelder foran denne siden.","Er noe skadet, lever det på verksted før neste dykk."];
const STORE="folk.dykk.vedlikehold";
const modelURL=name=>new URL(`../../assets/models/${name}.glb`,import.meta.url).href;
const posterURL=model=>`./assets/scenes/${model}.webp`;

export const GUIDES=[
  {id:"rutine",name:"Etter dykket",title:"Hurtigrutine etter dykket",intro:"Omtrent ti minutter, i denne rekkefølgen. Kryssene huskes i nettleseren din.",model:"dykking-vedlikehold-regulator",steps:resolveSteps(rutine.STEPS),blocks:rutine.BLOCKS,remembers:true},
  {id:"regulator",name:"Regulator",title:"Regulator",intro:"Saltet skal ut, og ingenting vått skal inn i førstetrinnet.",model:"dykking-vedlikehold-regulator",steps:resolveSteps(regulator.STEPS)},
  {id:"vest",name:"Vest",title:"Vest og vinge",intro:"Utsiden er lett å huske. Innsiden av blæra trenger like mye.",model:"dykking-vedlikehold-vinge",steps:resolveSteps(vest.STEPS)},
  {id:"flaske",name:"Flaske",title:"Flaske",intro:"Under sokken og inni flaska ruster det uten at du ser det.",model:"dykking-vedlikehold-flaske",steps:resolveSteps(flaske.STEPS)},
  {id:"drakt",name:"Tørrdrakt",title:"Tørrdrakt",intro:"Glidelåsen og mansjettene er det som oftest trenger stell.",model:"dykking-vedlikehold-drakt",steps:resolveSteps(drakt.STEPS)},
  {id:"mansjetter",name:"Bytte mansjetter",title:"Bytte mansjetter",intro:"Lim i lateks, eller ringer som byttes uten lim.",warning:mansjett.WARNING,model:"dykking-vedlikehold-mansjett",steps:resolveSteps(mansjett.STEPS),blocks:mansjett.BLOCKS},
  {id:"glidelas",name:"Bytte glidelås",title:"Bytte glidelås",intro:"Slik ser du at den er skadet, og hva verkstedet gjør.",warning:glidelas.WARNING,model:"dykking-vedlikehold-glidelas",steps:resolveSteps(glidelas.STEPS),blocks:glidelas.BLOCKS},
  {id:"hansker",name:"Tørrhansker",title:"Tørrhansker",intro:"Ringer i ermet og hansken gjør at hånden holdes tørr.",model:"dykking-vedlikehold-hanske",steps:resolveSteps(hansker.STEPS),blocks:hansker.BLOCKS},
  {id:"resten",name:"Smått",title:"Våtdrakt, maske, lykt og resten",intro:"Små ting som lett blir liggende våte.",model:"dykking-vedlikehold-smaating",steps:resolveSteps(resten.STEPS)},
  {id:"service",name:"Årlig service",title:"Årlig service: slik virker det",intro:"Lever regulatoren til et autorisert verksted så ofte bruksanvisningen sier, vanligvis en gang i året.",warning:service.WARNING,model:"dykking-vedlikehold-service",plain:true,steps:resolveSteps(service.STEPS)}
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
export function guideHTML(guide){
  let number=0;
  return `<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p>${guide.warning?`<p class="dy-vedlikehold-warning">${esc(guide.warning)}</p>`:""}</header>
    ${guide.steps.map((step,i)=>`${step.section?`<h3 class="dy-oppsett-section">${esc(step.section)}</h3>`:""}${stepHTML(step,i,guide.plain?0:++number)}`).join("")}
    ${(guide.blocks||[]).map(blockHTML).join("")}
    ${guide.remembers?`<p class="dy-vedlikehold-reset"><button type="button" class="dy-oppsett-show" data-reset>Fjern alle kryss</button></p>`:""}`;
}

export function pageHTML(del=""){
  const guide=guideOf(del);
  return partHTML({id:"vedlikehold",title:"Vedlikehold",lead:LEAD,body:`
    <ul class="dy-oppsett-notes">${NOTES.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>
    <nav class="dy-oppsett-guides" aria-label="Velg utstyr">${GUIDES.map(item=>`<button type="button" data-tab="${item.id}" aria-pressed="${item===guide}">${esc(item.name)}</button>`).join("")}</nav>
    <div class="dy-oppsett-guide">
      <div class="dy-oppsett-view">
        <div class="dy-oppsett-stage" data-stage>
          <img data-poster alt="" src="${posterURL(guide.model)}">
          <canvas tabindex="0" role="img" aria-label="3D-bilde av steget. Dra eller bruk piltastene for å snu."></canvas>
          <div class="dy-oppsett-tags" data-tags aria-hidden="true"></div>
          <div class="dy-oppsett-art" data-art hidden></div>
          <p class="dy-oppsett-status" data-status role="status"></p>
        </div>
        <div class="dy-oppsett-controls">
          <button type="button" data-prev>Forrige</button>
          <button type="button" data-again>Spill om igjen</button>
          <button type="button" data-next>Neste</button>
          <p data-where aria-live="polite"></p>
        </div>
      </div>
      <div class="dy-oppsett-steps" data-steps>${guideHTML(guide)}</div>
    </div>`});
}

// Private windows and full stores can refuse; the boxes then only last as long as the page.
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}};
const write=value=>{try{localStorage.setItem(STORE,JSON.stringify(value))}catch{}};

export function mount(root,{del=""}={}){
  const page=root.querySelector(".dy-page");
  const one=name=>page.querySelector(`[data-${name}]`);
  const stage=one("stage"),holder=one("steps"),ticked=read();
  let guide=guideOf(del),steps=guide.steps,at=-1,engine=null,key=null,run=0,frame=0,drag=null;
  const lead=page.querySelector(".dy-page-top p");
  if(lead)lead.textContent=LEAD;
  const restore=()=>{for(const box of holder.querySelectorAll("[data-check]"))box.checked=Boolean(ticked[box.dataset.check])};

  /** The model a step is shown on, or null for a drawing. */
  const wanted=step=>step.art?null:step.model||guide.model;
  const freshCanvas=()=>{
    const old=stage.querySelector("canvas"),canvas=old.cloneNode();
    old.replaceWith(canvas);return canvas;
  };
  function drop(){
    run++;engine?.dispose?.();engine=null;key=null;
    stage.classList.remove("is-live");one("tags").textContent="";
  }
  async function scene(step){
    const want=wanted(step);
    if(want===key){if(want)engine?.show(step);return}
    drop();key=want;
    const mine=run,status=one("status"),poster=one("poster");
    poster.hidden=false;poster.src=posterURL(want||guide.model);
    status.textContent="";
    if(!want)return;
    status.textContent="Laster 3D-modellen …";
    try{
      const T=await loadThree();
      if(mine!==run)return;
      // A canvas whose context has been given up cannot be used again.
      const canvas=stage.dataset.used?freshCanvas():stage.querySelector("canvas");
      stage.dataset.used="1";
      const made=createMontering(T,canvas,{url:modelURL(want),labels:one("tags")});
      engine=made;
      made.show(steps[at],{instant:reducedMotion()});
      await made.ready;
      if(mine!==run)return;
      made.resize();
      status.textContent="";poster.hidden=true;stage.classList.add("is-live");
    }catch(error){
      if(mine!==run)return;
      console.warn("3D scene unavailable",error);
      status.textContent="3D-bildet kan ikke vises her. Teksten sier det samme.";
    }
  }
  function go(index){
    if(index===at||!steps[index])return;
    at=index;const step=steps[index];
    for(const article of holder.querySelectorAll("[data-step]"))article.classList.toggle("is-now",Number(article.dataset.step)===index);
    const art=one("art");
    art.hidden=!step.art;art.innerHTML=step.art||"";
    one("where").textContent=`${index+1} av ${steps.length}: ${step.short||step.name}`;
    one("prev").disabled=index===0;one("next").disabled=index===steps.length-1;
    one("again").disabled=Boolean(step.art);
    scene(step);
  }
  const phone=()=>matchMedia("(max-width: 860px)").matches;
  // The step being read is the last one that has passed this line.
  const readLine=()=>innerHeight*(phone()?.74:.52);
  const follow=()=>{
    frame=0;
    let found=0;
    const lineAt=readLine();
    for(const article of holder.querySelectorAll("[data-step]"))if(article.getBoundingClientRect().top<lineAt)found=Number(article.dataset.step);
    go(found);
  };
  const queue=()=>{frame||=requestAnimationFrame(follow)};
  const jump=index=>{
    const article=holder.querySelector(`[data-step="${index}"]`);
    if(!article)return;
    go(index);
    article.scrollIntoView({block:"start",behavior:reducedMotion()?"auto":"smooth"});
  };
  function choose(next){
    guide=next;steps=guide.steps;at=-1;
    holder.innerHTML=guideHTML(guide);restore();
    for(const button of page.querySelectorAll("[data-tab]"))button.setAttribute("aria-pressed",String(button.dataset.tab===guide.id));
    page.querySelector(".dy-oppsett-guides").scrollIntoView({block:"start"});
    follow();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    if(button.dataset.tab){
      history.replaceState(history.state,"",`#/dykking/vedlikehold?del=${button.dataset.tab}`);
      choose(guideOf(button.dataset.tab));
    }else if(button.hasAttribute("data-prev"))jump(at-1);
    else if(button.hasAttribute("data-next"))jump(at+1);
    else if(button.hasAttribute("data-again"))engine?.replay?.();
    else if(button.hasAttribute("data-reset")){
      for(const box of holder.querySelectorAll("[data-check]")){box.checked=false;delete ticked[box.dataset.check]}
      write(ticked);
    }
  };
  const change=event=>{
    const id=event.target.dataset?.check;
    if(!id)return;
    if(event.target.checked)ticked[id]=true;else delete ticked[id];
    write(ticked);
  };
  const down=event=>{
    if(event.button||!key||!engine||!event.target.closest?.("canvas"))return;
    drag={x:event.clientX,y:event.clientY};event.target.setPointerCapture?.(event.pointerId);
  };
  const move=event=>{
    if(!drag)return;
    engine.turn(event.clientX-drag.x,event.pointerType==="touch"?0:event.clientY-drag.y);
    drag={x:event.clientX,y:event.clientY};
  };
  const up=()=>{drag=null};
  const keys=event=>{
    if(!event.target.matches?.("canvas")||!key)return;
    const turn={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[event.key];
    if(turn){event.preventDefault();engine?.turn?.(...turn)}
  };
  const resize=()=>{engine?.resize?.();queue()};
  const events={click,change,pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,keydown:keys};
  for(const [name,handler] of Object.entries(events))page.addEventListener(name,handler);
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",resize);
  const sizes=globalThis.ResizeObserver?new ResizeObserver(()=>engine?.resize?.()):null;
  sizes?.observe(stage);
  restore();
  // The page was written with this guide; a link straight to it starts at its top.
  if(del&&guide.id===del)choose(guide);else follow();
  return ()=>{
    drop();sizes?.disconnect();cancelAnimationFrame(frame);
    removeEventListener("scroll",queue);removeEventListener("resize",resize);
    for(const [name,handler] of Object.entries(events))page.removeEventListener(name,handler);
  };
}
