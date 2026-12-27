// The 3D diver behind the front page of the diving section. The page is complete without it.
import {reducedMotion} from "./dive-part.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {underWater,moveWaterLight} from "./water-light.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {startBubbles} from "./bubbles.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

export function createDiverScene(holder){
  const reduced=reducedMotion();
  let engine=null,stopped=false,current=null,stopBubbles=null;
  const apply=()=>{engine?.focus(current?.show||"");engine?.turnTo(current?.turn??.9)};
  import("../projects/scene-engine.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d").then(module=>stopped?null:module.createProjectScene(holder.querySelector("[data-dy-diver]"),{
    model:"./assets/models/dykking-dykker.glb",details:"",accent:"#ffb35c",up:"y",hide:[],labels:[],
    view:{pitch:.26,yaw:.9,scale:.86,mobileScale:.96,light:1}
  },{reduced,surface:{material:underWater,frame:reduced?null:moveWaterLight},keepParts:true,assemble:false,follow:0,narrowFit:.8,offset:narrow=>narrow?{x:0,y:0}:{x:.225,y:0}})).then(created=>{
    if(!created)return;
    if(stopped){created.dispose();return}
    engine=created;holder.classList.add("is-live");apply();
    if(!reduced)stopBubbles=startBubbles(holder.querySelector("[data-dy-breath]"),()=>engine?.anchor("Pusteventil"),{breathing:true});
  }).catch(error=>{if(!stopped)console.warn("3D scene unavailable",error)});
  // Dragging turns the diver; the next section takes over again.
  const canvas=holder.querySelector("[data-dy-diver]");
  canvas.addEventListener("pointerdown",event=>{if(!event.button&&engine){engine.grab(event.clientX,event.clientY);canvas.setPointerCapture?.(event.pointerId)}});
  canvas.addEventListener("pointermove",event=>engine?.drag(event.clientX,event.clientY));
  for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>engine?.release());
  return {
    show(section){if(section!==current){current=section;apply()}},
    stop(){stopped=true;stopBubbles?.();engine?.dispose();engine=null}
  };
}
