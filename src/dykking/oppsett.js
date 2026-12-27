// Oppsett: how the gear goes together. A guide is its steps in order, read on the left, with one scene
// on the right (on top on phones) that follows the step in the middle of the screen.
import {partHTML,esc,reducedMotion} from "./dive-part.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {loadThree} from "./dykker3d.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {createMontering,resolveSteps} from "./montering.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {loadBruk} from "./oppsett-bruk.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as enkel from "./oppsett-enkel.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as dobbel from "./oppsett-dobbel.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as sidemount from "./oppsett-sidemount.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as slanger from "./oppsett-slanger.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as plassering from "./oppsett-plassering.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as drakt from "./oppsett-drakt.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import * as virker from "./oppsett-virker.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

const LEAD="Utstyret settes sammen ett steg av gangen, med bilder du kan snu. Dobbeltsett og sidemount krever eget kurs.";
const NOTES=["Service på regulator, ventil og manifold gjøres av et verksted.","Bruk aldri olje eller fett på utstyr for oksygen.",
  "Åpne kraner sakte, og stå aldri rett over eller foran et førstetrinn.","Sier bruksanvisningen til utstyret ditt noe annet, følger du den."];
export const modelURL=name=>new URL(`../../assets/models/${name}.glb`,import.meta.url).href;
const posterURL=name=>`./assets/scenes/${name}.webp`;

const line=(cls,label,text)=>text?`<p class="dy-oppsett-${cls}">${label?`<strong>${label}</strong> `:""}${esc(text)}</p>`:"";
const stepsGuide=(data,extra)=>({steps:resolveSteps(data.STEPS),checks:data.CHECKS,after:data.AFTER,box:data.BOX,...extra});
/** The hose guide for one of the three setups. */
function slangeGuide(setup){
  const chosen=slanger.SETUPS.find(item=>item.id===setup);
  return {id:"slanger",name:"Slangeføring",title:"Slangeføring og hva som er hva",intro:slanger.RULE,model:chosen.model,poster:chosen.model.replace("dykking-","dykking-oppsett-"),plain:true,setup,
    pick:`<div class="dy-oppsett-pick" role="group" aria-label="Velg oppsett">${slanger.SETUPS.map(item=>`<button type="button" data-setup="${item.id}" aria-pressed="${item.id===setup}">${item.name}</button>`).join("")}</div>`,
    steps:resolveSteps(slanger.stepsFor(chosen)),
    onClick(button,{choose}){
      if(!button.dataset.setup)return;
      choose(slangeGuide(button.dataset.setup),{keepPlace:true});
    }};
}
function draktStep(point){
  return {...point,bruk:point.bruk||"",feil:point.feil,more:`<div class="dy-oppsett-answer" role="group" aria-label="${esc(point.name)}"><button type="button" data-answer="passer" aria-pressed="false">Passer</button><button type="button" data-answer="ikke" aria-pressed="false">Passer ikke</button></div>
    <p class="dy-oppsett-verdict" role="status"></p>`,verdicts:{passer:point.passer,ikke:point.ikke}};
}
function draktEnd(){
  return `<p class="dy-oppsett-done" data-done hidden>${esc(drakt.DONE)}</p>
    <section class="dy-oppsett-end"><h3>Er den for stor eller for liten?</h3><ul>${drakt.BIG.map(text=>`<li>${esc(text)}</li>`).join("")}</ul><p>${esc(drakt.SMALL)}</p></section>
    <section class="dy-oppsett-end"><h3>Etter dykket</h3><p>${esc(drakt.CARE)}</p></section>`;
}
export const GUIDES=[
  {id:"enkel",name:"Enkelflaske",title:"Enkelflaske på bakplate med vinge",intro:"Én flaske, én kran og ett førstetrinn. Her med stålbakplate, sele i ett stykke, vinge og Apeks-regulator.",
    ...stepsGuide(enkel,{model:"dykking-enkel",poster:"dykking-oppsett-enkel"})},
  {id:"dobbel",name:"Dobbeltsett",title:"Dobbeltsett på rygg",intro:"To flasker koblet med en manifold, to førstetrinn og vinge på bakplate. Krever kurs. Vi viser lang slange fra høyre og reserve i strikk rundt halsen. Andre velger andre lengder og plasser.",
    ...stepsGuide(dobbel,{model:"dykking-dobbel",poster:"dykking-oppsett-dobbel"})},
  {id:"sidemount",name:"Sidemount",title:"Sidemount",intro:"To separate flasker langs sidene, med to førstetrinn og to manometre. Krever kurs. Det finnes mange gode løsninger. Vi viser strikk rundt kranen, karabin nederst til hofta og lang slange på høyre flaske.",
    ...stepsGuide(sidemount,{model:"dykking-sidemount",poster:"dykking-oppsett-sidemount"})},
  slangeGuide("enkel"),
  {id:"plassering",name:"Hvor ting sitter",title:"Hvor ting bør sitte",intro:plassering.RULES,model:"dykking-dobbel",poster:"dykking-oppsett-dobbel",steps:plassering.STEPS},
  {id:"drakt",name:"Passer drakten",title:"Passer tørrdrakten",intro:drakt.INTRO,poster:"bruk-torrdrakt",plain:false,steps:drakt.POINTS.map(draktStep),end:draktEnd()},
  {id:"virker",name:"Slik virker det",title:"Slik virker det",intro:"Forklaring, ikke montering. Ikke åpne regulatoren selv. Tegningene viser prinsippet.",model:"dykking-dobbel",poster:"dykking-oppsett-dobbel",plain:true,steps:resolveSteps(virker.STEPS)}
];
export const guideOf=id=>GUIDES.find(guide=>guide.id===id)||GUIDES[0];

