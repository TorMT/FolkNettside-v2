// The front page: one of the finished 3D models fills the page, and the menus lie over it.
// sceneRotation() decides which models take part (docs/CLAUDE_3D_BUILDS.md).
import {projectScene,sceneRotation} from "../projects/scene-config.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {projectStatus} from "../components/project-card.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {latestUpdates,shortDate} from "./updates.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {changeTogether} from "../shell/transitions.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const arrow=path=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const pad=value=>String(value).padStart(2,"0");
export const localDay=date=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;

/** A new model every day, the same one all day. */
export function modelOfTheDay(count,date=new Date()){
  if(count<1)return -1;
  return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/864e5)%count;
}

// The show, in seconds: the model stands whole, comes apart, lies open, goes together again and gives way to the next.
// opening: how long the model takes to come apart (openingTime of the engine); it goes together in 70 % of that.
const WHOLE=1.8,LIE=2.8,REST=1.2,OPENING=5.2;
export const showSeconds=(opening=OPENING)=>WHOLE+opening+LIE+opening*.7+REST;
// An even pace with a soft start and end.
const SOFT=.16,ease=x=>x<=0?0:x>=1?1:x<SOFT?x*x/(2*SOFT*(1-SOFT)):x>1-SOFT?1-(1-x)**2/(2*SOFT*(1-SOFT)):(x-SOFT/2)/(1-SOFT);
/** How far apart the model is, 0 to 1, this many seconds into the show. */
export function showAt(seconds,opening=OPENING){
  if(seconds<WHOLE+opening+LIE)return ease((seconds-WHOLE)/opening);
  return 1-ease((seconds-WHOLE-opening-LIE)/(opening*.7));
}

export function homePageHTML({areas=[]}={}){
  return `<main class="home" id="main" tabindex="-1" data-home>
    <div class="ps-stage home-stage" data-home-stage aria-hidden="true"><span class="ps-glow"></span><img class="ps-poster" data-home-poster alt="" hidden></div>
    <div class="home-intro"><h1>Marin teknikk, fra beregning til bygg</h1><p class="home-lead" data-home-lead></p>
      <a class="home-open" data-home-open href="#/projects">Se prosjektet</a></div>
    <nav class="home-areas" aria-label="Områder">${areas.map(item=>`<a href="#${esc(item.route)}">${esc(item.label)}</a>`).join("")}</nav>
    <div class="home-model" data-home-model hidden>
      <button type="button" data-home-step="-1" aria-label="Forrige modell">${arrow("M15 5l-7 7 7 7")}</button>
      <button type="button" data-home-step="1" aria-label="Neste modell">${arrow("M9 5l7 7-7 7")}</button>
      <button type="button" data-home-pause aria-label="Stopp bevegelsen" hidden></button>
      <p data-home-live><a data-home-link href="#/projects"><strong data-home-name></strong><span data-home-status></span></a></p>
    </div>
    <section class="home-updates" data-home-updates aria-labelledby="home-updates-title" hidden><h2 id="home-updates-title">Sist oppdatert</h2><ul></ul></section>
  </main>`;
}

export function updatesHTML(items,today){
  return items.map(item=>`<li><a href="#${esc(item.route)}"><strong>${esc(item.title)}</strong><time datetime="${esc(item.date)}">${esc(shortDate(item.date,today))}</time><span>${esc(item.text)}</span></a></li>`).join("");
}

