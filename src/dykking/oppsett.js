// Oppsett: how the gear goes together. A guide is its steps in order; the page around them is oppsett-mal.js.
import {esc} from "./dive-part.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {resolveSteps} from "./montering.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {guidePageHTML,mountGuidePage} from "./oppsett-mal.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as enkel from "./oppsett-enkel.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as dobbel from "./oppsett-dobbel.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as sidemount from "./oppsett-sidemount.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as slanger from "./oppsett-slanger.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as plassering from "./oppsett-plassering.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as drakt from "./oppsett-drakt.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import * as virker from "./oppsett-virker.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const LEAD="Utstyret settes sammen ett steg av gangen, med bilder du kan snu. Dobbeltsett og sidemount krever eget kurs.";
const NOTES=["Service på regulator, ventil og manifold gjøres av et verksted.","Bruk aldri olje eller fett på utstyr for oksygen.",
  "Åpne kraner sakte, og stå aldri rett over eller foran et førstetrinn.","Sier bruksanvisningen til utstyret ditt noe annet, følger du den."];

const line=(cls,label,text)=>text?`<p class="dy-oppsett-${cls}">${label?`<strong>${label}</strong> `:""}${esc(text)}</p>`:"";
const stepsGuide=(data,extra)=>({steps:resolveSteps(data.STEPS),checks:data.CHECKS,after:data.AFTER,box:data.BOX,...extra});
/** The hose guide for one of the three setups. */
function slangeGuide(setup){
  const chosen=slanger.SETUPS.find(item=>item.id===setup);
  return {id:"slanger",name:"Slangeføring",title:"Slangeføring og hva som er hva",intro:slanger.RULE,model:chosen.model,poster:chosen.model.replace("dykking-","dykking-oppsett-"),plain:true,setup,
    pick:`<div class="dy-oppsett-pick" role="group" aria-label="Velg oppsett">${slanger.SETUPS.map(item=>`<button type="button" class="dy-button" data-setup="${item.id}" aria-pressed="${item.id===setup}">${item.name}</button>`).join("")}</div>`,
    steps:resolveSteps(slanger.stepsFor(chosen)),
    onClick(button,{choose,page}){
      if(!button.dataset.setup)return;
      const {setup}=button.dataset;
      choose(slangeGuide(setup));
      // The buttons were written again; keyboard users stay on the one they pressed.
      page.querySelector(`[data-setup="${setup}"]`)?.focus({preventScroll:true});
    }};
}
function draktStep(point){
  return {...point,bruk:point.bruk||"",feil:point.feil,more:`<div class="dy-oppsett-answer" role="group" aria-label="${esc(point.name)}"><button type="button" class="dy-button" data-answer="passer" aria-pressed="false">Passer</button><button type="button" class="dy-button" data-answer="ikke" aria-pressed="false">Passer ikke</button></div>
    <p class="dy-oppsett-verdict" role="status"></p>`,verdicts:{passer:point.passer,ikke:point.ikke}};
}
function draktEnd(){
  return `<section class="dy-oppsett-end"><h3>Er den for stor eller for liten?</h3><ul>${drakt.BIG.map(text=>`<li>${esc(text)}</li>`).join("")}</ul><p>${esc(drakt.SMALL)}</p></section>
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
  {id:"drakt",name:"Passer drakten",title:"Passer tørrdrakten",intro:drakt.INTRO,poster:"bruk-torrdrakt",plain:false,steps:drakt.POINTS.map(draktStep),done:drakt.DONE,end:draktEnd()},
  {id:"virker",name:"Slik virker det",title:"Slik virker det",intro:"Forklaring, ikke montering. Ikke åpne regulatoren selv. Tegningene viser prinsippet.",model:"dykking-dobbel",poster:"dykking-oppsett-dobbel",plain:true,steps:resolveSteps(virker.STEPS)}
];
/** «slanger-dobbel» opens the hose guide with that setup chosen. */
export const guideOf=id=>{
  const setup=slanger.SETUPS.find(item=>id===`slanger-${item.id}`);
  return setup?slangeGuide(setup.id):GUIDES.find(guide=>guide.id===id)||GUIDES[0];
};

function stepHTML(step,i,number){
  return `<article class="dy-oppsett-step" data-step="${i}" aria-labelledby="dy-oppsett-h${i}">
    <h3 id="dy-oppsett-h${i}">${number?`<b>${number}</b> `:""}${esc(step.name)}</h3>
    ${line("do","",step.gjor)}${line("why","",step.hvorfor)}
    ${step.layout?`<ol class="dy-oppsett-parts">${step.layout.map(item=>`<li><strong>${esc(item.name)}</strong> ${esc(item.looks)}</li>`).join("")}</ol>`:""}
    ${line("check","Sjekk",step.sjekk)}${line("wrong","Vanlig feil",step.feil)}${step.more||""}
  </article>`;
}
/** The steps, beside the scene. */
function stepsHTML(guide){
  let number=0;
  return `<header class="dy-oppsett-intro"><h2>${esc(guide.title)}</h2><p>${esc(guide.intro)}</p>${guide.pick||""}</header>
    ${guide.steps.map((step,i)=>`${step.section?`<h3 class="dy-oppsett-section">${esc(step.section)}</h3>`:""}${stepHTML(step,i,step.layout||guide.plain?0:++number)}`).join("")}
    ${guide.done?`<p class="dy-oppsett-done" data-done hidden>${esc(guide.done)}</p>`:""}`;
}
/** What comes after the steps, under the first screen. */
function endHTML(guide){
  return `${guide.checks?`<section class="dy-oppsett-end"><h3>Sjekk til slutt</h3><ul class="dy-oppsett-checks">${guide.checks.map(text=>`<li><label><input type="checkbox"><span>${esc(text)}</span></label></li>`).join("")}</ul></section>`:""}
    ${guide.after?`<section class="dy-oppsett-end"><h3>Ta fra hverandre og skylle</h3><ol class="dy-oppsett-after">${guide.after.map(text=>`<li>${esc(text)}</li>`).join("")}</ol></section>`:""}
    ${guide.box?`<section class="dy-oppsett-end"><h3>${esc(guide.box[0])}</h3><p>${esc(guide.box[1])}</p></section>`:""}
    ${guide.end||""}`.trim();
}
export const guideHTML=guide=>stepsHTML(guide)+endHTML(guide);
const render=guide=>({main:stepsHTML(guide),end:endHTML(guide)});

export function pageHTML(del=""){
  return guidePageHTML({id:"oppsett",title:"Oppsett",lead:LEAD,notes:NOTES,guides:GUIDES,guide:guideOf(del),render});
}

export function mount(root,{del=""}={}){
  function answer(button,{page,guide,go}){
    const article=button.closest("[data-step]"),verdict=article.querySelector(".dy-oppsett-verdict"),fits=button.dataset.answer==="passer";
    for(const other of article.querySelectorAll("[data-answer]"))other.setAttribute("aria-pressed",String(other===button));
    verdict.textContent=`${fits?"Passer":"Passer ikke"}: ${guide.steps[Number(article.dataset.step)].verdicts[button.dataset.answer]}`;
    verdict.classList.toggle("is-off",!fits);
    go(Number(article.dataset.step));
    const done=page.querySelector("[data-done]");
    if(done)done.hidden=[...page.querySelectorAll(".dy-oppsett-answer")].some(group=>!group.querySelector("[aria-pressed=true]"));
  }
  return mountGuidePage(root,{id:"oppsett",del,guides:GUIDES,guideOf,render,
    onClick(button,frame){
      if(button.dataset.answer)answer(button,frame);
      else frame.guide.onClick?.(button,frame);
    }});
}
