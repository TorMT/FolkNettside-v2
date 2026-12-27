// The piece of equipment a question is about, in 3D beside it. The picture stands until the model is
// ready, and for good without WebGL. The part is only lit once the answer is given.
import {esc,reducedMotion} from "./dive-part.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {GEAR_SCENES} from "./gear-scenes.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {underWater} from "./water-light.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";

// Question id without its set number, to [scene, part]. A question that is not about a thing has none.
const group=(prefix,list)=>list.flatMap(([scene,part,...numbers])=>numbers.map(n=>[`${prefix}-${String(n).padStart(2,"0")}`,[scene,part]]));
export const FIGURE_OF=Object.fromEntries([
  ...group("p2-utstyr",[["vest","Bunnventil",1],["vest","Lavtrykksslange",2],["pusteventil","Førstetrinn",3,4],["pusteventil","Hevarm",5],
    ["pusteventil","DIN-kobling",6],["pusteventil","",7],["dykker","Utventil",8],["dykker","Drakt",9,10],["dobbeltsett","Høyre kran",11],["dobbeltsett","Isolator",12],
    ["pusteventil","Manometer",13],["boye","Bøye",14],["instrumenter","Lyktehode",15]]),
  ...group("p2-teknikk",[["vest","Vektlommer",1,2],["dykker","",3,5,6,10],["vest","Tømmeknapp",4],["dykker","Finner",7,8,9],["instrumenter","Lyktehode",12],
    ["instrumenter","Nål",14],["boye","Spole",15]]),
  ...group("p2-luft",[["dykker","Flaske",4,5],["pusteventil","Manometer",6,7,8,9,10]]),
  ...group("p2-tabell",[["instrumenter","Computer",1,2,9]]),
  ...group("p2-praktisk",[["dykker","",8,14],["boye","Spole",9]]),
  ...group("gass-kompatibel",[["vest","Flaskekran",2,3,4]]),
  ...group("gass-analyse",[["vest","Flaske",3,4],["dobbeltsett","",9]])
]);
const sceneOf=id=>GEAR_SCENES.find(scene=>scene.id===id);

/** The box for one scene. mountFigure3d fills it. */
export function figureBoxHTML(id,part="",cls=""){
  const scene=sceneOf(id);
  if(!scene)return "";
  return `<figure class="dy-eksamen-figur${cls}" data-figur="${scene.id}" data-part="${esc(part)}">
    <div><img src="./assets/scenes/${scene.model}.webp" alt="" decoding="async"></div>
    <figcaption>${esc(scene.title)}</figcaption></figure>`;
}

/** Keeps one 3D scene for whichever box is on the page, and reuses it when the next box shows the same model.
 *  Returns {show(box),light(),stop()}. */
export function createFigures(){
  let engine=null,canvas=null,id="",run=0,box=null;
  const calm=reducedMotion();
  const drop=()=>{run++;engine?.dispose();engine=null;canvas=null;id=""};
  async function load(scene){
    const mine=++run;
    canvas=document.createElement("canvas");canvas.setAttribute("aria-hidden","true");
    const own=canvas;
    own.addEventListener("pointerdown",event=>{if(!event.button&&engine){engine.grab(event.clientX,event.clientY);own.setPointerCapture?.(event.pointerId)}});
    own.addEventListener("pointermove",event=>engine?.drag(event.clientX,event.clientY));
    for(const type of ["pointerup","pointercancel","lostpointercapture"])own.addEventListener(type,()=>engine?.release());
    box.firstElementChild.append(own);
    try{
      const {createProjectScene}=await import("../projects/scene-engine.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e");
      if(mine!==run)return;
      // Nothing moves by itself, so the engine only draws when the reader turns the model.
      const made=await createProjectScene(own,{model:`./assets/models/${scene.model}.glb`,details:"",accent:"#ffb35c",up:"y",hide:[],view:scene.view,labels:[]},
        {reduced:true,surface:{material:underWater,frame:null},keepParts:Boolean(scene.keep),follow:0,narrowFit:scene.person?.9:.5});
      if(mine!==run)return made.dispose();
      engine=made;box?.classList.add("is-live");
    }catch(error){if(mine===run){own.remove();console.warn("3D scene unavailable",error)}}
  }
  return {
    show(next){
      box=next;
      if(!box||!box.offsetParent)return drop();
      const scene=sceneOf(box.dataset.figur);
      if(scene.id!==id){drop();id=scene.id;load(scene);return}
      box.firstElementChild.append(canvas);
      if(engine){engine.focus("");box.classList.add("is-live")}
    },
    /** Lights the part the question was about. */
    light(){
      const part=box?.dataset.part;
      if(!part)return;
      const scene=sceneOf(box.dataset.figur),name=scene.parts.find(item=>item.part===part)?.name||part;
      box.querySelector("figcaption").textContent=name;
      box.dataset.lit="yes";
      engine?.focus(part);
      if(!engine){const at=box;setTimeout(()=>{if(box===at)engine?.focus(part)},calm?0:900)}
    },
    stop(){box=null;drop()}
  };
}