function stepHTML(step,i,number){
  return `<article class="dy-oppsett-step" data-step="${i}" aria-labelledby="dy-oppsett-h${i}">
    <h3 id="dy-oppsett-h${i}">${number?`<b>${number}</b> `:""}${esc(step.name)}</h3>
    ${line("do","",step.gjor)}${line("why","",step.hvorfor)}
    ${step.layout?`<ol class="dy-oppsett-parts">${step.layout.map(item=>`<li><strong>${esc(item.name)}</strong> ${esc(item.looks)}</li>`).join("")}</ol>`:""}
    ${line("check","Sjekk",step.sjekk)}${line("wrong","Vanlig feil",step.feil)}${step.more||""}
  </article>`;
}
export function guideHTML(guide){
  let number=0;
  return `<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p>${guide.pick||""}</header>
    ${guide.steps.map((step,i)=>`${step.section?`<h3 class="dy-oppsett-section">${esc(step.section)}</h3>`:""}${stepHTML(step,i,step.layout||guide.plain?0:++number)}`).join("")}
    ${guide.checks?`<section class="dy-oppsett-end"><h3>Sjekk til slutt</h3><ul class="dy-oppsett-checks">${guide.checks.map(text=>`<li><label><input type="checkbox"><span>${esc(text)}</span></label></li>`).join("")}</ul></section>`:""}
    ${guide.after?`<section class="dy-oppsett-end"><h3>Ta fra hverandre og skylle</h3><ol class="dy-oppsett-after">${guide.after.map(text=>`<li>${esc(text)}</li>`).join("")}</ol></section>`:""}
    ${guide.box?`<section class="dy-oppsett-end"><h3>${esc(guide.box[0])}</h3><p>${esc(guide.box[1])}</p></section>`:""}
    ${guide.end||""}`;
}

