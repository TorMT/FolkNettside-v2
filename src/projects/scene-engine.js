// Real-time 3D scene for project pages: shows a checked-in GLB, pulls it apart and lights up one part.
// Loaded on demand from project-scene.js. three.js is served from this site (src/vendor/three/README.md).
import {
  WebGLRenderer,Scene,PerspectiveCamera,PMREMGenerator,DirectionalLight,Color,Group,Mesh,MeshStandardMaterial,
  BufferGeometry,BufferAttribute,Vector3,Box3,DoubleSide,ACESFilmicToneMapping,RoomEnvironment,GLTFLoader,
  MeshoptDecoder,toCreasedNormals,mergeVertices
} from "../vendor/three/three-scene.min.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {sceneLabels,findPart} from "./scene-config.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {createShow} from "../model/explode-show.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {assemblyPlan,buildMoves,offsetAt,matchParts,mainAxis,stepAmount,chainAt,toScene,ramp} from "./scene-assembly.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

const FOV=26,DISTANCE=9,HALF=Math.tan(FOV/2*Math.PI/180)*DISTANCE;
const mix=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-t,4);
const clamp=(value,low,high)=>Math.min(high,Math.max(low,value));
const pause=()=>new Promise(resolve=>setTimeout(resolve));
/**
 * A value that follows another as a well damped spring: it never jumps in place or in speed, does not swing past, and
 * moves the same however unevenly the pictures come. rate: how eagerly, per second.
 */
export function follower(value=0){
  return {value,speed:0,
    to(target,rate,seconds){
      const off=this.value-target,push=(this.speed+rate*off)*seconds,fade=Math.exp(-rate*seconds);
      this.value=target+(off+push)*fade;this.speed=(this.speed-rate*push)*fade;
      return this.value;
    },
    set(next){this.value=next;this.speed=0;return next}
  };
}

// alwaysLabels: callouts also while the model is whole. keepParts: a lit part does not turn the others into an x-ray.
// follow: how far a lit part moves to the middle, 0 to 1. narrowFit: the share of the height a model may fill on phones.
// labelRows: callouts stand in a row over and under a long model instead of at its sides.
// assemble: the parts gather when the model appears; turn it off for a person.
// surface: {material(material,{unit}),frame(seconds)} lets a page give the materials its own finish.
// assembly: the parts leave in the order and along the axes they were fitted (scene-assembly.js), and the opened
// model is kept inside free(), the {left,right,top,bottom} margins in pixels that text and buttons take.
// whole: a motion is shown with the whole model inside free(), without moving in on the part (the front page).
// Without it the parts scatter from the middle, which the diving pages rely on.
// sway: the model rocks this many radians to each side instead of turning all the way round.
/** Reads the GLB into one mesh per part, centred and scaled to a longest side of 2. */
async function loadParts(scene){
  const loader=new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const [gltf,details]=await Promise.all([
    loader.loadAsync(scene.model),
    scene.details?fetch(scene.details).then(response=>response.ok?response.json():null).catch(()=>null):null
  ]);
  const info=new Map((details?.bodies||[]).map(body=>[body.name,body]));
  const root=gltf.scene;
  if((details?.up||scene.up)!=="y")root.rotation.x=-Math.PI/2;
  root.updateMatrixWorld(true);
  const found=[];
  root.traverse(node=>{
    if(!node.isMesh)return;
    let body="";
    for(let up=node;up&&!body;up=up.parent)body=up.userData?.body||"";
    const name=body||node.name||node.parent?.name||"";
    if(!scene.hide.includes(name))found.push({node,name});
  });
  const shared=new Map(),parts=[];
  let started=performance.now();
  for(const {node,name} of found){
    // Quantized positions become plain floats; sharp edges get their own normals.
    if(!shared.has(node.geometry)){
      const source=node.geometry.getAttribute("position"),array=new Float32Array(source.count*3);
      for(let i=0;i<source.count;i++){array[i*3]=source.getX(i);array[i*3+1]=source.getY(i);array[i*3+2]=source.getZ(i)}
      let plain=new BufferGeometry();
      plain.setAttribute("position",new BufferAttribute(array,3));
      if(node.geometry.index)plain.setIndex(node.geometry.index);
      shared.set(node.geometry,mergeVertices(toCreasedNormals(plain,.6),1e-6));
    }
    const geometry=shared.get(node.geometry).clone();
    geometry.applyMatrix4(node.matrixWorld);
    const material=[].concat(node.material)[0],body=info.get(name);
    parts.push({name,label:body?.label||"",geometry,
      color:body?.color||"#"+(material?.color?.getHexString()||"9aa7b0"),
      metalness:body?.color?.15:Math.min(.6,material?.metalness??.1),
      roughness:Math.max(.35,material?.roughness??.5),
      opacity:!body&&material?.transparent?clamp(material.opacity,.18,1):1});
    // Keep the page responsive while a large model is prepared.
    if(performance.now()-started>14){await pause();started=performance.now()}
  }
  if(!parts.length)throw new Error("Modellen har ingen deler");
  const box=new Box3();
  for(const part of parts){part.geometry.computeBoundingBox();box.union(part.geometry.boundingBox)}
  const centre=box.getCenter(new Vector3()),size=box.getSize(new Vector3()),scale=2/Math.max(size.x,size.y,size.z);
  for(const part of parts){
    part.geometry.translate(-centre.x,-centre.y,-centre.z);part.geometry.scale(scale,scale,scale);
    part.geometry.computeBoundingBox();
    const sides=part.geometry.boundingBox.getSize(new Vector3()).toArray().sort((a,b)=>b-a);
    part.size=sides[0]*sides[1];
  }
  Object.assign(parts,{unit:scale,centre,up:details?.up||scene.up,details});
  return parts;
}

