// Animated drills for the training sessions: mountDrills(root) fills every [data-dy-drill] with a scene,
// a row of steps and controls. The drills themselves are pure and live in the other driller files.
import {animate,reducedMotion,esc} from "./dive-part.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {compile,stateAt,moveSeconds,ease,water,bed,n1} from "./driller-core.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {gass} from "./driller-gass.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {smb} from "./driller-smb.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {maske} from "./driller-maske.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {pust,linje,stjerne,trim,flutter,frosk,ventil} from "./driller-andre.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {fristrom,vestfyll} from "./driller-noed.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {REDNING} from "./driller-redning.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {LEDELSE} from "./driller-ledelse.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

export const DRILLS=[pust,linje,smb,stjerne,trim,flutter,frosk,ventil,maske,gass,fristrom,vestfyll,...REDNING,...LEDELSE].map(drill=>({...drill,
  variants:(drill.variants||[{id:"riktig",name:"Riktig",base:drill.base,steps:drill.steps}])
    .map(v=>({id:v.id,name:v.name,steps:compile(v.base,v.steps)}))}));
/** Which drills each session shows, in tab order. */
export const SESSION_DRILLS={pust:["pust"],"opp-ned":["linje","smb"],balanse:["stjerne"],trim:["trim"],flutter:["flutter"],
  frosk:["frosk"],grunnferdigheter:["ventil","maske","gassdeling","fristrom","vestfyll"],gass:["gassdeling","ventil"]};
const drillOf=id=>DRILLS.find(d=>d.id===id);
/** A session, one drill, or the list "a,b" from data-dy-drills. */
const drillsFor=id=>(SESSION_DRILLS[id]||id.split(",").filter(drillOf)).map(drillOf);

/** Drills that can also be shown in 3D. The code for it, and three.js, is fetched when one comes into view. */
export const HAS_3D=["gassdeling","maske","ventil","smb","frosk","flutter","trim","stjerne","pust","linje","fristrom","vestfyll",...REDNING.map(d=>d.id),"kompass","sok","beredskap","lag"];
let prefer3d=true,broken3d=false;
const webgl=()=>!broken3d&&typeof globalThis.WebGLRenderingContext==="function";

const FADE=.45;
/** The timeline of one drill variant: which step, how far into it, and whether it moves on by itself. */
export function createTimeline(steps){
  let index=0,time=0,playing=true,fade=1,from=steps[0].end,step=steps[0];
  const state=()=>stateAt(step,time/moveSeconds(step),from);
  const move=(to,whole)=>{
    const now=state(),next=(to+steps.length)%steps.length;
    index=next;from=now;time=0;
    // Going on by one plays the whole movement; a jump eases straight to where the step ends.
    step=whole?steps[next]:{...steps[next],keys:[steps[next].end],move:1.2};
  };
  return {
    get index(){return index},get fade(){return fade},
    get settled(){return time>=moveSeconds(step)&&fade>=1},
    state,
    select(to){move(to,(to+steps.length)%steps.length===index+1);return index},
    next(){
      // From the last step back to the first the picture dips, because the drill starts over.
      if(index===steps.length-1){index=0;step=steps[0];from=step.end;time=moveSeconds(step);fade=0}
      else move(index+1,true);
      return index;
    },
    setPlaying(value){playing=value},
    /** Stands still a fraction u into one step. */
    seek(to,u){index=to;step=steps[to];from=steps[(to+steps.length-1)%steps.length].end;time=u*moveSeconds(step);fade=1},
    finish(){time=moveSeconds(step);fade=1},
    advance(delta){
      time+=delta;fade=Math.min(1,fade+delta/FADE);
      if(playing&&time>=moveSeconds(step)+step.hold){this.next();return true}
      return false;
    },
  };
}

