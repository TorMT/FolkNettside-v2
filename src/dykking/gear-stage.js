// The top of the equipment page: one piece of gear in 3D fills the background, with a line to every part.
// Uses the scene engine of the project pages. The page is complete without WebGL.
import {esc,reducedMotion} from "./dive-part.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {underWater,moveWaterLight} from "./water-light.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {startBubbles} from "./bubbles.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {GEAR_SCENES,gearScene} from "./gear-scenes.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {drillHTML,linkTo} from "./portal-links.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

const ACCENT="#ffb35c",GROUND="#06202c";
const modelOf=scene=>`./assets/models/${scene.model}.glb`;
const posterOf=scene=>`./assets/scenes/${scene.model}.webp`;

const closer=item=>(item.drill?` ${drillHTML(item.drill,"dg-closer")}`:"")+(item.go?` <button type="button" class="dg-closer" data-dg-gear="${esc(item.go)}">Se nærmere i 3D</button>`:
  item.jump?` <button type="button" class="dg-closer" data-dy-jump="${esc(item.jump)}">${esc(item.jumpText)}</button>`:"");
function innerHTML(scene){
  return `<div class="ps-stage" data-dg-stage>
      <span class="ps-glow" aria-hidden="true"></span>
      <img class="ps-poster" src="${posterOf(scene)}" alt="" decoding="async" style="--ps-scale:${scene.view.scale};--ps-scale-mobile:${scene.view.mobileScale}">
      <canvas class="ps-canvas" data-dg-canvas aria-hidden="true"></canvas>
      <canvas class="dg-bubbles" data-dg-bubbles aria-hidden="true"></canvas>
      <div class="ps-callouts" data-dg-callouts aria-hidden="true"></div>
      <p class="ps-status" data-dg-status role="status"></p>
    </div>
    <div class="ps-head"><p class="ps-badge">Utstyret</p>
      <h1 id="dg-title" tabindex="-1">${esc(scene.title)}</h1><p class="ps-lead">${esc(scene.lead)}</p></div>
    <div class="ps-body">
      <ul class="ps-features">${scene.parts.map((item,i)=>`<li><button type="button" data-dg-part="${i}" aria-expanded="false" aria-controls="dg-part-${i}">${esc(item.name)}</button><p id="dg-part-${i}" hidden>${esc(item.text)}${closer(item)}</p></li>`).join("")}</ul>
      <label class="ps-apart" data-dg-3d hidden><span>Snu rundt <output data-dg-spin-value>0°</output></span><input type="range" min="-180" max="180" step="5" value="0" data-dg-spin></label>
      ${scene.person?"":`<label class="ps-apart" data-dg-3d hidden><span>Ta fra hverandre <output data-dg-apart-value>0 %</output></span><input type="range" min="0" max="100" value="0" data-dg-apart></label>`}
      ${scene.drill3d?`<a class="ps-button" href="${linkTo("ovelser",scene.drill3d)}">${esc(scene.toText)}</a>`:
        `<button type="button" class="ps-button" data-dy-jump="${esc(scene.to)}">${esc(scene.toText)}</button>`}
    </div>
    <nav class="ps-others" aria-label="Velg utstyr"><ul>${GEAR_SCENES.map(item=>`<li><button type="button" data-dg-gear="${item.id}"${item===scene?' aria-current="true"':""}>${esc(item.name)}</button></li>`).join("")}</ul></nav>`;
}
export function gearStageHTML(id){
  return `<section class="ps dg" data-dg style="--ps-accent:${ACCENT};--ps-ground:${GROUND}" aria-labelledby="dg-title">${innerHTML(gearScene(id))}</section>`;
}

