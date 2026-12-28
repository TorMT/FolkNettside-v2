// The 3D diver that swims along the drawn dive on the planning page. A picture stands in without WebGL.
import {reducedMotion} from "./dive-part.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {underWater,moveWaterLight} from "./water-light.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

// Angles of the model seen from the side, swimming to the right and to the left.
export const RIGHT=1.45,LEFT=-1.45;

/** Returns {face(angle),stop()}. face(RIGHT) or face(LEFT) turns the diver calmly. */
export function mountSwimmer(holder){
  const calm=reducedMotion();
  let engine=null,stopped=false,angle=RIGHT,goal=RIGHT,frame=0,last=0;
  const turn=now=>{
    frame=0;
    angle+=(goal-angle)*(calm?1:Math.min(1,(now-last)/1000*4));last=now;
    engine?.turnTo(angle);
    holder.classList.toggle("is-left",angle<0);
    if(Math.abs(goal-angle)>.01)frame=requestAnimationFrame(turn);
  };
  import("../projects/scene-engine.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1").then(module=>stopped?null:module.createProjectScene(holder.querySelector("canvas"),{
    model:"./assets/models/dykking-dykker.glb",details:"",accent:"#ffb35c",up:"y",hide:[],labels:[],
    view:{pitch:.06,yaw:RIGHT,scale:1.6,mobileScale:.94,light:1.1}
    // The engine's own movement is off: the page decides where the diver is and which way it faces.
  },{reduced:true,surface:{material:underWater,frame:calm?null:moveWaterLight},keepParts:true,follow:0,narrowFit:.9})).then(created=>{
    if(!created)return;
    if(stopped){created.dispose();return}
    engine=created;engine.turnTo(angle);holder.classList.add("is-live");
  }).catch(error=>{if(!stopped)console.warn("3D scene unavailable",error)});
  return {
    face(wanted){if(wanted===goal)return;goal=wanted;last=performance.now();frame||=requestAnimationFrame(turn)},
    stop(){stopped=true;cancelAnimationFrame(frame);engine?.dispose();engine=null}
  };
}