// ---- Bubbles and silt ----
export function createParticles(surface){
  let list=[];const owed=new Map();let seed=1;
  const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  return {
    step(delta,emitters,drift=0){
      for(const e of emitters){
        let n=(owed.get(e.id)||0)+e.rate*delta;
        for(;n>=1;n--)list.push({x:e.x+(random()-.5)*8,y:e.y+(random()-.5)*6,r:e.size*(.45+random()*.75),age:0,silt:e.kind==="silt",stop:e.stop,p:random()*6});
        owed.set(e.id,n);
      }
      for(const b of list){
        b.age+=delta;
        if(b.silt){b.x-=(drift+8)*delta;b.y-=(16-b.age*3)*delta;b.r+=11*delta}
        else {b.y-=(72+b.r*7)*delta;b.x+=Math.sin(b.age*5+b.p)*14*delta-drift*delta*.6;b.r+=delta*.7}
      }
      list=list.filter(b=>b.silt?b.age<5:b.age<3.4&&b.y>surface&&!(b.stop&&b.y<b.stop)).slice(-260);
    },
    svg(){return list.map(b=>b.silt
      ?`<circle cx="${n1(b.x)}" cy="${n1(b.y)}" r="${n1(b.r)}" fill="#a3967a" opacity="${n1(Math.max(0,.45*(1-b.age/5))*100)/100}"/>`
      :`<circle cx="${n1(b.x)}" cy="${n1(b.y)}" r="${n1(b.r)}" fill="#eaf9ff" fill-opacity=".22" stroke="#eaf9ff" stroke-opacity=".85" stroke-width="1.6"/>`).join("")},
    clear(){list=[];owed.clear()},
    get size(){return list.length},
  };
}

let serial=0;
/** The whole picture for one moment. `height` is the picture's height over its width. */
export function sceneSVG(drill,state,{clock=0,narrow=false,uid="dy-dr",step=0,ratio=narrow?1:.625,particles="",walk=0,fade=1,ring=true}={}){
  const out=drill.draw(state,{clock,narrow,uid}),cam={...out.cam};
  // SMB gives the middle of the picture, the others its top corner.
  if(cam.cx!==undefined){cam.x=cam.cx-cam.w/2;cam.y=cam.cy-cam.w*ratio/2}
  cam.h=cam.w*ratio;
  const focus=ring&&out.focus?.[step];
  const halo=focus?`<g fill="none" stroke="#ffb35c" stroke-linecap="round"><circle cx="${n1(focus[0])}" cy="${n1(focus[1])}" r="${n1(focus[2]*(1+Math.sin(clock*2.4)*.035))}" stroke-width="${n1(cam.w/190)}" opacity="${n1((.78+Math.sin(clock*2.4)*.16)*100)/100}"/></g>`:"";
  const stops=[["#1a7d9c",0],["#0d5472",.3],["#08324a",.68],["#051c2c",1]];
  const defs=`<defs><linearGradient id="${uid}-water" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${n1(drill.open?drill.surface:cam.y)}" y2="${n1(drill.open?drill.surface+1400:cam.y+cam.h*1.05)}">${stops.map(([c,o])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient><linearGradient id="${uid}-ray" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cdf3ff" stop-opacity=".16"/><stop offset="1" stop-color="#cdf3ff" stop-opacity="0"/></linearGradient></defs>`;
  const view=`${n1(cam.x)} ${n1(cam.y)} ${n1(cam.w)} ${n1(cam.h)}`;
  const floor=drill.floor>1000?"":bed(cam,clock,drill.floor,walk);
  const top=drill.open?drill.surface:cam.y-500;
  return {view,hud:out.hud,out,
    body:defs+water(cam,clock,{surface:top,uid})+floor+out.svg+particles+halo+
      (fade<1?`<rect x="${n1(cam.x-5)}" y="${n1(cam.y-5)}" width="${n1(cam.w+10)}" height="${n1(cam.h+10)}" fill="#08324a" opacity="${n1((1-ease(fade))*100)/100}"/>`:"")};
}

