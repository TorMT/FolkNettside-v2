// The frame Oppsett and Vedlikehold share: the guides are tabs, the steps are read to the left and one scene
// to the right (on top on phones) follows the step in the middle of the screen.
import {partHTML,stageHTML,bindTabs,esc,reducedMotion} from "./dive-part.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {loadThree} from "./dykker3d.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {createMontering} from "./montering.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {loadBruk} from "./oppsett-bruk.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

export const modelURL=name=>new URL(`../../assets/models/${name}.glb`,import.meta.url).href;
export const posterURL=name=>`./assets/scenes/${name}.webp`;

/** What a tab holds: `main` beside the scene, `end` in full width under it.
 *  A guide with `custom` has a view of its own in place of the steps. */
const partsOf=(guide,render)=>guide.custom?{main:guide.custom.html(),end:guide.custom.endHTML()}:render(guide);

export function guidePageHTML({id,title,lead,actions="",notes,guides,guide,render}){
  const now=partsOf(guide,render);
  const scene=`<div class="dy-oppsett-view" data-view${guide.custom?" hidden":""}>
      <div class="dy-oppsett-stage" data-stage>
        <img data-poster alt="" src="${posterURL(guide.poster||guide.model)}">
        <canvas tabindex="0" role="img" aria-label="3D-bilde av steget. Dra eller bruk piltastene for å snu."></canvas>
        <div class="dy-oppsett-tags" data-tags aria-hidden="true"></div>
        <div class="dy-oppsett-art" data-art hidden></div>
        <p class="dy-oppsett-status" data-status role="status"></p>
      </div>
      <div class="dy-oppsett-controls">
        <p data-where aria-live="polite"></p>
        <span class="dy-oppsett-progress" aria-hidden="true"><i data-progress></i></span>
        <button type="button" class="dy-button" data-prev>Forrige</button>
        <button type="button" class="dy-button" data-again>Spill om igjen</button>
        <button type="button" class="dy-button" data-next>Neste</button>
      </div>
    </div>
    <div class="dy-oppsett-view" data-custom${guide.custom?"":" hidden"}>${guide.custom?guide.custom.viewHTML():""}</div>`;
  return partHTML({id,title,lead,body:"",stage:stageHTML({id,title,lead,scene,tab:guide.id,
    actions:`${actions}<p class="dy-oppsett-notes">${notes.map(esc).join(" ")}</p>`,
    tabs:guides.map(item=>({id:item.id,label:item.name,html:item===guide?now.main:"",
      below:`<div class="dy-oppsett-more" data-more="${item.id}">${item===guide?now.end:""}</div>`}))})});
}

/** Returns the cleanup. `onRender` runs after a guide is written out; `onClick(button,{choose,guide})` and
 *  `onChange(event)` get what the frame does not handle itself. */
