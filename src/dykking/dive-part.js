// Shared by the pages under #/dykking: the frame, drawings with points to press, and animation.
import {crumbHTML} from "../shell/page-parts.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {DIVE_SECTIONS,sectionOf} from "./dykking-sections.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {progressOf,noteVisit} from "./portal-progress.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {nextHTML} from "./portal-links.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
export {nextHTML as moreHTML};
export const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export const num=(value,digits=0)=>Number(value).toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});

export const PART_NOTE="Siden er laget for repetisjon og erstatter ikke kurs eller instruktør. Følg det du har lært, og dykk innenfor sertifikatet ditt.";
/** The row with every diving page. `current` is a section's id or page name. */
export function railHTML(current){
  const here=current&&sectionOf(current),progress=progressOf();
  return `<nav class="dy-rail" aria-label="Sidene i Dykking">
    <ol><li><a href="#/dykking">Oversikt</a></li>${DIVE_SECTIONS.map(item=>`<li class="${item===here?"is-here":""}${progress[item.id]?.done?" is-done":""}"><a href="#${item.route}"${item===here?' aria-current="page"':""}>${esc(item.short)}${progress[item.id]?.done?`<i class="dy-rail-note">, ${esc(progress[item.id].text)}</i>`:""}</a></li>`).join("")}</ol>
  </nav>`;
}

/** The first screen of a page, like a project page: back link, title, tabs and the chosen part to the left,
 *  a large scene to the right, and the row of diving pages at the bottom. Everything but the strings in
 *  `title`, `lead`, `facts` and tab labels is trusted HTML written in the code.
 *  tabs: [{id,label,html,below}]; `html` stands beside the scene, `below` under the first screen.
 *  bleed: the scene covers the whole screen behind the text (a 3D canvas). phoneScene false: no scene on phones. */
export function stageHTML({id,title,lead="",facts=[],actions="",tabs=[],tab,accent="",scene="",bleed=false,phoneScene=true}){
  const on=tabs.some(item=>item.id===tab)?tab:tabs[0]?.id;
  const list=facts.length?`<dl class="ps-facts">${facts.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`:"";
  const panel=(item,key,html,cls)=>`<div class="${cls}"${key==="panel"?` role="tabpanel" id="dy-panel-${esc(id)}-${esc(item.id)}" aria-labelledby="dy-tab-${esc(id)}-${esc(item.id)}"`:""} data-dy-of="${esc(item.id)}"${item.id===on?"":" hidden"}>${html}</div>`;
  return `<section class="dy-s${bleed?" is-bleed":""}${scene?"":" is-plain"}${phoneScene?"":" no-phone-scene"}" data-dy-stage="${esc(id)}"${accent?` style="--dy-tone:${esc(accent)}"`:""} aria-labelledby="dy-s-title">
    <div class="dy-s-head">${crumbHTML({route:"/dykking",label:"Dykking"})}<h1 id="dy-s-title">${esc(title)}</h1>${lead?`<p class="dy-s-lead">${esc(lead)}</p>`:""}${actions}</div>
    <div class="dy-s-body">
      ${tabs.length>1?`<div class="dy-tabs" role="tablist" aria-label="Delene av ${esc(title)}">${tabs.map(item=>`<button type="button" role="tab" id="dy-tab-${esc(id)}-${esc(item.id)}" aria-controls="dy-panel-${esc(id)}-${esc(item.id)}" aria-selected="${item.id===on}" tabindex="${item.id===on?0:-1}" data-dy-tab="${esc(item.id)}">${esc(item.label)}</button>`).join("")}</div>`:""}
      ${list}${tabs.map(item=>panel(item,"panel",item.html||"","dy-s-panel")).join("")}
    </div>
    ${scene?`<div class="dy-s-scene">${scene}</div>`:""}
    ${railHTML(id)}
  </section>${tabs.filter(item=>item.below).map(item=>panel(item,"below",item.below,"dy-s-below")).join("")}`;
}

/** Makes the tabs of stageHTML work: clicks, arrow keys, ?del= and the tab from last time.
 *  `del` may name a tab or a piece inside one. Returns {tab,select(id),destroy()}. onChange(id) runs at once and on every change. */
export function bindTabs(root,{del="",remember=true,onChange=()=>{}}={}){
  const stage=root.querySelector("[data-dy-stage]"),page=stage?.dataset.dyStage,buttons=[...root.querySelectorAll("[data-dy-tab]")];
  const ids=buttons.map(button=>button.dataset.dyTab),key=`folknet:dykking:tab:${page}`;
  const stored=()=>{if(!remember)return "";try{return localStorage.getItem(key)}catch{return ""}};
  const piece=/^[a-z][a-z0-9-]*$/.test(del)&&!ids.includes(del)?root.querySelector(`#dy-${page}-${del}, #dy-t-${del}, [data-ov="${del}"]`):null;
  const wanted=ids.includes(del)?del:piece?.closest("[data-dy-of]")?.dataset.dyOf||stored();
  let current="";
  const select=(id,{user=false,focus=false}={})=>{
    if(!ids.includes(id))return;
    current=id;
    for(const button of buttons){const on=button.dataset.dyTab===id;button.setAttribute("aria-selected",String(on));button.tabIndex=on?0:-1;if(on&&focus)button.focus()}
    for(const part of root.querySelectorAll("[data-dy-of]"))part.hidden=part.dataset.dyOf!==id;
    if(user){
      try{localStorage.setItem(key,id)}catch{}
      globalThis.history?.replaceState(history.state,"",`#/dykking/${page}?del=${id}`);
      noteVisit(page,id,buttons[ids.indexOf(id)].textContent);
    }
    onChange(id);
  };
  const click=event=>{const button=event.target.closest?.("[data-dy-tab]");if(button)select(button.dataset.dyTab,{user:true})};
  const keys=event=>{
    const at=buttons.indexOf(event.target),next={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:buttons.length-1}[event.key];
    if(at<0||next===undefined)return;
    event.preventDefault();select(ids[(next+ids.length)%ids.length],{user:true,focus:true});
  };
  root.addEventListener("click",click);root.addEventListener("keydown",keys);
  select(ids.includes(wanted)?wanted:buttons.find(button=>button.getAttribute("aria-selected")==="true")?.dataset.dyTab);
  return {get tab(){return current},select:id=>select(id,{user:true}),destroy(){root.removeEventListener("click",click);root.removeEventListener("keydown",keys)}};
}