export async function createProjectScene(canvas,scene,{reduced=false,offset=()=>({x:0,y:0}),textEdge=()=>0,alwaysLabels=false,keepParts=false,sway=0,follow=.85,narrowFit=.42,labelRows=false,surface=null,assemble=true,
  assembly=false,free=null,whole=false,onMotion=()=>{}}={}){
  // Fails here, before any download, when the browser has no WebGL.
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true});
  let parts;
  try{parts=await loadParts(scene)}catch(error){renderer.dispose();throw error}
  renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  const world=new Scene(),camera=new PerspectiveCamera(FOV,1,1,40),model=new Group();
  const light=scene.view.light,environment=new PMREMGenerator(renderer);
  world.environment=environment.fromScene(new RoomEnvironment(),.04).texture;world.environmentIntensity=.3*light;environment.dispose();
  const key=new DirectionalLight(0xffffff,1.7*light);key.position.set(2.5,5,4);
  const rim=new DirectionalLight(new Color(scene.accent).lerp(new Color("#ffffff"),.55),3.4*Math.sqrt(light));rim.position.set(-4,3,-4);
  const side=new DirectionalLight(0xffffff,2);side.position.set(5,1,-3);
  world.add(key,rim,side,model);

  const materials=new Map(),accent=new Color(scene.accent);
  const ghost=new MeshStandardMaterial({color:0x8fa3b0,transparent:true,opacity:.075,roughness:.8,depthWrite:false,side:DoubleSide});
  const lit=(base)=>{
    const copy=Object.assign(base.clone(),{transparent:false,opacity:1,depthWrite:true,emissive:accent.clone(),emissiveIntensity:keepParts?.5:.22});
    copy.userData={};surface?.material(copy,{unit:parts.unit});
    return copy;
  };
  const meshes=parts.map((part,index)=>{
    const id=[part.color,part.metalness,part.roughness,part.opacity].join();
    if(!materials.has(id))materials.set(id,new MeshStandardMaterial({color:part.color,metalness:part.metalness,roughness:part.roughness,
      transparent:part.opacity<1,opacity:part.opacity,depthWrite:part.opacity===1,side:DoubleSide}));
    const mesh=new Mesh(part.geometry,materials.get(id)),centre=part.geometry.boundingBox.getCenter(new Vector3());
    mesh.userData={centre,base:mesh.material,lag:(index*.37)%1,legs:null,offset:[0,0,0],shift:new Vector3(),
      box:part.geometry.boundingBox,
      radius:part.geometry.boundingBox.getSize(new Vector3()).length()/2,
      // Parts move away from the middle, with a small spread so parts on one axis separate too.
      away:centre.clone().multiplyScalar(1.05).add(new Vector3(0,((index*7)%5-2)*.09,((index*3)%5-2)*.06))};
    model.add(mesh);
    return mesh;
  });
  if(surface)for(const material of materials.values())surface.material(material,{unit:parts.unit});
  const labels=sceneLabels(parts,scene.labels);
  // The drawing's own coordinates (its unit, its up axis) as the scene's.
  const point3=values=>toScene(values,parts.up).map((value,i)=>(value-parts.centre.getComponent(i))*parts.unit);
  const length3=values=>toScene(values,parts.up).map(value=>value*parts.unit);
  const context=new Set(assembly?matchParts(parts,scene.context||[]):[]);
  if(assembly){
    const boxes=parts.map((part,i)=>({name:part.name,label:part.label,min:meshes[i].userData.box.min.toArray(),max:meshes[i].userData.box.max.toArray()}));
    const own=boxes.map((box,i)=>i).filter(i=>!context.has(i));
    const plan=assemblyPlan(own.map(i=>boxes[i]),{moves:buildMoves(parts.details,parts.up),
      overrides:(scene.assembly||[]).map(item=>({...item,move:length3(item.move)}))});
    for(const mesh of meshes)mesh.userData.legs=[];
    own.forEach((i,at)=>{meshes[i].userData.legs=plan[at]});
    meshes.forEach((mesh,i)=>{mesh.userData.context=context.has(i)});
  }
  // The stored plan of how the model comes apart (scripts/plan_explode.mjs) is fetched when it is first needed.
  // Without one, the order above stands.
  let planned=!assembly||!scene.plan,fetching=false,stored=false,show=null,shownAs="";
  // A stored plan is shown with its stages spread over the slider and, when it is long, folded into rows.
  // How it folds depends on the shape of the free area, so it is worked out again when that changes much.
  function staging(){
    if(!stored)return null;
    const margin=margins(),wide=Math.max(120,width-margin.left-margin.right),tall=Math.max(120,height-margin.top-margin.bottom);
    const aspect=clamp(wide/tall,.6,2.4),key=aspect.toFixed(1);
    if(key!==shownAs){
      shownAs=key;
      const own=meshes.filter(mesh=>!mesh.userData.context);
      const made=createShow(own.map(mesh=>({box:{min:mesh.userData.box.min.toArray(),max:mesh.userData.box.max.toArray()},legs:mesh.userData.legs})),
        {view:scene.view,aspect,still:own.length<meshes.length});
      // The size of what is shown along the whole slider, so that the camera can follow it calmly.
      const sizes=Array.from({length:21},(_,i)=>made.size(i/20));
      show={...made,own,sizes};
    }
    return show;
  }
  /** The largest scale at this value from which no step of 5 % of the slider asks for more than 10 % change. */
  function calm(value,most,wide,tall){
    const scales=show.sizes.map(([w,h])=>Math.min(most,wide*.94/w,tall*.94/h));
    const ahead=Math.min(...scales.map((scale,i)=>scale*1.1**Math.abs(value*20-i)));
    // From the whole model it shrinks no faster than that either, though much of the way lies ahead.
    return Math.max(ahead,scales[0]*1.1**(-value*20));
  }
  function fetchPlan(){
    if(planned||fetching)return;
    fetching=true;
    fetch(scene.plan).then(response=>response.ok?response.json():null).catch(()=>null).then(plan=>{
      if(disposed)return;
      planned=true;
      if(plan?.version===1&&plan.legs){
        const hand=new Set((scene.assembly||[]).flatMap(item=>matchParts(parts,item.parts)));
        meshes.forEach((mesh,i)=>{
          if(context.has(i)||hand.has(i))return;
          mesh.userData.legs=(plan.legs[parts[i].name]||[]).map(([x,y,z,a,b])=>({d:length3([x,y,z]),a,b}));
        });
        stretch=longSide();
        stored=true;
      }
      wake();
    });
  }
  // How much the see-through surroundings show: 1 while the model is opened or at work.
  let aside=0;
  const faint=new MeshStandardMaterial({color:0x8fa3b0,transparent:true,opacity:.11,roughness:.8,depthWrite:false,side:DoubleSide});
  let motion=[];
  // The line of a callout ends on the part itself: the point of its surface nearest its middle.
  if(alwaysLabels)for(const {index} of labels){
    const {userData:data,geometry}=meshes[index],points=geometry.getAttribute("position"),spot=new Vector3();
    let nearest=Infinity;
    for(let i=0;i<points.count;i++){
      const away=spot.fromBufferAttribute(points,i).distanceToSquared(data.centre);
      if(away<nearest){nearest=away;data.spot=spot.clone()}
    }
  }
  const spotOf=mesh=>mesh.localToWorld((mesh.userData.spot||mesh.userData.centre).clone());

  let width=0,height=0,pixelRatio=1,quality=1,ceiling=1,rest=0,frames=0,average=16,last=0,timer=0,request=0;
  let age=reduced||!assemble?1:0,yaw=0,tilt=0,spin=0,moved=0,apart=0,wanted=0,focused=-1,zoom=0,zoomTo=1;
  let goal=null,swayAge=0;
  let playing=false,once=false,current=-1,clock=0,weight=0;
  let pointer=[0,0],look=[0,0],dragging=null,visible=true,disposed=false,callouts=[];
  const focusPoint=new Vector3(),point=new Vector3();

  /** The working motions of the scene, ready to be run: parts found, axes and pivots in scene coordinates. */
  function createMotion(list){
    const sum=new Box3();
    const around=indices=>{sum.makeEmpty();for(const i of indices)sum.union(meshes[i].userData.box);return sum};
    return list.map(item=>{
      const moving=new Set(),steps=[];
      for(const step of item.steps){
        const indices=matchParts(parts,step.parts);
        if(!indices.length)continue;
        const pin=typeof step.pivot==="string"?matchParts(parts,[step.pivot]):[];
        const pinBox=pin.length?around(pin).clone():null,box=around(indices);
        const ready={...step,indices,pivot:Array.isArray(step.pivot)?new Vector3(...point3(step.pivot)):(pinBox||box).getCenter(new Vector3())};
        if(step.kind==="move")ready.move=length3(step.move);
        if(step.axis){
          const about=pinBox||box,own={min:about.min.toArray(),max:about.max.toArray()};
          ready.axis=new Vector3(...(step.axis==="auto"?mainAxis(own):toScene(step.axis,parts.up))).normalize();
        }
        if(step.kind==="beam")ready.beam=createBeam(ready.pivot,ready.axis,step.amount*parts.unit,box.getSize(new Vector3()));
        else for(const i of indices)moving.add(i);
        if(step.kind==="beam")for(const i of indices)moving.add(i);
        if(step.kind==="advance"){ready.path=indices.map(i=>meshes[i].userData.centre);if(step.leave)ready.leave=length3(step.leave)}
        steps.push(ready);
      }
      if(!steps.length)return null;
      // The camera follows the project's own parts, not the surroundings that move with them.
      const mine=[...moving].filter(i=>!context.has(i));
      const reach=around(mine.length?mine:[...moving]),centre=reach.getCenter(new Vector3()),radius=reach.getSize(new Vector3()).length()/2;
      return {...item,steps,moving,centre,radius,close:context.size||whole?1:item.zoom||1.8,marks:new Set(Array.isArray(item.mark)?matchParts(parts,item.mark):[]),ghosts:new Set(matchParts(parts,item.ghost))};
    }).filter(Boolean);
  }
  /** Light drawn as thin shells that fade with the distance. */
  function createBeam(from,axis,length,size){
    const group=new Group(),width=Math.min(size.x||1,size.y||1,size.z||1)/2||.05;
    const radius=Math.max(width,Math.max(size.x,size.y,size.z)/2),slices=7,around=40;
    for(let slice=0;slice<slices;slice++){
      const a=slice/slices,b=(slice+1)/slices,points=[],index=[];
      for(const t of [a,b])for(let i=0;i<around;i++){
        const angle=i/around*2*Math.PI,r=radius*.8+t*length*.17;
        points.push(Math.cos(angle)*r,Math.sin(angle)*r,t*length);
      }
      for(let i=0;i<around;i++){const n=(i+1)%around;index.push(i,n,around+i,n,around+n,around+i)}
      const geometry=new BufferGeometry();
      geometry.setAttribute("position",new BufferAttribute(new Float32Array(points),3));geometry.setIndex(index);geometry.computeVertexNormals();
      const material=new MeshStandardMaterial({color:0x000000,emissive:0xfff3d6,emissiveIntensity:1,transparent:true,opacity:0,depthWrite:false,side:DoubleSide,blending:2,roughness:1});
      const shell=new Mesh(geometry,material);
      shell.userData.strength=.3*Math.pow(1-a,1.6)+.015;shell.renderOrder=3;
      group.add(shell);
    }
    group.position.copy(from);group.quaternion.setFromUnitVectors(new Vector3(0,0,1),axis);group.visible=false;
    model.add(group);
    return group;
  }
  const spinBy=model.quaternion.clone();
  /** Puts every mesh where the slider and the running motion want it. */
  function arrange(){
    for(const mesh of meshes){
      const data=mesh.userData;
      offsetAt(data.legs,apart,data.offset);
      data.shift.set(0,0,0);mesh.quaternion.identity();mesh.visible=true;
    }
    const staged=apart>0?staging():null;
    staged?.own.forEach((mesh,i)=>staged.offset(i,apart,mesh.userData.offset));
    const running=motion[current];
    if(running&&weight>0){
      const phase=reduced?.89:(clock%running.seconds)/running.seconds;
      for(const step of running.steps){
        if(step.kind==="turn"||step.kind==="swing"){
          const angle=step.kind==="turn"
            ?reduced?0:clamp(clock-step.from*running.seconds,0,1e6)*step.amount*2*Math.PI
            :stepAmount(step,phase)*step.amount*Math.PI/180*weight;
          if(!angle)continue;
          spinBy.setFromAxisAngle(step.axis,angle);
          for(const i of step.indices){
            const mesh=meshes[i],{shift}=mesh.userData;
            // Turning about the pivot: what was already moved turns with it.
            // A mesh turns about the origin: shift it so that the pivot stays where it is.
            shift.sub(step.pivot).applyQuaternion(spinBy).add(step.pivot);
            mesh.quaternion.premultiply(spinBy);
          }
          continue;
        }
        const amount=stepAmount(step,phase)*weight;
        if(step.kind==="move")for(const i of step.indices){
          const {shift}=meshes[i].userData;
          shift.x+=step.move[0]*amount;shift.y+=step.move[1]*amount;shift.z+=step.move[2]*amount;
        }
        // Each goes along the places of the ones before it in the list.
        else if(step.kind==="advance")for(let i=0;i<step.indices.length;i++){
          const mesh=meshes[step.indices[i]],{shift,centre}=mesh.userData,{at,t,out,gone}=chainAt(i,step.places*amount);
          const a=step.path[at],b=step.path[at+1]||a,leave=step.leave;
          shift.x+=a.x+(b.x-a.x)*t-centre.x+(leave?leave[0]*out:0);
          shift.y+=a.y+(b.y-a.y)*t-centre.y+(leave?leave[1]*out:0);
          shift.z+=a.z+(b.z-a.z)*t-centre.z+(leave?leave[2]*out:0);
          mesh.visible=!gone;
        }
      }
    }
    for(const item of motion)for(const step of item.steps){
      if(!step.beam)continue;
      const on=item===running?stepAmount(step,reduced?.89:(clock%item.seconds)/item.seconds)*weight:0;
      step.beam.visible=on>.01;
      for(const shell of step.beam.children)shell.material.opacity=shell.userData.strength*on;
    }
    for(const mesh of meshes){
      const data=mesh.userData,{offset,shift}=data;
      mesh.position.set(offset[0]+shift.x,offset[1]+shift.y,offset[2]+shift.z);
    }
  }
  const stopMotion=()=>{playing=false;once=false;onMotion(false,current)};
  function advanceMotion(step){
    const running=motion[current];
    if(!running){weight=0;return}
    if(playing&&!reduced){
      clock+=step;
      if(once&&clock>=running.seconds){clock=running.seconds*.9999;playing=false;once=false;current=-1;weight=0;paint();onMotion(false,-1);return}
    }
    weight=reduced?1:Math.min(1,weight+step*2.5);
  }

  motion=createMotion(scene.motion||[]);
  const paint=()=>meshes.forEach((mesh,index)=>{
    const data=mesh.userData,running=motion[current];
    const marked=running&&(running.marks.has(index)||(running.mark===true&&running.moving.has(index)));
    if(index===focused||marked){
      data.lit??=lit(data.base);
      mesh.material=data.lit;mesh.renderOrder=1;
      // The marked ones of many alike are what the eye follows, so they glow more.
      data.lit.emissiveIntensity=running?.marks.has(index)?.95:keepParts?.5:.22;
    }else{
      const around=data.context&&aside>.5&&!running?.moving.has(index);
      const seeThrough=(focused>=0&&!keepParts&&!running?.moving.has(index))||running?.ghosts.has(index);
      mesh.material=around?faint:seeThrough?ghost:data.base;mesh.renderOrder=0;
    }
  });
  const project=vector=>{point.copy(vector).project(camera);return [(point.x+1)/2*width,(1-point.y)/2*height]};

  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    const ratio=Math.max(.4,Math.min(devicePixelRatio||1,1.75)*quality);
    if(w!==width||h!==height||ratio!==pixelRatio){
      width=w;height=h;pixelRatio=ratio;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    return true;
  }
  const opening=follower(),turning=follower(),tilting=follower(),zooming=follower(),looking=[follower(),follower()];
  // The share of the way covered in so many seconds, the same at any frame rate.
  const soft=(rate,seconds)=>reduced?1:1-Math.exp(-rate*seconds);
  const corner=new Vector3(),bounds={left:0,right:0,top:0,bottom:0};
  let fitted=1,fitX=0,fitY=0;
  const fits=[follower(1),follower(),follower()];
  // The side the opened model is longest along: a long one is laid across the free area, where there is most room.
  function longSide(){
    if(!assembly)return null;
    const all=new Box3(),one=new Box3(),shift=[0,0,0];
    for(const mesh of meshes){offsetAt(mesh.userData.legs,1,shift);all.union(one.copy(mesh.userData.box).translate(corner.fromArray(shift)))}
    const sides=all.getSize(new Vector3()).toArray(),long=sides.indexOf(Math.max(...sides)),next=[...sides].sort((a,b)=>b-a)[1];
    return sides[long]>next*1.6?new Vector3().setComponent(long,1):null;
  }
  let stretch=longSide();
  const roll=model.quaternion.clone(),forward=new Vector3(0,0,1);
  let tipped=0;
  const margins=()=>free?.(width<=760)||{left:textEdge()||12,right:12,top:12,bottom:12};
  function lay(){
    const open=ramp(apart,0,.5)*(1-zoom);
    if(stored&&show){
      tipped=apart>0?show.angle(apart).tip*(1-zoom):0;
      model.quaternion.premultiply(roll.setFromAxisAngle(forward,tipped));
      return;
    }
    if(!stretch||open<=0){tipped=0;return}
    corner.copy(stretch).applyEuler(model.rotation);
    let angle=Math.atan2(corner.y,corner.x);
    if(angle>Math.PI/2)angle-=Math.PI;else if(angle<-Math.PI/2)angle+=Math.PI;
    const margin=margins(),steep=Math.atan2(Math.max(120,height-margin.top-margin.bottom),Math.max(120,width-margin.left-margin.right));
    // Not when the long side points at the reader: its direction on the screen then says nothing.
    tipped=((angle<0?-1:1)*steep*.75-angle)*open*ramp(Math.hypot(corner.x,corner.y),.2,.6);
    model.quaternion.premultiply(roll.setFromAxisAngle(forward,tipped));
  }
  /** Keeps the model inside what the text leaves free of the canvas, and centres it there as it opens. */
  function fit(step){
    // A close-up leaves the frame on purpose; a motion seen whole (zoom 1 or less) is still kept inside.
    const held=motion[current]?.close<=1.1?1:1-zoom;
    if(held<.001){fitted=fits[0].set(1);return}
    // With surroundings, the frame closes in on the project's own parts as they open or start to work.
    const margin=margins(),open=Math.max(ramp(apart,0,.18),context.size?aside:0),own=context.size&&open>0;
    const unit=2*HALF/height,s=model.scale.x;
    bounds.left=bounds.bottom=Infinity;bounds.right=bounds.top=-Infinity;
    // In surroundings, a motion is framed on the parts that do it.
    const acting=own&&apart<.01?motion[current]?.moving:null;
    // A long opened model turned towards the reader would reach past the camera before it has been scaled down:
    // it is measured as if smaller, or what it measures means nothing.
    let reach=0;
    for(const mesh of meshes)reach=Math.max(reach,corner.copy(mesh.userData.centre).add(mesh.position).length()+mesh.userData.radius);
    const near0=Math.min(1,DISTANCE*.4/(reach*s||1));
    for(let at=0;at<meshes.length;at++){
      const mesh=meshes[at];
      if(own&&mesh.userData.context||!mesh.visible||acting&&!acting.has(at))continue;
      const {min,max}=mesh.userData.box;
      for(let i=0;i<8;i++){
        corner.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyQuaternion(mesh.quaternion).add(mesh.position).applyEuler(model.rotation).multiplyScalar(s*near0);
        const near=DISTANCE/(DISTANCE-corner.z),x=corner.x*near,y=corner.y*near;
        if(x<bounds.left)bounds.left=x;if(x>bounds.right)bounds.right=x;
        if(y<bounds.bottom)bounds.bottom=y;if(y>bounds.top)bounds.top=y;
      }
    }
    if(near0<1)for(const side of ["left","right","top","bottom"])bounds[side]/=near0;
    const west=(margin.left-width/2)*unit,east=(width/2-margin.right)*unit,south=(margin.bottom-height/2)*unit,north=(height/2-margin.top)*unit;
    // Never larger than the model was drawn (surroundings aside), and smoothly from one frame to the next.
    const by=Math.min(own?mix(1,acting?4.4:4,open):1,Math.max(.1,east-west)/(bounds.right-bounds.left),Math.max(.1,north-south)/(bounds.top-bounds.bottom));
    const settle=(one,to)=>reduced?one.set(to):one.to(to,7,step);
    // Along the slider the camera follows the size of the whole opened model, never a jump.
    const steady=stored&&show&&apart>0&&held===1?Math.min(by,calm(apart,s,east-west,north-south)/s):by;
    fitted=settle(fits[0],steady);
    // Whole, the model stays where the page put it unless that is partly outside; opened, it goes to the middle.
    const place=(at,low,high,from,to)=>mix(low-from*fitted>high-to*fitted?(low+high-(from+to)*fitted)/2:clamp(at,low-from*fitted,high-to*fitted),(low+high-(from+to)*fitted)/2,open);
    const x=place(model.position.x,west,east,bounds.left,bounds.right),y=place(model.position.y,south,north,bounds.bottom,bounds.top);
    fitX=settle(fits[1],x-model.position.x);fitY=settle(fits[2],y-model.position.y);
    model.scale.multiplyScalar(mix(1,fitted,held));
    model.position.x+=fitX*held;model.position.y+=fitY*held;
  }
  function placeModel(step){
    const tall=2*HALF,wide=tall*width/height,narrow=width<=760,enter=1-easeOut(Math.min(1,age)),shift=offset(narrow);
    if(assembly)arrange();
    else{
      const spread=apart+enter*1.5;
      for(const mesh of meshes)mesh.position.copy(mesh.userData.away).multiplyScalar(Math.max(0,spread-mesh.userData.lag*.25*enter));
    }
    for(const mesh of meshes){
      const data=mesh.userData;
      if(data.swellTo===undefined)continue;
      data.swell=mix(data.swell??1,data.swellTo,soft(2.8,step));
      mesh.scale.setScalar(data.swell);mesh.position.addScaledVector(data.centre,1-data.swell);
    }
    const base=narrow?Math.min(wide*.5*scene.view.mobileScale,tall*narrowFit):Math.min(tall*.5,wide*.29)*scene.view.scale;
    // The assembled model comes in calmly; the scattered one gathers from further away.
    model.scale.setScalar(base*(assembly?1-.14*enter:(1-.45*enter)*(1-apart*(narrow?.4:.46))));
    model.position.set(shift.x*wide,shift.y*tall-enter*tall*(assembly?.07:.45),0);
    model.rotation.set(scene.view.pitch+tilt,scene.view.yaw+yaw+enter*(assembly?.45:2.4),0);
    if(assembly)lay();
    const mesh=meshes[focused],running=motion[current];
    // The camera goes to the working parts, or to the lit one.
    zoom=reduced?zooming.set(mesh||running?1:0):zooming.to(mesh||running?1:0,6.5,step);
    if(mesh||running){
      const radius=running?running.radius:mesh.userData.radius;
      zoomTo=mix(zoomTo,running?clamp(.75/radius,.9,running.close):clamp(.6/radius,.8,keepParts?1.12:1.4),soft(6.3,step));
      point.copy(running?running.centre:mesh.userData.centre);
      if(!running)point.add(mesh.position);
      point.multiplyScalar(model.scale.x).applyEuler(model.rotation);
      focusPoint.lerp(point,soft(5.7,step));
    }
    if(zoom>.002){
      const by=follow?mix(1,zoomTo,zoom):1;
      model.scale.multiplyScalar(by);
      model.position.x-=focusPoint.x*by*zoom*follow;model.position.y-=focusPoint.y*by*zoom*follow;
    }
    if(assembly)fit(step);
    model.updateMatrixWorld(true);
  }
  function placeRows(shown){
    const edge=Math.max(8,textEdge()),ys=shown.map(item=>item.y),middle=shown.length>1?ys.slice().sort((a,b)=>a-b)[shown.length>>1]:ys[0]+1,gap=width>760?54:34;
    for(const over of [true,false]){
      const row=shown.filter(item=>(item.y<middle)===over).sort((a,b)=>a.x-b.x);
      if(!row.length)continue;
      const reach=Math.min(...ys),low=Math.max(...ys),line=over?Math.max(24,reach-gap*1.5):Math.min(height-24,low+gap*1.5);
      let from=edge;
      for(const item of row){item.left=Math.max(from,item.x-item.w/2);from=item.left+item.w+8}
      let to=width-8;
      for(const item of row.slice().reverse()){item.left=Math.min(item.left,to-item.w);to=item.left-8}
      for(const item of row){
        const x=item.left+item.w/2,end=line+(over?14:-14);
        item.element.style.transform=`translate(${item.left.toFixed(1)}px,${(line-13).toFixed(1)}px)`;
        item.line.setAttribute("points",`${x.toFixed(1)},${end} ${x.toFixed(1)},${end+(over?10:-10)} ${item.x},${item.y}`);
      }
    }
  }
  const rects=new Float32Array(parts.length*4),spot=new Vector3();
  /** Where each solid part is on the canvas: left, top, right, bottom. */
  function measure(){
    meshes.forEach((mesh,i)=>{
      const {box,context:around}=mesh.userData;
      let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
      if(mesh.visible&&!(around&&aside>.5))for(let n=0;n<8;n++){
        spot.set(n&1?box.max.x:box.min.x,n&2?box.max.y:box.min.y,n&4?box.max.z:box.min.z).applyMatrix4(mesh.matrixWorld).project(camera);
        const x=(spot.x+1)/2*width,y=(1-spot.y)/2*height;
        if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
      }
      rects[i*4]=left;rects[i*4+1]=top;rects[i*4+2]=right;rects[i*4+3]=bottom;
    });
  }
  /** Labels beside the model, each just outside the parts at its height. One without room is left out. */
  function placeOutside(shown){
    measure();
    const edge=Math.max(8,textEdge()),[middle]=project(model.position),used={true:-Infinity,false:-Infinity};
    for(const item of shown.sort((a,b)=>a.y-b.y)){
      const sides=item.x<middle?[true,false]:[false,true];
      let placed=false;
      for(const left of sides){
        const at=Math.max(14,item.y,used[left]+30);
        if(at>height-14)continue;
        let from=Infinity,to=-Infinity;
        for(let i=0;i<rects.length;i+=4)if(rects[i+1]<at+14&&rects[i+3]>at-14){from=Math.min(from,rects[i]);to=Math.max(to,rects[i+2])}
        if(from>to){from=to=item.x}
        const x=left?from-22-item.w:to+22;
        if(x<edge||x+item.w>width-8)continue;
        used[left]=at;placed=true;
        const end=left?x+item.w+5:x-5,bend=left?end+10:end-10;
        item.element.style.transform=`translate(${x.toFixed(1)}px,${(at-13).toFixed(1)}px)`;
        item.line.setAttribute("points",`${end},${at} ${bend},${at} ${item.x},${item.y}`);
        break;
      }
      if(!placed)item.element.style.opacity=item.line.style.opacity=0;
    }
  }
  /** Callouts stand in a column on each side of the model, sorted so the lines do not cross. */
  function placeCallouts(){
    const shown=[];
    callouts.forEach(({element,line},i)=>{
      const label=labels[i];
      // While parts are on their way along the slider, lines to them only cross one another.
      let on=label&&age>=1&&!(stored&&apart>.03&&apart<.97)&&!(assembly&&(current>=0||!meshes[label.index].visible))&&(alwaysLabels||apart>.12)&&(focused<0||focused===label.index)&&(width>760||focused>=0||(alwaysLabels?shown.length<(labelRows?6:5):i<5));
      // A part on the far side of a whole model is hidden by it, and so is its label.
      if(on&&alwaysLabels&&focused<0&&apart<.12)on=spotOf(meshes[label.index]).z>(labelRows?-.3:-.06)*model.scale.x;
      element.style.opacity=line.style.opacity=on?1:0;
      if(!on)return;
      const mesh=meshes[label.index],[x,y]=project(spotOf(mesh));
      shown.push({i,x,y,w:element.offsetWidth,element,line});
    });
    if(!shown.length)return;
    if(labelRows){placeRows(shown);return}
    if(assembly){placeOutside(shown);return}
    const [middle]=project(model.position),reach=width>760?Math.min(width*.36,model.scale.x*height/(2*HALF)*1.12):width*.5-8,gap=width>760?42:32,edge=Math.max(8,textEdge());
    for(const left of [true,false]){
      const column=shown.filter(item=>(item.x<middle)===left).sort((a,b)=>a.y-b.y);
      column.forEach((item,i)=>{item.at=Math.max(i?column[i-1].at+gap:28,item.y-(i?0:gap*column.length*.18))});
      const over=column.length?column.at(-1).at-(height-24):0;
      if(over>0)for(const item of column)item.at-=over;
      for(const item of column){
        const x=left?Math.max(edge,middle-reach-item.w):Math.min(width-item.w-8,middle+reach),end=left?x+item.w+5:x-5,bend=left?end+16:end-16;
        item.element.style.transform=`translate(${x.toFixed(1)}px,${(item.at-13).toFixed(1)}px)`;
        item.line.setAttribute("points",`${end},${item.at} ${bend},${item.at} ${item.x},${item.y}`);
      }
    }
  }
  /** Slow devices get fewer pixels first and then fewer frames, so buttons keep responding. */
  function adapt(now){
    if(last)average=mix(average,Math.min(400,now-last-rest),.2);
    if(++frames<9)return;
    frames=0;
    if(average>42&&quality>.36){
      // What was too much once is not tried again: sharpness that comes and goes looks like trembling.
      ceiling=Math.max(.35,quality*.85);quality=Math.max(.35,quality*.7);
    }else if(average<20&&quality<ceiling&&!rest&&Math.abs(opening.speed)<.01)quality=Math.min(ceiling,quality*1.15);
    rest=quality<.4&&average>60?Math.min(160,average):0;
  }
  let manual=false,time=0,lead=0;
  /** Moves everything on by step seconds. */
  function advance(step){
    time+=step;
    look=looking.map((one,i)=>one.to(pointer[i],6,step));
    camera.position.set(look[0]*.6,-look[1]*.4,DISTANCE);camera.lookAt(0,0,0);camera.updateMatrixWorld();
    age=Math.min(1,age+step/(assembly?.9:1.7));
    if(!assembly)apart=mix(apart,wanted,soft(6.3,step));
    else{
      // Stays whole until it is known how it comes apart.
      const to=planned?wanted:0;
      if(reduced)apart=lead=opening.set(to);
      else{
        // Slow enough at most that each stage is seen.
        lead+=clamp(to-lead,-step*.85,step*.85);
        apart=clamp(opening.to(lead,12,step),0,1);
        if(lead===to&&Math.abs(apart-to)<1e-4&&Math.abs(opening.speed)<1e-3)apart=opening.set(to);
      }
    }
    advanceMotion(step);
    if(context.size){
      const to=wanted>0||apart>.01||current>=0?1:0,was=aside>.5;
      aside=reduced?to:clamp(aside+(to?step:-step)*1.6,0,1);
      if(was!==aside>.5)paint();
    }
    // Opened, the model is held at the angle it was drawn to be seen from.
    const view=motion[current]?.view||(assembly&&wanted>0?scene.view:null);
    // All turning keeps its speed from one way of moving to the next.
    turning.value=yaw;tilting.value=tilt;
    const drift=turn=>{
      turning.speed=mix(turning.speed,turn,soft(3.2,step));
      yaw+=turning.speed*step;tilt=tilting.to(0,1.2,step);
    };
    if(dragging){turning.speed=tilting.speed=0}
    else if(view){
      const to=view.yaw-scene.view.yaw+Math.round((yaw+scene.view.yaw-view.yaw)/(2*Math.PI))*2*Math.PI
        +(stored&&show&&!motion[current]?.view?show.angle(apart).yaw-scene.view.yaw:0),lean=view.pitch-scene.view.pitch;
      yaw=reduced?turning.set(to):turning.to(to,5.5,step);tilt=reduced?tilting.set(lean):tilting.to(lean,5.5,step);
    }
    else if(goal!==null){yaw=reduced?turning.set(goal):turning.to(goal,6.5,step);tilt=reduced?tilting.set(0):tilting.to(0,6.5,step)}
    else if(sway&&!reduced){swayAge+=step;drift(Math.cos(swayAge*.35)*.35*sway)}
    else if(!reduced&&current<0)drift(.14*(1-apart*.8));
    surface?.frame?.(time);
    placeModel(step);
  }
  const draw=()=>{renderer.render(world,camera);placeCallouts()};
  function frame(now){
    if(disposed||manual)return;
    if(!visible||document.hidden){last=0;request=0;return}
    if(rest)timer=setTimeout(()=>{request=requestAnimationFrame(frame)},rest);else request=requestAnimationFrame(frame);
    adapt(now);
    const step=last?Math.min(.1,(now-last)/1000):0;last=now;
    if(!resize())return;
    advance(step);draw();
  }
  const wake=()=>{if(!request&&!disposed){last=0;request=requestAnimationFrame(frame)}};
  const observer=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;if(visible)wake()});
  observer.observe(canvas);
  document.addEventListener("visibilitychange",wake);
  wake();

  return {
    labels:labels.map(item=>item.label),
    /** The titles of the working motions, in the order of the data. */
    motions:motion.map(item=>item.title),
    /** The motion a part takes part in, or -1. */
    motionFor(name){const index=findPart(parts,name);return index<0?-1:motion.findIndex(item=>item.moving.has(index))},
    /** Runs a motion, going on from where it was paused. once: one cycle, then back to the model as drawn. */
    play(index=0,{once:single=false}={}){
      if(!motion[index])return false;
      if(current!==index){current=index;clock=0;weight=0;wanted=0}
      playing=true;once=single&&!reduced;paint();onMotion(true,index);wake();
      return true;
    },
    pause(){if(playing)stopMotion()},
    /** Puts the model back as drawn. */
    stop(){if(current<0)return;current=-1;clock=0;weight=0;stopMotion();paint()},
    /** For still pictures and tests: stops the clock, moves on by so many seconds and draws once. */
    step(seconds){
      manual=true;cancelAnimationFrame(request);clearTimeout(timer);
      if(!resize())return;
      for(let left=seconds;left>1e-6;left-=1/30)advance(Math.min(left,1/30));
      draw();
    },
    setCallouts(items){callouts=items},
    /** For measurements: moves on by one frame of so many seconds without drawing. */
    advance(seconds){manual=true;cancelAnimationFrame(request);clearTimeout(timer);if(resize())advance(seconds)},
    partNames(){return parts.map(part=>part.name)},
    /** Gets the way the model comes apart, so that it is at hand when wanted. */
    prepare(){fetchPlan()},
    /** Seconds a calm opening takes: more for a model with many stages. */
    openingTime(){const shown=stored?staging():null;return shown?clamp(3.6+shown.work*.9,4.5,9):4.5},
    /**
     * Whether the model also looks good all the way open: its parts then stand in one line, not folded into rows, and it
     * has no surroundings that stay behind. null until the plan is known.
     */
    opensWell(){
      if(!planned){fetchPlan();return null}
      if(context.size||parts.length<2)return false;
      const shown=stored?staging():null;
      return !shown||shown.rows===1&&!shown.wrapped;
    },
    explode(value){wanted=clamp(value,0,1);if(wanted>0)fetchPlan()},
    /** Lights up one part by name and shows the others as an x-ray. "" shows everything again. */
    focus(name){focused=name?findPart(parts,name):-1;paint();return focused>=0},
    /** Turns to an angle and stays there. null lets the model move freely again. */
    turnTo(angle){goal=angle===null?null:angle-scene.view.yaw+Math.round((yaw+scene.view.yaw-angle)/(2*Math.PI))*2*Math.PI;spin=0;if(goal===null)swayAge=0},
    /** Grows or shrinks one part around its own middle; 1 is the drawn size. */
    swell(name,size){const mesh=meshes[findPart(parts,name)];if(mesh)mesh.userData.swellTo=size},
    /** Where a part is on the canvas, in CSS pixels, or null. */
    anchor(name){const mesh=meshes[findPart(parts,name)];return mesh&&width?project(spotOf(mesh)):null},
    /** The angle that turns a part towards the reader, or null for a part in the middle. */
    facing(name){
      const at=meshes[findPart(parts,name)]?.userData;
      if(!at)return null;
      const {x,z}=at.spot||at.centre;
      return Math.hypot(x,z)<.1?null:Math.atan2(-x,z);
    },
    look(x,y){pointer=reduced?[0,0]:[x,y]},
    grab(x,y){dragging=[x,y];spin=0;goal=null;moved=performance.now()},
    drag(x,y){
      if(!dragging)return;
      const by=(x-dragging[0])*.008;
      const now=performance.now(),seconds=Math.max(.008,(now-moved)/1000);moved=now;
      yaw+=by;spin=reduced?0:clamp(mix(spin,by/seconds,.5),-4,4);tilt=clamp(tilt+(y-dragging[1])*.004,-1,1);dragging=[x,y];
    },
    release(){if(dragging&&performance.now()-moved<80)turning.speed=spin*.7;dragging=null;spin=0},
    turn(by){yaw+=by},
    dispose(){
      disposed=true;cancelAnimationFrame(request);clearTimeout(timer);observer.disconnect();
      document.removeEventListener("visibilitychange",wake);
      for(const mesh of meshes){mesh.geometry.dispose();mesh.userData.lit?.dispose()}
      for(const item of motion)for(const step of item.steps)for(const shell of step.beam?.children||[]){shell.geometry.dispose();shell.material.dispose()}
      for(const material of materials.values())material.dispose();
      ghost.dispose();faint.dispose();world.environment.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