export function mountGuidePage(root,{id,del="",guides,guideOf,render,onRender=()=>{},onClick=()=>{},onChange=()=>{}}){
  const page=root.querySelector(".dy-page");
  const one=name=>page.querySelector(`[data-${name}]`);
  const stage=one("stage"),view=one("view"),custom=one("custom");
  let guide=guideOf(del),steps=[],holder=null,at=-1,engine=null,key=null,run=0,frame=0,drag=null,leave=null;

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
    if(want===key){
      if(key.startsWith("model:"))engine?.show(step);
      // Two steps after each other with only a picture: each has its own.
      else if(!want)one("poster").src=step.poster||posterURL(guide.poster||step.model||guide.model);
      return;
    }
    const had=Boolean(engine);
    drop();key=want;
    const mine=run,status=one("status"),poster=one("poster");
    poster.hidden=false;poster.src=step.poster||posterURL(guide.poster||step.model||guide.model);
    status.textContent="";
    if(!want)return;
    status.textContent="Laster 3D-modellen …";
    try{
      const [kind,name]=want.split(":");
      const T=await loadThree();
      if(mine!==run)return;
      // A canvas whose context has been given up cannot be used again.
      const canvas=had||stage.dataset.used?freshCanvas():stage.querySelector("canvas");
      stage.dataset.used="1";
      let made;
      if(kind==="bruk"){
        const create=await loadBruk();
        made=await create(T,canvas,name);
      }else made=createMontering(T,canvas,{url:name.split("+").map(modelURL),labels:one("tags")});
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
    for(const article of holder.querySelectorAll("[data-step]")){
      const n=Number(article.dataset.step);
      article.classList.toggle("is-now",n===index);article.classList.toggle("is-past",n<index);
    }
    const art=one("art");
    art.hidden=!step.art;art.innerHTML=step.art||"";
    // The sea pictures fill their frame and fade out at the edges; the models stand free on the black.
    stage.classList.toggle("is-picture",step.bruk!==undefined&&!step.art);
    stage.classList.toggle("is-art",Boolean(step.art));
    one("where").textContent=`${index+1} av ${steps.length}: ${step.short||step.name}`;
    one("progress").style.width=`${(index+1)/steps.length*100}%`;
    one("prev").disabled=index===0;one("next").disabled=index===steps.length-1;
    one("again").disabled=!wanted(step).startsWith("model:");
    scene(step);
  }
  const phone=()=>matchMedia("(max-width: 860px)").matches;
  // The step being read is the last one that has passed this line.
  const readLine=()=>innerHeight*(phone()?.74:.52);
  const follow=()=>{
    frame=0;
    if(!steps.length)return;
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
  /** Writes out one guide in its own tab. Only that tab holds anything. */
  function choose(next){
    guide=next;steps=guide.custom?[]:guide.steps;at=-1;
    leave?.();leave=null;
    if(guide.custom)drop();
    for(const other of guides){
      page.querySelector(`#dy-panel-${id}-${other.id}`).innerHTML="";
      page.querySelector(`[data-more="${other.id}"]`).innerHTML="";
    }
    holder=page.querySelector(`#dy-panel-${id}-${guide.id}`);
    const now=partsOf(guide,render);
    holder.innerHTML=now.main;page.querySelector(`[data-more="${guide.id}"]`).innerHTML=now.end;
    view.hidden=Boolean(guide.custom);custom.hidden=!guide.custom;
    custom.innerHTML=guide.custom?guide.custom.viewHTML():"";
    if(guide.custom)leave=guide.custom.mount(page);
    onRender(page,guide);
    follow();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button||button.dataset.dyTab)return;
    if(button.hasAttribute("data-prev"))jump(at-1);
    else if(button.hasAttribute("data-next"))jump(at+1);
    else if(button.hasAttribute("data-again"))engine?.replay?.();
    else if(button.dataset.show!==undefined){
      const index=Number(button.closest("[data-step]").dataset.step),same=index===at;
      jump(index);if(same)engine?.replay?.();
    }else onClick(button,{page,choose,guide,go});
  };
  const down=event=>{
    // The dry suit scenes handle dragging and arrow keys themselves.
    if(event.button||!key?.startsWith("model:")||!engine||!stage.contains(event.target)||!event.target.closest?.("canvas"))return;
    drag={x:event.clientX,y:event.clientY};event.target.setPointerCapture?.(event.pointerId);
  };
  const move=event=>{
    if(!drag)return;
    engine.turn(event.clientX-drag.x,event.pointerType==="touch"?0:event.clientY-drag.y);
    drag={x:event.clientX,y:event.clientY};
  };
  const up=()=>{drag=null};
  const keys=event=>{
    if(!stage.contains(event.target)||!event.target.matches?.("canvas")||!key?.startsWith("model:"))return;
    const turn={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[event.key];
    if(turn){event.preventDefault();engine?.turn?.(...turn)}
  };
  const resize=()=>{engine?.resize?.();queue()};
  const events={click,change:onChange,pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,keydown:keys};
  for(const [name,handler] of Object.entries(events))page.addEventListener(name,handler);
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",resize);
  const sizes=globalThis.ResizeObserver?new ResizeObserver(()=>engine?.resize?.()):null;
  sizes?.observe(stage);
  const tabs=bindTabs(root,{del:del.startsWith(`${guide.id}-`)?guide.id:del,onChange:chosen=>choose(!steps.length&&chosen===guide.id?guide:guideOf(chosen))});
  return ()=>{
    tabs.destroy();leave?.();drop();sizes?.disconnect();cancelAnimationFrame(frame);
    removeEventListener("scroll",queue);removeEventListener("resize",resize);
    for(const [name,handler] of Object.entries(events))page.removeEventListener(name,handler);
  };
}
