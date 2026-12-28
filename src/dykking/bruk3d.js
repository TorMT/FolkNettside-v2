// A short loop of the jointed diver (or one thing seen close) for each piece of equipment. The divers,
// hoses and sea are the ones of the 3D drills; what each scene shows is in bruk3d-scener.js.
//   const bruk=await createBruk(null,canvas,"smb"); … bruk.dispose()
// The loop runs by itself while the canvas is on screen; with reduced motion one picture is drawn.
import {createCast,cameraPosition,DRILLS_3D} from "./driller3d.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {loadThree} from "./dykker3d.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {createSea,createBubbleModel,createBubbleMesh} from "./hav3d.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {moveWaterLight} from "./water-light.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {compile,stateAt,mix,ease} from "./driller-core.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {SUITS} from "./driller3d-felles.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {SCENES} from "./bruk3d-scener.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

export const BRUK_IDS=Object.keys(SCENES);
export const hasScene=id=>Object.hasOwn(SCENES,id);

/** Where a drill's own timeline is after t seconds, with its holds shortened to make a short loop. */
function drillLine(drill,{pace=.8,hold=.8,only,from=0}={}){
  const list=drill.steps.map(s=>({keys:s.keys,move:(s.move??1.5)*pace,hold:(s.hold??3.2)*hold}));
  const steps=compile(drill.base,list).slice(from,only?from+only:undefined);
  const first=from?compile(drill.base,list)[from-1].end:drill.base;
  const spans=steps.map(s=>s.move*s.keys.length+s.hold);
  const seconds=spans.reduce((a,b)=>a+b,0);
  return {seconds,
    at(t){
      let left=((t%seconds)+seconds)%seconds,i=0;
      while(i<spans.length-1&&left>spans[i])left-=spans[i++];
      return {state:stateAt(steps[i],left/(steps[i].move*steps[i].keys.length),i?steps[i-1].end:first),step:from+i};
    }};
}

/** Keys [second, changes]: each names only what is new, and the state glides from one to the next. */
export function keyLine(base,keys,seconds){
  let state=base;
  const list=keys.map(([t,change])=>[t,state={...state,...change}]);
  return {seconds,
    at(t){
      const u=((t%seconds)+seconds)%seconds;
      let i=list.findIndex(k=>k[0]>=u);
      if(i<0)return {state:list.at(-1)?.[1]||base,step:list.length};
      const [end,to]=list[i],[start,was]=i?list[i-1]:[0,base];
      return {state:end>start?mix(was,to,ease((u-start)/(end-start))):to,step:i};
    }};
}

/** A tube whose line moves every frame. */
function createHose(T,material,radius){
  const SEG=64,SIDES=9,geometry=new T.BufferGeometry(),count=(SEG+1)*(SIDES+1);
  const position=new T.BufferAttribute(new Float32Array(count*3),3),normal=new T.BufferAttribute(new Float32Array(count*3),3),index=[];
  for(let i=0;i<SEG;i++)for(let j=0;j<SIDES;j++){const a=i*(SIDES+1)+j,b=a+SIDES+1;index.push(a,a+1,b,b,a+1,b+1)}
  geometry.setAttribute("position",position);geometry.setAttribute("normal",normal);geometry.setIndex(index);
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
  const t=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3();
  return {mesh,update(points){
    const last=points.length-1;
    for(let i=0;i<=SEG;i++){
      const k=Math.round(i*last/SEG),p=points[k];
      t.subVectors(points[Math.min(last,k+1)],points[Math.max(0,k-1)]).normalize();
      if(!i)n.set(0,0,1).cross(t).lengthSq()<1e-4&&n.set(1,0,0).cross(t);
      n.addScaledVector(t,-n.dot(t)).normalize();b.crossVectors(t,n);
      for(let j=0;j<=SIDES;j++){
        const a=j/SIDES*Math.PI*2,v=i*(SIDES+1)+j,r=radius*(i<2||i>SEG-2?1.45:1);
        o.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));
        normal.setXYZ(v,o.x,o.y,o.z);position.setXYZ(v,p.x+o.x*r,p.y+o.y*r,p.z+o.z*r);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  }};
}

const files=new Map();
const fetchModel=name=>{
  if(!files.has(name))files.set(name,fetch(new URL(`../../assets/models/${name}.glb`,import.meta.url)).then(r=>{
    if(!r.ok)throw new Error(`Fant ikke modellen (${r.status})`);return r.arrayBuffer();
  }).catch(error=>{files.delete(name);throw error}));
  return files.get(name);
};
async function loadParts(T,name){
  const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
  const gltf=await loader.parseAsync((await fetchModel(name)).slice(0),"");
  return gltf.scene;
}