/** onJump gets the id of a drawing further down the page. Returns a function that stops everything. */
export function mountGearStage(root,{onJump=()=>{},onUse=()=>{},start=""}={}){
  const section=root.querySelector("[data-dg]"),reduced=reducedMotion();
  let scene=gearScene(),engine=null,run=0,picked=-1,stopBubbles=null,from="";
  const one=name=>section.querySelector(`[data-dg-${name}]`);
  if(start&&start!==scene.id){scene=gearScene(start);section.innerHTML=innerHTML(scene)}

  function apart(value){
    if(!one("apart"))return;
    one("apart").value=Math.round(value*100);one("apart-value").textContent=`${Math.round(value*100)} %`;engine?.explode(value);
  }
  const fill=size=>{for(const name of ["Vinge","Vingesøm"])engine?.swell(name,size)};
  function pick(index){
    picked=index===picked?-1:index;
    const part=scene.parts[picked];
    if(part)onUse(scene);
    section.querySelectorAll("[data-dg-part]").forEach((button,i)=>{
      button.setAttribute("aria-expanded",String(i===picked));section.querySelector(`#dg-part-${i}`).hidden=i!==picked;
    });
    from=part?.bubbles||"";
    if(!engine)return;
    engine.focus(part?.part||"");
    const facing=part&&!scene.still?engine.facing(part.part):null;
    // Parts at the back are shown a little from the side, so the shape around them can be read.
    engine.turnTo(!part?null:scene.still?scene.view.yaw:facing===null?null:facing*.85);
    if(scene.id==="vest"){
      // Start from the opposite, so the change is easy to see.
      fill(part?.swell?(part.swell>1?.85:1.18):1);
      if(part?.swell)setTimeout(()=>{if(scene.parts[picked]===part)fill(part.swell)},reduced?0:650);
    }
    if(!scene.keep)apart(part?Math.max(.3,scene.apart||0):scene.apart||0);
  }
  async function load(){
    const mine=++run,status=one("status");
    status.textContent="Laster 3D-modellen …";
    try{
      const {createProjectScene}=await import("../projects/scene-engine.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d");
      if(mine!==run)return;
      const body=section.querySelector(".ps-body");
      const created=await createProjectScene(one("canvas"),{model:modelOf(scene),details:"",accent:ACCENT,up:"y",hide:[],view:scene.view,
        labels:scene.parts.map(item=>({part:item.part,label:item.name}))},{reduced,surface:{material:underWater,frame:reduced?null:moveWaterLight},alwaysLabels:true,assemble:!scene.person,keepParts:Boolean(scene.keep),sway:.45,follow:scene.follow??(scene.still?.35:.85),narrowFit:scene.fit||.42,labelRows:Boolean(scene.rows),
        offset:narrow=>narrow?{x:0,y:0}:{x:.18,y:.02},
        textEdge:()=>matchMedia("(max-width: 760px)").matches?0:body.getBoundingClientRect().right-section.getBoundingClientRect().left+16});
      if(mine!==run){created.dispose();return}
      engine=created;section.classList.add("has-3d");status.textContent="";
      for(const item of section.querySelectorAll("[data-dg-3d]"))item.hidden=false;
      const holder=one("callouts");
      holder.innerHTML=`<svg>${engine.labels.map(()=>"<polyline></polyline>").join("")}</svg>${engine.labels.map(label=>`<span>${esc(label)}</span>`).join("")}`;
      const lines=[...holder.querySelectorAll("polyline")];
      engine.setCallouts([...holder.querySelectorAll("span")].map((element,i)=>({element,line:lines[i]})));
      if(scene.apart)setTimeout(()=>{if(mine===run&&picked<0)apart(scene.apart)},reduced?0:1500);
      if(picked>=0){const again=picked;picked=-1;pick(again)}
      if(!reduced)stopBubbles=startBubbles(one("bubbles"),()=>from&&engine?.anchor(from));
    }catch(error){
      if(mine!==run)return;
      console.warn("3D scene unavailable",error);
      section.classList.add("no-3d");status.textContent="3D-modellen kan ikke vises i denne nettleseren. Teksten og tegningene virker som før.";
    }
  }
  function stop(){run++;stopBubbles?.();stopBubbles=null;engine?.dispose();engine=null;from=""}
  function show(id,focus,top){
    stop();scene=gearScene(id);picked=-1;
    section.classList.remove("has-3d","no-3d");
    const scrolled=section.querySelector(".ps-others ul").scrollLeft;
    section.innerHTML=innerHTML(scene);
    section.querySelector(".ps-others ul").scrollLeft=scrolled;
    if(focus)section.querySelector(`[data-dg-gear="${scene.id}"]`).focus({preventScroll:true});
    if(top){section.querySelector("#dg-title").focus({preventScroll:true});section.scrollIntoView({block:"start",behavior:reduced?"auto":"smooth"})}
    onUse(scene);load();
  }
  const click=event=>{
    const button=event.target.closest?.("button");
    if(!button)return pickLabel(event);
    if(button.dataset.dgPart)pick(Number(button.dataset.dgPart));
    else if(button.dataset.dgGear)show(button.dataset.dgGear,true,button.matches(".dg-closer"));
    else if(button.dataset.dyJump)onJump(button.dataset.dyJump);
  };
  function pickLabel(event){
    const label=event.target.closest?.(".ps-callouts span");
    if(label)pick(scene.parts.findIndex(item=>item.name===label.textContent));
  }
  const input=event=>{
    if(event.target.matches("[data-dg-spin]")){
      const degrees=Number(event.target.value);
      one("spin-value").textContent=`${degrees}°`;engine?.turnTo(scene.view.yaw+degrees*Math.PI/180);
    }
    if(event.target.matches("[data-dg-apart]"))apart(Number(event.target.value)/100);
  };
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