// ---- Markup ----
const sceneMarkup=(drill,variant,uid)=>{
  const scene=sceneSVG(drill,variant.steps[0].end,{uid});
  return `<svg viewBox="${scene.view}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${scene.body}</svg><p class="dy-driller-hud">${esc(scene.hud)}</p>`;
};
const stepText=step=>`<p><strong>${esc(step.gjor)}</strong></p><p>${esc(step.skjer)}</p>`;
function playerHTML(drill,variant,uid,playing){
  const mode=HAS_3D.includes(drill.id)&&webgl()?`<div class="dy-driller-mode" role="group" aria-label="Visning">${[["3d","3D"],["2d","Tegning"]].map(([id,name])=>`<button type="button" data-dr-mode="${id}" aria-pressed="${(id==="3d")===prefer3d}">${name}</button>`).join("")}<span ${prefer3d?"":"hidden"}>Dra i bildet for å snu det.</span></div>`:"";
  return `${mode}<div class="dy-driller-stage" role="img" aria-label="Animasjon: ${esc(drill.title)}. Stegene står som tekst under.">${sceneMarkup(drill,variant,uid)}</div>
    ${drill.variants.length>1?`<div class="dy-driller-variants" role="group" aria-label="Utførelse">${drill.variants.map(v=>`<button type="button" data-dr-variant="${v.id}" aria-pressed="${v===variant}">${esc(v.name)}</button>`).join("")}</div>`:""}
    <ol class="dy-driller-steps">${variant.steps.map((s,i)=>`<li><button type="button" data-dr-step="${i}" ${i?"":'aria-current="step"'}><span>${i+1}</span> ${esc(s.name)}</button></li>`).join("")}</ol>
    <div class="dy-driller-text">${stepText(variant.steps[0])}</div>
    <div class="dy-driller-controls">
      <button type="button" data-dr="prev">Forrige</button>
      <button type="button" data-dr="play" class="dy-driller-play">${playing?"Pause":"Spill"}</button>
      <button type="button" data-dr="next">Neste</button>
      <span class="dy-driller-speed" role="group" aria-label="Fart"><button type="button" data-dr-speed="0.5" aria-pressed="false">0,5×</button><button type="button" data-dr-speed="1" aria-pressed="true">1×</button></span>
    </div>`;
}
/** The block for a session or a single drill, with a still picture of the first step. */
export function drillHTML(id,uid=`dy-dr${++serial}`){
  const list=drillsFor(id);
  if(!list.length)return "";
  const tabs=list.length>1?`<div class="dy-driller-tabs" role="group" aria-label="Velg øvelse">${list.map((d,i)=>`<button type="button" data-dr-tab="${d.id}" aria-pressed="${!i}">${esc(d.title)}</button>`).join("")}</div>`:`<h3 class="dy-driller-title">${esc(list[0].title)}</h3>`;
  return `<div class="dy-driller">${tabs}<div class="dy-driller-player" data-dr-drill="${list[0].id}">${playerHTML(list[0],list[0].variants[0],uid,!reducedMotion())}</div></div>`;
}