/** Everything in a tree is freed. */
const bin=root=>root.traverse(o=>{
  o.geometry?.dispose();
  for(const m of [].concat(o.material||[])){m.map?.dispose();m.dispose()}
  o.skeleton?.dispose();if(o.isInstancedMesh)o.dispose();
});

/** The places a hand or the eye can be sent, in the world, for one moment. */
function placesFor(scene,cast,state,clock){
  const {divers}=cast,d=divers[0],V=(x=0,y=0,z=0)=>new (d.T.Vector3)(x,y,z);
  const chest=(x,y,z)=>d.from("Bryst",x,y,z),dir=(x,y,z)=>V(x,y,z).applyQuaternion(d.quat("Bryst"));
  const rest=x=>({p:chest(x*.085,-.19,.77),fingers:dir(-x*.6,.1,.75),palm:dir(-x*.75,-.5,-.1),shape:"apen",elbow:V(x*.8,-.65,-.25).applyQuaternion(d.q)});
  const kit={d,divers,V,chest,dir,s:state,t:clock};
  const own=scene.hands?.(kit)||{};
  const side=(list,x)=>{
    const out={rest:rest(x)};
    for(const [name,h] of Object.entries(list||{}))out[name]={shape:"grep",elbow:rest(x).elbow,...h};
    return out;
  };
  return {kit,R:side(own.R,-1),L:side(own.L,1)};
}
function blendHand(weights,places){
  let sum=0,best="rest",top=0,out=null;
  for(const [name,w] of Object.entries(weights||{rest:1})){
    const place=places[name];
    if(!(w>0)||!place)continue;
    if(w>top){top=w;best=name}
    sum+=w;
    if(!out)out={p:place.p.clone().multiplyScalar(w),fingers:place.fingers.clone().normalize().multiplyScalar(w),palm:place.palm.clone().normalize().multiplyScalar(w),elbow:place.elbow.clone().multiplyScalar(w)};
    else{out.p.addScaledVector(place.p,w);out.fingers.addScaledVector(place.fingers.clone().normalize(),w);out.palm.addScaledVector(place.palm.clone().normalize(),w);out.elbow.addScaledVector(place.elbow,w)}
  }
  if(!out)return null;
  out.p.multiplyScalar(1/sum);out.elbow.multiplyScalar(1/sum);
  return {...out,w:1,shape:places[best].shape};
}

/** The cast's idea of a drill, made from a scene with its own keys. */
function ownDrill(scene){
  return {crew:scene.crew.map(i=>SUITS[i]),base:scene.base,legs:scene.legs,still:true,surface:scene.surface,
    breathing:scene.calm?()=>0:undefined,reserveHose:scene.reserveHose,
    own(s,{divers,V,clock}){
      const hands=divers.map((d,i)=>{
        const set=i?scene.mateHands:scene;
        if(!set)return null;
        const cast={divers:[d,divers[1-i]||d]},{R,L}=placesFor(i?set:scene,cast,s,clock);
        return {R:blendHand(i?s.bR2:s.handR,R),L:blendHand(i?s.bL2:s.handL,L)};
      });
      const first=hands[0]||{};
      return {hands,extra:{R:first.R,L:first.L},valves:scene.valves?.({d:divers[0],V,s,clock})};
    },
    eyes:scene.look?(s,{d,V,clock,ahead})=>scene.look({d,V,s,t:clock,ahead}):undefined,
    hud:()=>"",
  };
}