export function pageHTML(del=""){
  const guide=guideOf(del);
  return partHTML({id:"oppsett",title:"Oppsett",lead:LEAD,body:`
    <ul class="dy-oppsett-notes">${NOTES.map(text=>`<li>${esc(text)}</li>`).join("")}</ul>
    <nav class="dy-oppsett-guides" aria-label="Velg guide">${GUIDES.map(item=>`<button type="button" data-tab="${item.id}" aria-pressed="${item===guide}">${esc(item.name)}</button>`).join("")}</nav>
    <div class="dy-oppsett-guide">
      <div class="dy-oppsett-view">
        <div class="dy-oppsett-stage" data-stage>
          <img data-poster alt="" src="${posterURL(guide.poster)}">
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

export function mount(root,{del=""}={}){
  const page=root.querySelector(".dy-page");
  const one=name=>page.querySelector(`[data-${name}]`);
  const stage=one("stage"),holder=one("steps");
  let guide=guideOf(del),steps=guide.steps,at=-1,engine=null,key=null,run=0,dead=false,frame=0,drag=null;
  const lead=page.querySelector(".dy-page-top p");
  if(lead)lead.textContent=LEAD;

  /** What the scene must be for a step: "model:<name>", "bruk:<id>" or "" for a drawing or a picture. */
  const wanted=step=>step.art?"":step.bruk!==undefined?(step.bruk?`bruk:${step.bruk}`:""):`model:${step.model||guide.model}`;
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
    if(want===key){if(key.startsWith("model:"))engine?.show(step);return}
    const had=Boolean(engine);
    drop();key=want;
    const mine=run,status=one("status"),poster=one("poster");
    poster.hidden=false;poster.src=step.poster||posterURL(guide.poster);
    status.textContent="";
    if(!want)return;
    status.textContent="Laster 3D-modellen …";
    try{
      const [kind,id]=want.split(":");
      const T=await loadThree();
      if(mine!==run)return;
      // A canvas whose context has been given up cannot be used again.
      const canvas=had||stage.dataset.used?freshCanvas():stage.querySelector("canvas");
      stage.dataset.used="1";
      let made;
      if(kind==="bruk"){
        const create=await loadBruk();
        made=await create(T,canvas,id);
      }else made=createMontering(T,canvas,{url:modelURL(id),labels:one("tags")});
      if(mine!==run){made?.dispose?.();return}
      engine=made;
      if(kind==="model")made.show(steps[at],{instant:reducedMotion()});
      await made.ready;
      if(mine!==run)return;
      made.resize?.();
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
    one("again").disabled=!wanted(step).startsWith("model:");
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
  function choose(next,{keepPlace=false}={}){
    guide=next;steps=guide.steps;at=-1;
    holder.innerHTML=guideHTML(guide);
    for(const button of page.querySelectorAll("[data-tab]"))button.setAttribute("aria-pressed",String(button.dataset.tab===guide.id));
    if(!keepPlace)page.querySelector(".dy-oppsett-guides").scrollIntoView({block:"start"});
    follow();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return;
    if(button.dataset.tab){
      history.replaceState(history.state,"",`#/dykking/oppsett?del=${button.dataset.tab}`);
      choose(guideOf(button.dataset.tab));
    }else if(button.hasAttribute("data-prev"))jump(at-1);
    else if(button.hasAttribute("data-next"))jump(at+1);
    else if(button.hasAttribute("data-again"))engine?.replay?.();
    else if(button.dataset.show!==undefined){
      const index=Number(button.closest("[data-step]").dataset.step),same=index===at;
      jump(index);if(same)engine?.replay?.();
    }else if(button.dataset.answer)answer(button);
    else guide.onClick?.(button,{page,choose,guide});
  };
  function answer(button){
    const article=button.closest("[data-step]"),verdict=article.querySelector(".dy-oppsett-verdict"),fits=button.dataset.answer==="passer";
    for(const other of article.querySelectorAll("[data-answer]"))other.setAttribute("aria-pressed",String(other===button));
    verdict.textContent=`${fits?"Passer":"Passer ikke"}: ${steps[Number(article.dataset.step)].verdicts[button.dataset.answer]}`;
    verdict.classList.toggle("is-off",!fits);
    go(Number(article.dataset.step));
    const done=holder.querySelector("[data-done]");
    if(done)done.hidden=[...holder.querySelectorAll(".dy-oppsett-answer")].some(group=>!group.querySelector("[aria-pressed=true]"));
  }
  const down=event=>{
    // The dry suit scenes handle dragging and arrow keys themselves.
    if(event.button||!key?.startsWith("model:")||!engine||!event.target.closest?.("canvas"))return;
    drag={x:event.clientX,y:event.clientY};event.target.setPointerCapture?.(event.pointerId);
  };
  const move=event=>{
    if(!drag)return;
    engine.turn(event.clientX-drag.x,event.pointerType==="touch"?0:event.clientY-drag.y);
    drag={x:event.clientX,y:event.clientY};
  };
  const up=()=>{drag=null};
  const keys=event=>{
    if(!event.target.matches?.("canvas")||!key?.startsWith("model:"))return;
    const turn={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[event.key];
    if(turn){event.preventDefault();engine?.turn?.(...turn)}
  };
  const resize=()=>{engine?.resize?.();queue()};
  const events={click,pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,keydown:keys};
  for(const [name,handler] of Object.entries(events))page.addEventListener(name,handler);
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",resize);
  const sizes=globalThis.ResizeObserver?new ResizeObserver(()=>engine?.resize?.()):null;
  sizes?.observe(stage);
  // The page was written with the first guide; open the one in the address.
  if(del&&guide.id===del)choose(guide,{keepPlace:false});else follow();
  return ()=>{
    dead=true;drop();sizes?.disconnect();cancelAnimationFrame(frame);
    removeEventListener("scroll",queue);removeEventListener("resize",resize);
    for(const [name,handler] of Object.entries(events))page.removeEventListener(name,handler);
  };
}
