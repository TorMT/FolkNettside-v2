// The top of the equipment page: one piece of gear in 3D fills the background, with a line to every part.
// Uses the scene engine of the project pages. The page is complete without WebGL.
import {esc,reducedMotion} from "./dive-part.js";
import {GEAR_SCENES,gearScene} from "./gear-scenes.js";

const ACCENT="#ffb35c",GROUND="#06202c";
const modelOf=scene=>`./assets/models/${scene.model}.glb`;
const posterOf=scene=>`./assets/scenes/${scene.model}.webp`;

function innerHTML(scene){
  return `<div class="ps-stage" data-dg-stage>
      <span class="ps-glow" aria-hidden="true"></span>
      <img class="ps-poster" src="${posterOf(scene)}" alt="" decoding="async" style="--ps-scale:${scene.view.scale};--ps-scale-mobile:${scene.view.mobileScale}">
      <canvas class="ps-canvas" data-dg-canvas aria-hidden="true"></canvas>
      <canvas class="dg-bubbles" data-dg-bubbles aria-hidden="true"></canvas>
      <div class="ps-callouts" data-dg-callouts aria-hidden="true"></div>
      <p class="ps-status" data-dg-status role="status"></p>
    </div>
    <div class="ps-head"><a class="ps-back" href="#/dykking">Dykking</a><p class="ps-badge">Utstyret</p>
      <h1 id="dg-title" tabindex="-1">${esc(scene.title)}</h1><p class="ps-lead">${esc(scene.lead)}</p></div>
    <div class="ps-body">
      <ul class="ps-features">${scene.parts.map((item,i)=>`<li><button type="button" data-dg-part="${i}" aria-expanded="false" aria-controls="dg-part-${i}">${esc(item.name)}</button><p id="dg-part-${i}" hidden>${esc(item.text)}</p></li>`).join("")}</ul>
      <label class="ps-apart" data-dg-3d hidden><span>Ta fra hverandre <output data-dg-apart-value>0 %</output></span><input type="range" min="0" max="100" value="0" data-dg-apart></label>
      <button type="button" class="ps-button" data-dy-jump="${esc(scene.to)}">${esc(scene.toText)}</button>
    </div>
    <nav class="ps-others" aria-label="Velg utstyr"><ul>${GEAR_SCENES.map(item=>`<li><button type="button" data-dg-gear="${item.id}"${item===scene?' aria-current="true"':""}>${esc(item.name)}</button></li>`).join("")}</ul></nav>`;
}
export function gearStageHTML(id){
  return `<section class="ps dg" data-dg style="--ps-accent:${ACCENT};--ps-ground:${GROUND}" aria-labelledby="dg-title">${innerHTML(gearScene(id))}</section>`;
}