// ---- Running ----
function mountPlayer(host){
  const uid=`dy-dr${++serial}`,calm=reducedMotion(),id=host.dataset.dyDrills||host.dataset.dyDrill;
  host.innerHTML=drillHTML(id,uid);
  const player=host.querySelector(".dy-driller-player");
  if(!player)return ()=>{};
  let drill,variant,line,view=null,canvas=null,watcher=null,resizer=null,visible=false,loading=0,particles,anim,speed=1,clock=0,walk=0,paused=calm,stage,svg,hud,text,buttons,play,narrow=false,ratio=.625,width=-1;

  const measure=()=>{
    // A closed session has no width yet; the window says which camera it will need.
    const w=stage.clientWidth||Math.min(globalThis.innerWidth||900,900);
    if(w===width)return;
    width=w;narrow=w<560;ratio=narrow?1:.625;
  };
  const render=(delta=0)=>{
    if(view){
      const state=line.state();
      // Standing still, the picture gets the bubbles it would have had.
      const pose=!delta&&paused&&line.settled?view.still(state,clock,line.index):view.render(state,{clock,delta,index:line.index});
      if(pose&&hud.textContent!==pose.hud)hud.textContent=pose.hud;
      return;
    }
    measure();
    const scene=sceneSVG(drill,line.state(),{clock,narrow,ratio,uid,step:line.index,particles:particles.svg(),walk,fade:line.fade});
    svg.setAttribute("viewBox",scene.view);svg.innerHTML=scene.body;
    if(hud.textContent!==scene.hud)hud.textContent=scene.hud;
    return scene;
  };
  const showStep=()=>{
    buttons.forEach((b,i)=>i===line.index?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current"));
    text.innerHTML=stepText(variant.steps[line.index]);
  };
  // A still picture has a few bubbles in it too, as if it had run for a moment.
  const settle=()=>{
    line.finish();particles.clear();
    clock=1.6;
    if(view)return;
    for(let i=0;i<40;i++){const t=clock-2+i*.05;particles.step(.05,drill.draw(line.state(),{clock:t,narrow,uid}).emit||[])}
  };
  const frame=(_,delta)=>{
    const d=delta*speed;
    if(d){
      clock+=d;walk+=(drill.speed||0)*d;
      if(line.advance(d))showStep();
      if(!view){
        const out=drill.draw(line.state(),{clock,narrow,uid});
        particles.step(d,out.emit||[],drill.speed||0);
      }
    }
    // A redraw without time passing must not empty the 3D picture of its bubbles.
    if(view&&!d&&!(paused&&line.settled))view.render(line.state(),{clock,delta:0,index:line.index});
    else render(d);
    // Paused: finish the movement that was asked for, then stand still.
    if(paused&&line.settled)anim?.setPaused(true);
  };
  const setPaused=value=>{
    paused=value;line.setPlaying(!value);
    play.textContent=value?"Spill":"Pause";
    text.setAttribute("aria-live",value?"polite":"off");
    anim?.setPaused(value&&line.settled);
  };
  // ---- 3D ----
  // The same step goes on in the other picture, with its own movements.
  const retime=steps=>{
    const index=line.index;
    line=createTimeline(steps);line.setPlaying(!paused);
    if(index)line.seek(index,0);
    if(paused||calm)line.finish();
  };
  // Fixed angles, for a phone where a finger cannot tip the picture.
  const showViews=views=>{
    player.querySelector(".dy-driller-views")?.remove();
    if(!views)return;
    stage.insertAdjacentHTML("afterend",`<div class="dy-driller-views" role="group" aria-label="Se fra">${[{id:"",name:"Følg stegene"},...views].map(v=>`<button type="button" data-dr-view="${v.id}" aria-pressed="${!v.id}">${esc(v.name)}</button>`).join("")}</div>`);
  };
  const drop3d=()=>{
    loading++;
    player?.querySelector(".dy-driller-views")?.remove();
    resizer?.disconnect();resizer=null;
    const old=view;view=null;
    if(old){old.dispose();retime(variant.steps)}
    canvas?.remove();canvas=null;
    if(stage){delete stage.dataset.three;delete stage.dy3d}
  };
  const load3d=async()=>{
    if(view||canvas||!visible||!prefer3d||!HAS_3D.includes(drill.id)||!webgl())return;
    const turn=++loading,host3d=stage;
    canvas=Object.assign(document.createElement("canvas"),{tabIndex:0});
    canvas.setAttribute("aria-label",`${drill.title} i 3D. Piltastene snur bildet.`);
    stage.prepend(canvas);stage.dataset.three="loading";
    const fail=()=>{
      broken3d=true;drop3d();render();
      player.querySelector(".dy-driller-mode")?.remove();
    };
    try{
      const module=await import("./driller3d.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371");
      const made=await module.createView(canvas,drill.id,{lost:failed=>{
        if(failed){fail();anim?.setPaused(paused&&line.settled)}
        else {drop3d();render()}
      }});
      if(turn!==loading||host3d!==stage){made.dispose();return}
      view=made;view.claim();
      retime(module.compile3d(module.DRILLS_3D[drill.id],variant.steps,variant.id));
      showViews(module.DRILLS_3D[drill.id].views);
      stage.dataset.three="on";stage.setAttribute("role","group");
      view.onDrag=()=>{if(paused&&line.settled)view?.render(line.state(),{clock,delta:0,index:line.index})};
      resizer=new ResizeObserver(()=>{if(paused&&line.settled&&view)render()});resizer.observe(stage);
      // For screenshots: stand still a fraction u into a step.
      stage.dy3d={seek(index,u=1,at=1.6){setPaused(true);anim.setPaused(true);line.seek(index,u);clock=at;showStep();const pose=view.still(line.state(),clock,index);if(pose)hud.textContent=pose.hud},get view(){return view}};
      if(calm||paused){settle();render()}
    }catch(error){
      if(turn!==loading||host3d!==stage)return;
      console.warn("3D-drillen kunne ikke vises, så tegningen brukes.",error);
      fail();
    }
  };
  const start=(which,variantId)=>{
    anim?.stop();drop3d();watcher?.disconnect();
    drill=drillOf(which);variant=drill.variants.find(v=>v.id===variantId)||drill.variants[0];
    player.dataset.drDrill=drill.id;
    player.innerHTML=playerHTML(drill,variant,uid,!paused);
    stage=player.querySelector(".dy-driller-stage");svg=stage.querySelector("svg");hud=stage.querySelector("p");
    text=player.querySelector(".dy-driller-text");buttons=[...player.querySelectorAll("[data-dr-step]")];play=player.querySelector("[data-dr=play]");
    player.querySelector(`[data-dr-speed="${speed===1?1:.5}"]`).setAttribute("aria-pressed","true");
    player.querySelector(`[data-dr-speed="${speed===1?.5:1}"]`).setAttribute("aria-pressed","false");
    // A drill may put controls of its own in place of the steps.
    drill.extend?.(player,{go:i=>choose(()=>line.select(i))});
    line=createTimeline(variant.steps);particles=createParticles(drill.open?drill.surface:-1e4);clock=0;walk=0;width=-1;
    line.setPlaying(!paused);
    anim=animate(stage,frame);
    if(paused){settle();render();anim.setPaused(true)}
    // Nothing runs with reduced motion, so there is nothing to play or to slow down.
    if(calm){play.remove();player.querySelector(".dy-driller-speed")?.remove()}
    if(HAS_3D.includes(drill.id)&&typeof IntersectionObserver==="function"){
      watcher=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;if(visible)load3d()});
      watcher.observe(stage);
    }
  };
  const mode=three=>{
    prefer3d=three;
    for(const b of player.querySelectorAll("[data-dr-mode]"))b.setAttribute("aria-pressed",String((b.dataset.drMode==="3d")===three));
    player.querySelector(".dy-driller-mode span").hidden=!three;
    if(three)load3d();
    else {drop3d();if(paused||calm)settle();render();anim.setPaused(paused&&line.settled)}
  };
  const choose=run=>{
    run();showStep();
    if(calm){settle();render();return}
    if(paused){anim.setPaused(false)}
  };
  const click=event=>{
    const b=event.target.closest?.("button");
    if(!b||!host.contains(b))return;
    const d=b.dataset;
    if(d.drTab){for(const t of host.querySelectorAll("[data-dr-tab]"))t.setAttribute("aria-pressed",String(t===b));start(d.drTab)}
    else if(d.drMode)mode(d.drMode==="3d");
    else if(d.drView!==undefined){
      for(const o of player.querySelectorAll("[data-dr-view]"))o.setAttribute("aria-pressed",String(o===b));
      view?.setView(d.drView);
      if(paused&&line.settled)view?.render(line.state(),{clock,delta:0,index:line.index});
    }
    else if(d.drVariant){start(drill.id,d.drVariant);player.querySelector(`[data-dr-variant="${d.drVariant}"]`).focus()}
    else if(d.drStep!==undefined)choose(()=>line.select(Number(d.drStep)));
    else if(d.dr==="next")choose(()=>line.select(line.index+1));
    else if(d.dr==="prev")choose(()=>line.select(line.index-1));
    else if(d.dr==="play")setPaused(!paused);
    else if(d.drSpeed){speed=Number(d.drSpeed);for(const s of player.querySelectorAll("[data-dr-speed]"))s.setAttribute("aria-pressed",String(s===b))}
  };
  host.addEventListener("click",click);
  start(player.dataset.drDrill);
  return ()=>{anim?.stop();drop3d();watcher?.disconnect();host.removeEventListener("click",click);host.innerHTML=""};
}

function loadStyle(){
  const href="./assets/dykking-driller.css";
  if(!document.querySelector(`link[href="${href}"]`))document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href}));
}
export function mountDrills(root){
  const hosts=[...root.querySelectorAll("[data-dy-drill],[data-dy-drills]")];
  if(!hosts.length)return ()=>{};
  loadStyle();
  const stops=hosts.map(mountPlayer);
  return ()=>stops.forEach(stop=>stop());
}
