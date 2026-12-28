// The 3D diver on the first screen of the front page of the diving section. The page is complete without it.
import {reducedMotion} from "./dive-part.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {underWater,moveWaterLight} from "./water-light.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {startBubbles} from "./bubbles.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

export function createDiverScene(holder){
  const reduced=reducedMotion();
  // Up to 1000 px the diver has a band of its own; a low window needs it higher and smaller to clear the index.
  const stacked=()=>globalThis.matchMedia?.("(max-width: 1000px)").matches,low=innerHeight<860;
  let engine=null,stopped=false,current=null,stopBubbles=null,timer=0;
  // At rest the diver sways; after a look at a part it turns back first and then moves again.
  const apply=()=>{
    clearTimeout(timer);engine?.focus(current?.show||"");engine?.turnTo(current?.turn??.9);
    if(!current&&!reduced)timer=setTimeout(()=>engine?.turnTo(null),1400);
  };
  import("../projects/scene-engine.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed").then(module=>stopped?null:module.createProjectScene(holder.querySelector("[data-dy-diver]"),{
    model:"./assets/models/dykking-dykker.glb",details:"",accent:"#ffb35c",up:"y",hide:[],labels:[],
    view:{pitch:.24,yaw:.9,scale:low&&!stacked()?.86:1,mobileScale:.9,light:1}
  },{reduced,surface:{material:underWater,frame:reduced?null:moveWaterLight},keepParts:true,assemble:false,follow:0,sway:.3,narrowFit:.8,offset:()=>stacked()?{x:0,y:0}:{x:.17,y:low?.22:.17}})).then(created=>{
    if(!created)return;
    if(stopped){created.dispose();return}
    engine=created;holder.classList.add("is-live");if(current)apply();
    if(!reduced)stopBubbles=startBubbles(holder.querySelector("[data-dy-breath]"),()=>engine?.anchor("Pusteventil"),{breathing:true});
  }).catch(error=>{if(!stopped)console.warn("3D scene unavailable",error)});
  // Dragging turns the diver; the next section takes over again.
  const canvas=holder.querySelector("[data-dy-diver]");
  canvas.addEventListener("pointerdown",event=>{if(!event.button&&engine){engine.grab(event.clientX,event.clientY);canvas.setPointerCapture?.(event.pointerId)}});
  canvas.addEventListener("pointermove",event=>engine?.drag(event.clientX,event.clientY));
  for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>engine?.release());
  return {
    show(section){if(section!==current){current=section;apply()}},
    stop(){stopped=true;clearTimeout(timer);stopBubbles?.();engine?.dispose();engine=null}
  };
}