/** onJump gets the id of a drawing further down the page. Returns a function that stops everything. */
export function mountGearStage(root,{onJump=()=>{}}={}){
  const section=root.querySelector("[data-dg]"),reduced=reducedMotion();
  let scene=gearScene(),engine=null,run=0,picked=-1,frame=0,bubbles=[],from="";
  const one=name=>section.querySelector(`[data-dg-${name}]`);

  function apart(value){
    one("apart").value=Math.round(value*100);one("apart-value").textContent=`${Math.round(value*100)} %`;engine?.explode(value);
  }
  function pick(index){
    picked=index===picked?-1:index;
    const part=scene.parts[picked];
    section.querySelectorAll("[data-dg-part]").forEach((button,i)=>{
      button.setAttribute("aria-expanded",String(i===picked));section.querySelector(`#dg-part-${i}`).hidden=i!==picked;
    });
    from=part?.bubbles||"";
    if(!engine)return;
    engine.focus(part?.part||"");
    const angle=part&&(part.turn??engine.facing(part.part));
    // Parts at the back are shown a little from the side, so the shape around them can be read.
    engine.turnTo(angle===undefined||angle===null?null:angle*.85);
    if(scene.id==="vest"){
      // Start from the opposite, so the change is easy to see.
      engine.swell("Vinge",part?.swell?(part.swell>1?.85:1.18):1);
      if(part?.swell)setTimeout(()=>{if(scene.parts[picked]===part)engine?.swell("Vinge",part.swell)},reduced?0:650);
    }
    if(!scene.keep)apart(part?Math.max(.3,scene.apart||0):scene.apart||0);
  }
  /** Bubbles rise from the vent that is open. */
  function drawBubbles(now){
    frame=requestAnimationFrame(drawBubbles);
    const canvas=one("bubbles"),width=canvas.clientWidth,height=canvas.clientHeight,context=canvas.getContext("2d");
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    context.clearRect(0,0,width,height);
    const at=from&&engine?.anchor(from);
    if(at&&bubbles.length<46&&Math.random()<.45)bubbles.push({x:at[0],y:at[1],r:2+Math.random()*6,born:now,phase:Math.random()*6});
    bubbles=bubbles.filter(item=>now-item.born<3200&&item.y>-20);
    for(const item of bubbles){
      const age=(now-item.born)/3200;
      item.y-=1.1+item.r*.16;
      const x=item.x+Math.sin(age*9+item.phase)*9,r=item.r*(1+age*.8);
      context.globalAlpha=Math.min(1,(1-age)*1.6)*.8;
      context.strokeStyle="#d9f4ff";context.lineWidth=1.3;context.beginPath();context.arc(x,item.y,r,0,7);context.stroke();
      context.fillStyle="#fff";context.beginPath();context.arc(x-r*.35,item.y-r*.35,r*.2,0,7);context.fill();
    }
  }
  async function load(){
    const mine=++run,status=one("status");
    status.textContent="Laster 3D-modellen …";
    try{
      const {createProjectScene}=await import("../projects/scene-engine.js");
      if(mine!==run)return;
      const body=section.querySelector(".ps-body");
      const created=await createProjectScene(one("canvas"),{model:modelOf(scene),details:"",accent:ACCENT,up:"y",hide:[],view:scene.view,
        labels:scene.parts.map(item=>({part:item.part,label:item.name}))},{reduced,alwaysLabels:true,keepParts:Boolean(scene.keep),sway:1,
        offset:narrow=>narrow?{x:0,y:0}:{x:.18,y:.02},
        textEdge:()=>matchMedia("(max-width: 760px)").matches?0:body.getBoundingClientRect().right-section.getBoundingClientRect().left+16});
      if(mine!==run){created.dispose();return}
      engine=created;section.classList.add("has-3d");status.textContent="";
      one("3d").hidden=false;
      const holder=one("callouts");
      holder.innerHTML=`<svg>${engine.labels.map(()=>"<polyline></polyline>").join("")}</svg>${engine.labels.map(label=>`<span>${esc(label)}</span>`).join("")}`;
      const lines=[...holder.querySelectorAll("polyline")];
      engine.setCallouts([...holder.querySelectorAll("span")].map((element,i)=>({element,line:lines[i]})));
      if(scene.apart)setTimeout(()=>{if(mine===run&&picked<0)apart(scene.apart)},reduced?0:1500);
      if(picked>=0){const again=picked;picked=-1;pick(again)}
      if(!reduced&&!frame)frame=requestAnimationFrame(drawBubbles);
    }catch(error){
      if(mine!==run)return;
      console.warn("3D scene unavailable",error);
      section.classList.add("no-3d");status.textContent="3D-modellen kan ikke vises i denne nettleseren. Teksten og tegningene virker som før.";
    }
  }
  function stop(){run++;cancelAnimationFrame(frame);frame=0;engine?.dispose();engine=null;bubbles=[];from=""}
  function show(id,focus){
    stop();scene=gearScene(id);picked=-1;
    section.classList.remove("has-3d","no-3d");
    const scrolled=section.querySelector(".ps-others ul").scrollLeft;
    section.innerHTML=innerHTML(scene);
    section.querySelector(".ps-others ul").scrollLeft=scrolled;
    if(focus)section.querySelector(`[data-dg-gear="${scene.id}"]`).focus({preventScroll:true});
    load();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return pickLabel(event);
    if(button.dataset.dgPart)pick(Number(button.dataset.dgPart));
    else if(button.dataset.dgGear)show(button.dataset.dgGear,true);
    else if(button.dataset.dyJump)onJump(button.dataset.dyJump);
  };
  function pickLabel(event){
    const label=event.target.closest?.(".ps-callouts span");
    if(label)pick(scene.parts.findIndex(item=>item.name===label.textContent));
  }
  const input=event=>{if(event.target.matches("[data-dg-apart]"))apart(Number(event.target.value)/100)};
  const down=event=>{
    const stage=event.target.closest?.("[data-dg-stage]");
    if(event.button||!engine||!stage||event.target.closest("span"))return;
    engine.grab(event.clientX,event.clientY);stage.setPointerCapture?.(event.pointerId);
  };
  const move=event=>{
    if(!engine)return;
    engine.drag(event.clientX,event.clientY);
    if(event.pointerType==="mouse"){const box=section.getBoundingClientRect();engine.look((event.clientX-box.left)/box.width*2-1,(event.clientY-box.top)/box.height*2-1)}
  };
  const up=()=>engine?.release();
  const events={click,input,pointerdown:down,pointermove:move,pointerup:up,pointercancel:up};
  for(const [name,handler] of Object.entries(events))section.addEventListener(name,handler);
  section.addEventListener("error",event=>{if(event.target.matches?.(".ps-poster"))event.target.remove()},true);
  load();
  return ()=>{stop();for(const [name,handler] of Object.entries(events))section.removeEventListener(name,handler)};
}