/** `say` gets the line of text that goes with the picture, each time it changes. */
export async function createBruk(T,canvas,id,{lost=()=>{},say=()=>{},auto=true}={}){
  const scene=SCENES[id];
  if(!scene)throw new Error(`Ukjent scene: ${id}`);
  T||=await loadThree();
  const land=Boolean(scene.land),night=Boolean(scene.night);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:land,powerPreference:"high-performance"});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
  const world=new T.Scene(),camera=new T.PerspectiveCamera(32,1.5,.04,90);
  const sea=land?null:createSea(T,{surface:scene.surface});
  if(sea)world.add(sea.group);
  else{
    const sun=new T.DirectionalLight("#ffffff",2.6);sun.position.set(1.5,3,2.5);
    const back=new T.DirectionalLight("#ffb35c",1.1);back.position.set(-2,1,-2);
    world.add(new T.HemisphereLight("#dff2fb","#39525f",2.6),sun,back);
  }
  // Seen from above, a clearer surface lets the diver under it be read.
  if(sea&&scene.clear)for(const child of sea.group.children){
    if(child.material?.isShaderMaterial)child.material.fragmentShader=child.material.fragmentShader.replace("alpha=.86",`alpha=${scene.clear}`);
  }
  const patch=(m,light=.42,cloth=true)=>sea?sea.patch(m,light,cloth):m;

  let cast=null,line=null,drill=null,models={},props=null,extra=null;
  try{
    models=Object.fromEntries(await Promise.all((scene.models||[]).map(async name=>[name,await loadParts(T,`dykking-${name}`)])));
    if(scene.drill){
      drill=DRILLS_3D[scene.drill];line=drillLine(drill,scene.line);
    }else if(scene.crew){
      drill=ownDrill(scene);line=keyLine(scene.base,scene.keys,scene.seconds);
    }else line={seconds:scene.seconds,at:t=>({state:{},step:0})};
    if(drill)cast=await createCast(T,drill);
  }catch(error){sea?.dispose();renderer.dispose();throw error}

  const kit={T,sea,patch,cast,models,world,scene};
  props=drill?.props&&scene.drill?drill.props(T,{sea,cast}):null;
  extra=scene.props?.(T,kit)||null;
  const hoses=[];
  const hoseMaterial=patch(new T.MeshStandardMaterial({color:"#14181c",roughness:.5,metalness:.1}),.3);
  cast?.divers.forEach(d=>{
    world.add(d.group,...d.valves);
    for(const root of [d.group,...d.valves])root.traverse(o=>{
      if(!o.isMesh)return;
      if(o.material.transparent){o.material.opacity=Math.min(o.material.opacity,scene.glass??.22);o.material.depthWrite=false;o.renderOrder=2}
      let part=o;
      while(part&&!/^Ansikt/.test(part.userData?.body||part.name))part=part.parent;
      patch(o.material,.42,!part);
    });
    for(const [name,list] of Object.entries(d.meshes))if(scene.hide?.test(name))for(const mesh of list)mesh.visible=false;
    for(const [k,valve] of d.valves.entries())valve.visible=scene.hoses!==false;
    if(scene.hoses!==false)for(let k=0;k<2;k++){const h=createHose(T,hoseMaterial,k?.0085:.0098);hoses.push(h);world.add(h.mesh)}
  });
  if(props)world.add(props.group);
  if(extra)world.add(extra.group);
  const bubbles=createBubbleModel(360,scene.surface),bubbleMesh=createBubbleMesh(T,360);
  if(sea)world.add(bubbleMesh.mesh);
  if(night)darken();

  /** Night: no surface or shafts of light, only a faint blue light besides the lamps. */
  function darken(){
    world.background=new T.Color("#020a12");
    for(const child of sea.group.children){
      if(child.isHemisphereLight)child.intensity=.95;
      else if(child.isDirectionalLight)child.intensity*=.22;
      else if(child.isPoints||(child.material?.isShaderMaterial))child.visible=false;
    }
    // The net of light from the waves is not there at night.
    world.traverse(o=>{
      for(const m of [].concat(o.material||[])){
        if(!m.userData.dyWater||m.userData.dyNight)continue;
        m.userData.dyNight=true;
        const before=m.onBeforeCompile;
        m.onBeforeCompile=shader=>{before(shader);shader.uniforms.dyLight={value:0}};
      }
    });
  }

  let width=0,height=0,ratio=0,quality=1,average=16,frames=0,disposed=false,clock=0,last=0,shownStep=-1,said=null,pose=null;
  const drag={az:0,el:0,held:null};
  function resize(){
    const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;
    if(!w||!h)return false;
    const wanted=Math.max(.5,Math.min(globalThis.devicePixelRatio||1,1.75)*quality);
    if(w!==width||h!==height||wanted!==ratio){
      width=w;height=h;ratio=wanted;
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    return true;
  }
  function shot(state,t){
    if(scene.drill&&!scene.shot)return pose.camera;
    const s=scene.shot({pose,cast,state,t,V:(x,y,z)=>new T.Vector3(x,y,z),models,props:extra,seconds:line.seconds});
    return {target:s.at,az:s.az*Math.PI/180,el:s.el*Math.PI/180,distance:s.d};
  }
  function frame(t,delta){
    const now=line.at(t),state=now.state;
    if(cast){
      pose=cast.apply(state,t,delta>0&&delta<.1);
      hoses.forEach((h,i)=>{const hose=pose.hoses[i];h.mesh.visible=Boolean(hose);if(hose)h.update(hose.points)});
    }
    const context={pose,cast,state,clock:t,camera,delta,step:now.step,models};
    if(delta>=0&&sea){
      const emit=[...(pose?.emit||[]),...(scene.emit?.(context)||[])];
      bubbles.step(delta,scene.quiet?emit.filter(e=>!/^(out|lips)/.test(e.id)):emit);
    }
    return {state,context};
  }
  function paint(t,{state,context}){
    const step=context.step;
    if(disposed||!resize())return;
    const aim=shot(state,t);
    camera.position.copy(cameraPosition(T,aim,camera.aspect,drag,cast&&pose?{fit:scene.fit?.(cast.divers)??(scene.drill?pose.fit:null),fitShare:pose.fitShare,narrowTurn:pose.narrowTurn}:{}));
    // Where there is nothing to fit, a tall picture still stands a little further off.
    camera.lookAt(aim.target);camera.updateMatrixWorld();
    if(sea){sea.fog.value=night?0:state.fog??scene.fog??.085;sea.update(t,camera);moveWaterLight(t)}
    props?.update(pose,drill.derive?.(state)??state,t,camera);
    extra?.update?.(context);
    if(night)darken();
    bubbleMesh.draw(bubbles.list);
    renderer.render(world,camera);
    const text=scene.say?.(t,state,step)??pose?.hud??"";
    if(text!==said){said=text;say(text)}
  }
  /** A still picture at second t, with the bubbles it would have had. */
  function seek(t){
    if(disposed)return;
    bubbles.clear();clock=t;
    let result;
    for(let i=24;i>=0;i--)result=frame(t-i*.1,i===24?0:.1);
    paint(t,result);
  }

  let id_=0,playing=auto,seen=!globalThis.IntersectionObserver;
  const calm=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const running=()=>playing&&seen&&!calm&&!disposed&&!globalThis.document?.hidden;
  function tick(now){
    id_=0;
    if(!running())return;
    id_=requestAnimationFrame(tick);
    const delta=Math.min(.1,last?(now-last)/1000:.016);
    if(last){
      average+=(now-last-average)*.2;
      // Slow machines get fewer pixels.
      if(++frames>12){frames=0;if(average>42&&quality>.45)quality=Math.max(.45,quality*.72);else if(average<20&&quality<1)quality=Math.min(1,quality*1.15)}
    }
    last=now;clock=(clock+delta)%line.seconds;
    paint(clock,frame(clock,delta));
  }
  const wake=()=>{if(running()&&!id_){last=0;id_=requestAnimationFrame(tick)}};
  const redraw=()=>{if(!running()&&!disposed&&pose!==undefined)paint(clock,frame(clock,-1))};
  const watch=globalThis.IntersectionObserver&&new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;wake()});
  watch?.observe(canvas);
  const size=globalThis.ResizeObserver&&new ResizeObserver(()=>{if(!running())redraw()});
  size?.observe(canvas);

  const turn=(dx,dy)=>{drag.az-=dx*.008;drag.el=Math.max(-.7,Math.min(.9,drag.el+dy*.006));redraw()};
  const down=e=>{if(e.button>0)return;drag.held=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId)};
  const move=e=>{if(!drag.held)return;turn(e.clientX-drag.held[0],e.clientY-drag.held[1]);drag.held=[e.clientX,e.clientY]};
  const up=()=>{drag.held=null};
  const keys=e=>{
    const step={ArrowLeft:[-25,0],ArrowRight:[25,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];
    if(step){e.preventDefault();turn(...step)}
  };
  const gone=e=>{e.preventDefault();lost()};
  const events=[["pointerdown",down],["pointermove",move],["pointerup",up],["pointercancel",up],["keydown",keys],["webglcontextlost",gone]];
  for(const [type,handler] of events)canvas.addEventListener(type,handler);
  globalThis.document?.addEventListener("visibilitychange",wake);

  const api={
    id,seconds:line.seconds,stillAt:scene.still,calm,
    get pose(){return pose},get playing(){return playing&&!calm},
    play(){playing=true;wake()},
    pause(){playing=false},
    restart(){clock=0;bubbles.clear();if(calm||!playing)seek(scene.still);wake()},
    seek,turn,resize:redraw,
    dispose(){
      if(disposed)return;
      disposed=true;cancelAnimationFrame(id_);watch?.disconnect();size?.disconnect();
      for(const [type,handler] of events)canvas.removeEventListener(type,handler);
      globalThis.document?.removeEventListener("visibilitychange",wake);
      cast?.dispose();props?.dispose();extra?.dispose?.();
      if(extra)bin(extra.group);
      for(const model of Object.values(models))bin(model);
      sea?.dispose();bubbleMesh.dispose();hoses.forEach(h=>h.mesh.geometry.dispose());hoseMaterial.dispose();
      renderer.dispose();renderer.forceContextLoss();
    },
  };
  // The first picture: the telling moment when nothing is going to move.
  if(calm||!auto)seek(scene.still);else{paint(0,frame(0,0));wake()}
  return api;
}
