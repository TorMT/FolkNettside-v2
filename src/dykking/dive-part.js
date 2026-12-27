// Shared by the pages under #/dykking: the frame, drawings with points to press, and animation.
import {DIVE_SECTIONS} from "./dykking-sections.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {progressOf} from "./portal-progress.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {nextHTML} from "./portal-links.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
export const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export const num=(value,digits=0)=>Number(value).toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});

export const PART_NOTE="Siden er laget for repetisjon og erstatter ikke kurs eller instruktør. Følg det du har lært, og dykk innenfor sertifikatet ditt.";
/** The line of depths at the top of every page: where the reader is among the parts. `current` is a part's id or page name. */
export function railHTML(current){
  const at=current?DIVE_SECTIONS.findIndex(item=>item.id===current||item.part===current):-1;
  const progress=progressOf();
  return `<nav class="dy-rail" aria-label="Delene i Dykking, etter dybde">
    <a class="dy-rail-home" href="#/dykking">Dykking</a>
    <ol>${DIVE_SECTIONS.map((item,i)=>`<li class="${i===at?"is-here":i<at?"is-over":""}${progress[item.id]?.done?" is-done":""}"><a href="#${item.route}"${i===at?' aria-current="page"':""}><b>${item.depth} m</b><span>${esc(item.short)}</span>${progress[item.id]?.done?`<i class="dy-rail-note">, ${esc(progress[item.id].text)}</i>`:""}</a></li>`).join("")}</ol>
  </nav>`;
}

/** The frame of a page. `body` and `stage` are trusted HTML written in the code.
 *  A `stage` is a full-width scene at the top, and holds the heading itself. */
export function partHTML({id,title,lead,body,stage=""}){
  return `<main class="dy dy-page dy-page-${esc(id)}${stage?" has-stage":""}" id="main" tabindex="-1" lang="nb">
    ${railHTML(id)}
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