export function mountHome(root,{projects=[],updates=Promise.resolve([]),allows=()=>true,date=new Date()}={}){
  const page=root.querySelector("[data-home]");
  if(!page)return ()=>{};
  const $=name=>page.querySelector(`[data-home-${name}]`),stage=$("stage"),poster=$("poster"),models=sceneRotation(projects);
  const reduced=document.documentElement.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index=modelOfTheDay(models.length,date),engine=null,canvas=null,turn=0,disposed=false,noWebGL=false,ticking=0,seconds=0,opening=OPENING,paused=false,held=false;

  // The model keeps above the box of updates, which reaches in under it.
  const underUpdates=()=>{const box=$("updates");return box.hidden?0:Math.max(0,stage.getBoundingClientRect().bottom-box.getBoundingClientRect().top)};
  const pause=$("pause"),live=$("live"),saves=navigator.connection?.saveData;
  // Someone about to follow a link keeps the project it leads to.
  const aiming=()=>[$("open"),$("link")].some(link=>link.matches(":hover")||link===document.activeElement);
  function stopShow(){cancelAnimationFrame(ticking);ticking=0}
  function runShow(){
    let last=0;
    const tick=now=>{
      if(disposed||!engine){ticking=0;return}
      ticking=requestAnimationFrame(tick);
      const by=last?Math.min(.1,(now-last)/1000):0;last=now;
      if(paused||held)return;
      if(seconds+by>=showSeconds(opening)){
        if(aiming())return;
        seconds=0;
        if(models.length>1&&!saves){live.removeAttribute("aria-live");step(1);return}
      }
      seconds+=by;
      // Known when the plan has come; the pace is not changed on the way.
      if(seconds<WHOLE)opening=engine.openingTime();
      engine.explode(showAt(seconds,opening));
    };
    stopShow();ticking=requestAnimationFrame(tick);
  }
  function setPaused(on){
    paused=on;pause.innerHTML=arrow(on?"M8 5.5v13l10.5-6.5z":"M9 6v12M15 6v12");
    pause.setAttribute("aria-label",on?"Start bevegelsen":"Stopp bevegelsen");
  }
  setPaused(false);
  pause.addEventListener("click",()=>setPaused(!paused));

  // The arrows count at once; what is shown changes in one movement.
  function step(by){
    index=(index+by+models.length)%models.length;
    changeTogether(()=>disposed?null:Promise.race([show(index),new Promise(resolve=>setTimeout(resolve,120))]),by<0?"model-prev":"model-next");
  }
  function show(next){
    index=(next+models.length)%models.length;
    const project=models[index],scene=projectScene(project),mine=++turn;
    stopShow();seconds=0;engine?.dispose();engine=null;canvas?.remove();canvas=null;
    page.classList.remove("has-3d");
    page.style.setProperty("--ps-accent",scene.accent);page.style.setProperty("--ps-ground",scene.background);
    poster.hidden=!scene.poster;
    if(scene.poster)poster.src=scene.poster;
    poster.style.setProperty("--ps-scale",scene.view.scale);poster.style.setProperty("--ps-scale-mobile",scene.view.mobileScale);
    $("lead").textContent=scene.lead||project.summary;
    $("name").textContent=project.shortTitle||project.title;
    $("status").textContent=projectStatus(project).label;
    $("open").href=$("link").href="#/projects/"+encodeURIComponent(project.slug);
    const ready=scene.poster?poster.decode?.().catch(()=>{}):null;
    if(noWebGL)return ready;
    const target=canvas=document.createElement("canvas");
    target.className="ps-canvas";stage.append(target);
    import("../projects/scene-engine.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4").then(module=>mine===turn&&!disposed?module.createProjectScene(target,scene,{reduced,assembly:true,whole:true,
      free:narrow=>narrow?{left:8,right:8,top:8,bottom:8}:{left:target.clientWidth*.42,right:target.clientWidth*.16,top:76,bottom:Math.max(target.clientHeight*.1,underUpdates()+12)},
      offset:narrow=>narrow?{x:0,y:0}:{x:.1,y:0}}):null).then(created=>{
      if(!created)return;
      if(mine!==turn||disposed){created.dispose();return}
      engine=created;target.sceneEngine=created;page.classList.add("has-3d");
      if(!reduced){pause.hidden=false;created.prepare();runShow()}
    }).catch(error=>{
      if(mine!==turn||disposed)return;
      // The picture of the same model stays. Do not try again for the next one without WebGL.
      noWebGL=/webgl/i.test(String(error?.message||error));
      console.warn("3D scene unavailable",error);
    });
    return ready;
  }
  if(models.length){
    show(index);
    $("model").hidden=false;
    const steps=[...page.querySelectorAll("[data-home-step]")];
    for(const button of steps){button.hidden=models.length<2;button.addEventListener("click",()=>{live.setAttribute("aria-live","polite");step(Number(button.dataset.homeStep))})}
  }
  const place=event=>{const box=stage.getBoundingClientRect();return [(event.clientX-box.left)/box.width*2-1,(event.clientY-box.top)/box.height*2-1]};
  page.addEventListener("pointermove",event=>{if(event.pointerType==="mouse")engine?.look(...place(event))});
  stage.addEventListener("pointerdown",event=>{if(event.button||!engine)return;held=true;engine.grab(event.clientX,event.clientY);stage.setPointerCapture?.(event.pointerId)});
  stage.addEventListener("pointermove",event=>engine?.drag(event.clientX,event.clientY));
  for(const type of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(type,()=>{held=false;engine?.release()});

  Promise.resolve(updates).then(list=>{
    if(disposed)return;
    const items=latestUpdates({projects,updates:list,allows}),box=$("updates");
    box.querySelector("ul").innerHTML=updatesHTML(items,localDay(date));
    box.hidden=!items.length;
  });
  return ()=>{disposed=true;turn++;stopShow();engine?.dispose();engine=null};
}