/** The frame of a page. `body` and `stage` are trusted HTML written in the code.
 *  A `stage` from stageHTML holds the heading and the row of pages, and follows light mode below it.
 *  An older `stage` or none keeps the page dark, with the row at the top. */
export function partHTML({id,title,lead,body,stage=""}){
  const fresh=stage.includes("data-dy-stage");
  return `<main class="dy dy-page dy-page-${esc(id)}${stage&&!fresh?" has-stage":""}${fresh?" is-new":""}" id="main" tabindex="-1" lang="nb" style="--dy-tone:${sectionOf(id)?.accent||"#ffb35c"}">
    ${fresh?"":railHTML(id)}
    ${stage||`<header class="dy-page-top"><h1>${esc(title)}</h1><p>${esc(lead)}</p></header>`}
    <div class="dy-page-body">${body}</div>
    ${nextHTML(id)}
    <p class="dy-page-note">${PART_NOTE}</p>
  </main>`;
}

/** A drawing with points. `svg` holds elements marked data-part="id"; each point is
 *  {id,name,text,x,y} with x and y in per cent of the drawing. */
export function figureHTML({id,label,svg,points}){
  return `<section class="dy-figure" data-dy-figure="${esc(id)}" aria-label="${esc(label)}">
    <div class="dy-drawing">${svg}
      ${points.map((point,i)=>`<button type="button" class="dy-point" style="left:${point.x}%;top:${point.y}%" data-dy-point="${esc(point.id)}" aria-pressed="false" aria-label="${esc(point.name)}"><span>${i+1}</span></button>`).join("")}</div>
    <div class="dy-explain" aria-live="polite"></div>
  </section>`;
}
/** Arrow keys move between points. Returns {select,destroy}. onSelect gets the point, for the drawing's own movement. */
export function mountFigure(root,id,points,{start=points[0]?.id,onSelect=()=>{}}={}){
  const figure=root.querySelector(`[data-dy-figure="${id}"]`),box=figure.querySelector(".dy-explain"),buttons=[...figure.querySelectorAll("[data-dy-point]")];
  const select=wanted=>{
    const point=points.find(item=>item.id===wanted);
    if(!point)return;
    for(const button of buttons){const on=button.dataset.dyPoint===wanted;button.setAttribute("aria-pressed",String(on));button.tabIndex=on?0:-1}
    for(const part of figure.querySelectorAll("[data-part]"))part.classList.toggle("is-on",part.dataset.part===wanted);
    box.innerHTML=`<h3>${esc(point.name)}</h3><p>${esc(point.text)}</p>`;
    onSelect(point);
  };
  const click=event=>{const button=event.target.closest?.("[data-dy-point]");if(button)select(button.dataset.dyPoint)};
  const keys=event=>{
    const at=buttons.indexOf(event.target),step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
    if(at<0||!step)return;
    event.preventDefault();
    const next=buttons[(at+step+buttons.length)%buttons.length];next.focus();select(next.dataset.dyPoint);
  };
  figure.addEventListener("click",click);figure.addEventListener("keydown",keys);
  if(start)select(start);
  return {select,destroy(){figure.removeEventListener("click",click);figure.removeEventListener("keydown",keys)}};
}

export const reducedMotion=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
/** Calls draw(seconds,delta) each frame while the element is on screen and the tab is shown.
 *  With reduced motion it draws `still` seconds once. Returns {stop,setPaused,redraw}. */
export function animate(element,draw,{still=0}={}){
  const calm=reducedMotion();
  let frame=0,last=0,time=still,visible=false,paused=false;
  const tick=now=>{
    frame=0;
    const delta=last?Math.min(.05,(now-last)/1000):0;last=now;time+=delta;draw(time,delta);queue();
  };
  const queue=()=>{if(!calm&&visible&&!paused&&!document.hidden&&!frame)frame=requestAnimationFrame(tick)};
  const wake=()=>{last=0;queue()};
  const watcher=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;wake()});
  watcher.observe(element);document.addEventListener("visibilitychange",wake);draw(time,0);
  return {
    stop(){watcher.disconnect();document.removeEventListener("visibilitychange",wake);cancelAnimationFrame(frame);visible=false},
    setPaused(value){paused=value;if(paused){cancelAnimationFrame(frame);frame=0}else wake()},
    redraw(){draw(time,0)}
  };
}
