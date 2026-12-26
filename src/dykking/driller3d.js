// The 3D drills: who stands where for one moment of the timeline (createCast, no renderer), and the
// picture of it (createView). The steps and their texts are the same as in the drawings.
import {compile,breath,exhaling} from "./driller-core.js";
import {createDiver,loadThree} from "./dykker3d.js";
import {createSea,createBubbleModel,createBubbleMesh} from "./hav3d.js";
import {moveWaterLight} from "./water-light.js";
import {VALVE_PLACES,HAND_PLACES} from "./driller3d-felles.js";
import {gass3d} from "./driller3d-gass.js";
import {ventil3d} from "./driller3d-ventil.js";
import {maske3d,maskSpace,waterUnder} from "./driller3d-maske.js";

export const DRILLS_3D={gassdeling:gass3d,maske:maske3d,ventil:ventil3d};
/** Lengths of the two hoses in metres. They never change; what is not needed hangs in a bend. */
export const HOSE={long:1.9,short:.9};

/** The steps of a drawn variant with the 3D movements in place of the drawn ones. */
export function compile3d(drill,steps){
  if(steps.length!==drill.steps.length)throw new Error(`${drill.id}: ${steps.length} steg i tegningen, ${drill.steps.length} i 3D`);
  return compile(drill.base,steps.map((s,i)=>({name:s.name,gjor:s.gjor,skjer:s.skjer,
    keys:drill.steps[i].keys,move:drill.steps[i].move??s.move,hold:drill.steps[i].hold??s.hold})));
}

const SIDES={R:["H",-1],L:["V",1]};
const SHAPE={rest:"apen",main:"grep",give:"grep",their:"grep",back:"grep",throat:"flat",clasp:"grep",ok:"ok",infl:"grep",maskTop:"flat",low:"apen"};
const GRIPS=["main","give","their","back"];

/** A smooth line through the route with exactly the wanted length (or straight and longer if it cannot reach). */
export function hosePath(T,route,length,sag,samples=44){
  const build=amount=>{
    const points=route.map((p,i)=>{
      const t=i/(route.length-1),free=i>1&&i<route.length-2?Math.sin(Math.PI*t):i===0||i===route.length-1?0:Math.sin(Math.PI*t)*.3;
      return p.clone().addScaledVector(sag,amount*free);
    });
    return new T.CatmullRomCurve3(points,false,"centripetal").getPoints(samples);
  };
  const measure=list=>list.reduce((sum,p,i)=>i?sum+p.distanceTo(list[i-1]):0,0);
  let low=0,high=length,best=build(0);
  if(measure(best)>=length)return best;
  for(let i=0;i<18;i++){
    const mid=(low+high)/2,list=build(mid),long=measure(list);
    if(long>length)high=mid;else low=mid;
    best=list;
    if(Math.abs(long-length)<.004)break;
  }
  return best;
}

/** Everyone in one drill. `apply` poses them for a state and says where everything is. */
export async function createCast(T,drill,{data}={}){
  const divers=await Promise.all(drill.crew.map(colours=>createDiver({...colours,data,T})));
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
  const letters=divers.map((_,i)=>"ab"[i]);
  const turnX=deg=>Q().setFromAxisAngle(V(1,0,0),deg*Math.PI/180);

  const blendPoint=(weights,places,key)=>{
    const out=V();let sum=0;
    for(const name in weights)if(weights[name]>0&&places[name]){out.addScaledVector(places[name][key],weights[name]);sum+=weights[name]}
    return out.multiplyScalar(1/(sum||1));
  };
  const blendQuat=(weights,places)=>{
    let out=null,sum=0;
    for(const name in weights)if(weights[name]>0&&places[name]){
      sum+=weights[name];
      if(!out)out=places[name].q.clone();else out.slerp(places[name].q,weights[name]/sum);
    }
    return out||Q();
  };

  function apply(state,clock=0){
    const s=state,bodies=letters.map((p,i)=>({position:s[`${p}Pos`],yaw:s[`${p}Yaw`],pitch:s[`${p}Pitch`],
      clock,breath:breath(clock+i*2.2),phase:i*2.3,twist:24*(s[`${p}R`].give||0)+9*(s[`${p}R`].clasp||0)}));
    divers.forEach((d,i)=>d.body(bodies[i]));
    // Where each diver looks, then the body once more with the head turned there.
    const eyes=divers.map((d,i)=>{
      const w=s[`${letters[i]}Look`],other=divers[1-i]||d;
      const ahead=d.from("Bryst",0,.05,2.8);
      const forward=d.from("Bryst",0,0,1.2).sub(d.from("Bryst",0,0,.2)).setY(0).normalize();
      const places={ahead:{p:ahead},other:{p:other===d?ahead:other.at("Feste munn")},
        up:{p:d.at("Feste nese").addScaledVector(forward,.6).add(V(0,.75,0))},hand:{p:d.from("Bryst",-.16,-.2,1.2)}};
      return blendPoint(w,places,"p");
    });
    divers.forEach((d,i)=>d.body({...bodies[i],look:eyes[i]}));

    const spots=divers.map(d=>{
      const mouth={p:d.at("Feste munn"),q:d.quat("Hode")},chest=d.quat("Bryst");
      return {mouth,chest,
        out:{p:V(-.015,-.035,.15).applyQuaternion(mouth.q).add(mouth.p),q:mouth.q},
        hang:{p:d.from("Bryst",-.2,-.19,.55),q:chest.clone().multiply(turnX(-62))},
        reserve:{p:d.at("Feste reserve"),q:chest},
        away:{p:d.from("Bryst",-.19,-.11,1.01),q:mouth.q.clone().multiply(turnX(-68))}};
    });
    const valves=divers.map((d,i)=>["Main","Back"].map((which,k)=>{
      const places={...spots[i],other:(spots[1-i]||spots[i]).mouth};
      const w=s[`${letters[i]}${which}`];
      const object=d.valves[k];
      object.position.copy(blendPoint(w,places,"p"));
      // The two mouths face opposite ways, so the turn is always taken the same way round.
      const share=(w.other||0)/VALVE_PLACES.reduce((sum,n)=>sum+(w[n]||0),0);
      object.quaternion.copy(blendQuat({...w,other:0},places));
      if(share>0){
        const round=deg=>Q().setFromAxisAngle(V(0,1,0),deg*Math.PI/180);
        object.quaternion.slerp(round(i?180:-180).multiply(places.other.q.clone()),Math.min(1,share)).premultiply(round((i?-180:180)*share));
      }
      object.updateMatrixWorld(true);
      return object;
    }));
    const grip=(valve,side,kind)=>{
      // A point on the second stage and how the hand lies there, in the valve's own frame.
      const [p,fingers,palm]=kind==="give"
        ?[V(-side*.03,-.022,.05),V(side*.55,.2,-.8),V(side*.8,.55,0)]
        :[V(side*.024,-.037,.036),V(-side,.25,.2),V(0,1,-.2)];
      return {p:p.applyQuaternion(valve.quaternion).add(valve.position),
        fingers:fingers.applyQuaternion(valve.quaternion),palm:palm.applyQuaternion(valve.quaternion)};
    };

    const held=[],palms=divers.map(()=>({}));
    divers.forEach((d,i)=>{
      const chestQ=spots[i].chest,headQ=spots[i].mouth.q;
      const forward=V(0,0,1).applyQuaternion(chestQ).setY(0).normalize();
      // Both divers hold each other's forearm halfway between them; a's hand on top.
      const between=divers.length>1?divers[0].from("Bryst",-.02,-.16,.6).add(divers[1].from("Bryst",-.02,-.16,.6)).multiplyScalar(.5):V();
      for(const key of ["R","L"]){
        const [side,x]=SIDES[key],w=s[`${letters[i]}${key}`];
        const chest=(px,py,pz)=>d.from("Bryst",px,py,pz),dir=(a,b,c)=>V(a,b,c).applyQuaternion(chestQ);
        const elbow=V(x*.8,-.65,-.25).applyQuaternion(d.q);
        const make=(p,fingers,palm,hint=elbow)=>({p,q:d.handQuat(side,fingers,palm),elbow:hint});
        const places={};
        for(const name of HAND_PLACES){
          if(!(w[name]>0))continue;
          if(name==="rest")places[name]=make(chest(x*.085,-.19,.77),dir(-x*.6,.1,.75),dir(-x*.75,-.5,-.1));
          else if(GRIPS.includes(name)){
            const valve=name==="their"?(valves[1-i]||valves[i])[0]:valves[i][name==="back"?1:0];
            const g=grip(valve,x,name);
            places[name]=make(g.p,g.fingers,g.palm);
          }else if(name==="throat"){
            const sway=(s.slice||0)*Math.sin(clock*5.2)*.085;
            places[name]=make(chest(sway,-.082,.705),dir(-x,0,.3),dir(0,-1,0),V(x,-.5,0).applyQuaternion(d.q));
          }else if(name==="clasp"){
            const own=V(-1,0,0).applyQuaternion(d.group.quaternion).setY(0).normalize();
            places[name]=make(between.clone().addScaledVector(forward,.125).addScaledVector(own,.008),
              forward.clone().add(V(0,-.1,0)),own.clone().negate(),V(x,-.35,0).applyQuaternion(d.q));
          }else if(name==="ok")places[name]=make(chest(x*.21,.03,.93),dir(0,1,.25),dir(0,0,1),V(x,-.8,0).applyQuaternion(d.q));
          else if(name==="infl")places[name]=make(chest(x*.13,-.2,.54),dir(-x*.2,.3,1),dir(-x,0,0));
          else if(name==="maskTop")places[name]=make(d.at("Feste maske topp").add(V(x*.012,.012,.008).applyQuaternion(headQ)),
            V(-x*.55,.8,-.1).applyQuaternion(headQ),V(-x*.5,0,-1).applyQuaternion(headQ),V(x,-.7,.1).applyQuaternion(d.q));
          else places[name]=make(chest(x*.17,-.33,.68),dir(-x*.3,-.2,.9),dir(-x,0,0));
        }
        const target=blendPoint(w,places,"p"),best=Object.keys(w).reduce((a,b)=>w[b]>w[a]?b:a);
        d.arm(side,{p:target,q:blendQuat(w,places),elbow:blendPoint(w,places,"elbow"),shape:w[best]>.8?SHAPE[best]:"apen"});
        palms[i][key]=target;
        const gripping=Math.max(w.back||0,(w.main||0)+(w.give||0)+(w.their||0));
        if(gripping>.999)held.push({diver:i,side,target,valve:w.their>.5?valves[1-i][0]:valves[i][w.back>.5?1:0]});
      }
    });

    const hoses=[];
    divers.forEach((d,i)=>{
      const chestQ=spots[i].chest,dir=(a,b,c)=>V(a,b,c).applyQuaternion(chestQ),chest=(x,y,z)=>d.from("Bryst",x,y,z);
      valves[i].forEach((valve,k)=>{
        const start=d.at(k?"Feste slange V":"Feste slange H");
        const end=V(-.058,-.002,.04).applyQuaternion(valve.quaternion).add(valve.position);
        const inlet=end.clone().add(V(-.07,0,-.01).applyQuaternion(valve.quaternion));
        const first=start.clone().add(dir(k?.02:-.06,.02,0));
        let middle;
        if(k)middle=[chest(.02,.13,.58),chest(-.12,.06,.62),chest(-.135,-.03,.68)];
        else{
          // Stowed: down the right side, across the chest, up on the left, behind the neck and in from the right.
          middle=[chest(-.2,.11,.48),chest(-.2,-.08,.36),chest(-.04,-.17,.42),chest(.14,-.11,.53),chest(.13,.04,.63),chest(-.02,.17,.62),chest(-.18,.06,.73)];
          // Handing over pulls it out into one long bend on the right side.
          const free=1-(s[`${letters[i]}Main`].mouth||0);
          if(free>0)middle=middle.map((p,n)=>{
            const t=(n+1)/(middle.length+1);
            return p.lerp(first.clone().lerp(inlet,t).add(dir(-.24*Math.sin(Math.PI*t),-.05*Math.sin(Math.PI*t),0)),free);
          });
        }
        const points=hosePath(T,[start,first,...middle,inlet,end],k?HOSE.short:HOSE.long,dir(-.35,-1,0).normalize());
        hoses.push({points,start,end,length:k?HOSE.short:HOSE.long});
      });
    });

    const emit=[],breathing=[];
    divers.forEach((d,i)=>{
      const mouth=spots[i].mouth.p;
      // Whichever second stage is at this mouth, also one that comes from the other diver.
      const inMouth=valves.flat().find(v=>v.position.distanceTo(mouth)<.035);
      breathing.push(Boolean(inMouth));
      if(inMouth){
        if(exhaling(clock+i*2.4))emit.push({id:`out${i}`,p:V(0,-.045,.045).applyQuaternion(inMouth.quaternion).add(inMouth.position),rate:46,size:.011,spread:.03});
      }else emit.push({id:`lips${i}`,p:V(0,0,.012).applyQuaternion(spots[i].mouth.q).add(mouth),rate:16,size:.0055,spread:.008});
      if(s.purge>.5)emit.push({id:`purge${i}`,p:V(0,-.02,.07).applyQuaternion(valves[i][1].quaternion).add(valves[i][1].position),rate:60,size:.01,spread:.03});
      if(s.vent>.5&&s[`${letters[i]}L`].infl>.9)emit.push({id:`vest${i}`,p:palms[i].L.clone().add(V(0,.07,0)),rate:14,size:.012,spread:.02});
    });

    const places={mid:{p:spots[0].mouth.p.clone().add((spots[1]||spots[0]).mouth.p).multiplyScalar(.5).add(V(0,-.12,0))},
      aMouth:{p:spots[0].mouth.p},bMouth:{p:(spots[1]||spots[0]).mouth.p},aR:{p:palms[0].R},bR:{p:(palms[1]||palms[0]).R},
      bThroat:{p:(divers[1]||divers[0]).from("Bryst",0,-.05,.73)},face:{p:divers[0].at("Feste nese").add(V(0,.022,-.02).applyQuaternion(spots[0].mouth.q))},
      chest:{p:divers[0].from("Bryst",0,-.1,.78)},bChest:{p:(divers[1]||divers[0]).from("Bryst",0,-.1,.78)}};
    const cam=s.cam,target=blendPoint(cam.t,places,"p"),az=cam.az*Math.PI/180,el=cam.el*Math.PI/180;
    return {divers,valves,spots,palms,held,hoses,emit,breathing,hud:drill.hud(s,{breathing}),
      camera:{target,az,el,distance:cam.d}};
  }

  return {divers,apply,dispose(){divers.forEach(d=>d.dispose())}};
}

/** A tube whose line moves every frame, without new buffers. */
function createTube(T,material,radius,samples=44,sides=9){
  const geometry=new T.BufferGeometry(),count=(samples+1)*(sides+1);
  const position=new T.BufferAttribute(new Float32Array(count*3),3),normal=new T.BufferAttribute(new Float32Array(count*3),3);
  const index=[];
  for(let i=0;i<samples;i++)for(let j=0;j<sides;j++){
    const a=i*(sides+1)+j,b=a+sides+1;index.push(a,a+1,b,b,a+1,b+1);
  }
  geometry.setAttribute("position",position);geometry.setAttribute("normal",normal);geometry.setIndex(index);
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
  const t=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3();
  return {mesh,update(points){
    for(let i=0;i<=samples;i++){
      const p=points[i];
      t.subVectors(points[Math.min(samples,i+1)],points[Math.max(0,i-1)]).normalize();
      if(!i)n.set(0,0,1).cross(t).lengthSq()<1e-4&&n.set(1,0,0).cross(t);
      // The frame is carried along the line, so the tube never twists.
      n.addScaledVector(t,-n.dot(t)).normalize();b.crossVectors(t,n);
      const thick=radius*(i<2||i>samples-2?1.45:1);
      for(let j=0;j<=sides;j++){
        const a=j/sides*Math.PI*2,k=i*(sides+1)+j;
        o.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));
        normal.setXYZ(k,o.x,o.y,o.z);position.setXYZ(k,p.x+o.x*thick,p.y+o.y*thick,p.z+o.z*thick);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  }};
}

function createMaskWater(T,diver){
  const parts=maskSpace(),group=new T.Group(),rest=diver.rest.Hode;
  const body=new T.MeshBasicMaterial({color:"#1f9be0",transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide});
  const top=new T.MeshBasicMaterial({color:"#bdf0ff",transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});
  const edge=new T.LineBasicMaterial({color:"#ffffff",transparent:true,opacity:.95});
  const meshes=[new T.Mesh(new T.BufferGeometry(),body),new T.Mesh(new T.BufferGeometry(),top),new T.LineSegments(new T.BufferGeometry(),edge)];
  meshes.forEach((m,i)=>{m.frustumCulled=false;m.renderOrder=1+i*.1;group.add(m)});
  const fill=(mesh,list)=>{mesh.geometry.dispose();mesh.geometry=new T.BufferGeometry().setFromPoints(list.map(p=>new T.Vector3(...p)))};
  const fan=polygons=>polygons.flatMap(f=>f.slice(2).flatMap((p,i)=>[f[0],f[i+1],p]));
  return {group,
    update(fraction,clock){
      group.visible=fraction>.004;
      if(!group.visible)return;
      const bone=diver.bones.Hode,v=new T.Vector3();
      const world=parts.map(part=>part.map(face=>face.map(([x,y,z])=>v.set(x-rest.x,y-rest.y,z-rest.z).applyMatrix4(bone.matrixWorld).toArray())));
      const ys=world.flat(2).map(p=>p[1]),low=Math.min(...ys),high=Math.max(...ys);
      // Half full reaches half way up the glass, with a small tremble.
      const level=low+(high-low)*fraction+Math.sin(clock*3.1)*.0006;
      const {faces,tops}=waterUnder(world,level);
      fill(meshes[0],fan(faces));fill(meshes[1],fan(tops));
      fill(meshes[2],tops.flatMap(f=>f.flatMap((p,i)=>[p,f[(i+1)%f.length]])));
    },
    dispose(){meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()})},
  };
}

// Only one 3D picture lives at a time; taking it over throws the old one away.
let owner=null;
const release=view=>{if(owner===view)owner=null};

/** The picture of one drill in `canvas`. `lost` is called if another drill takes over or WebGL goes away. */
export async function createView(canvas,id,{lost=()=>{},data}={}){
  const T=await loadThree(),drill=DRILLS_3D[id];
  // Fails here when the browser has no WebGL.
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
  let cast;
  try{cast=await createCast(T,drill,{data})}catch(error){renderer.dispose();throw error}
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.6,.06,90),sea=createSea(T);
  scene.add(sea.group);
  const hoseMaterial=sea.patch(new T.MeshStandardMaterial({color:"#14181c",roughness:.5,metalness:.1}),.3);
  const tubes=[];
  cast.divers.forEach((d,i)=>{
    scene.add(d.group,...d.valves);
    for(const root of [d.group,...d.valves])root.traverse(o=>{
      if(!o.isMesh)return;
      // The drawing colours of the masks and the glass, so the face shows through.
      if(o.material.transparent){o.material.opacity=Math.min(o.material.opacity,id==="maske"?.13:.3);o.material.depthWrite=false;o.renderOrder=2}
      sea.patch(o.material,.42);
    });
    for(let k=0;k<2;k++){
      const tube=createTube(T,hoseMaterial,k?.0085:.0098);tubes.push(tube);scene.add(tube.mesh);
    }
  });
  const bubbles=createBubbleModel(),bubbleMesh=createBubbleMesh(T);scene.add(bubbleMesh.mesh);
  const water=id==="maske"?createMaskWater(T,cast.divers[0]):null;
  if(water)scene.add(water.group);
  const air=createBubbleModel(60),airMesh=id==="maske"?createBubbleMesh(T,60):null;
  if(airMesh)scene.add(airMesh.mesh);

  let width=0,height=0,ratio=0,quality=1,average=16,frames=0,last=0,disposed=false;
  const drag={az:0,el:0,held:null,index:-1,back:false};
  const down=e=>{if(e.button>0)return;drag.held=[e.clientX,e.clientY];drag.back=false;canvas.setPointerCapture?.(e.pointerId)};
  const move=e=>{
    if(!drag.held)return;
    drag.az-=(e.clientX-drag.held[0])*.008;drag.el=Math.max(-.7,Math.min(.9,drag.el+(e.clientY-drag.held[1])*.006));
    drag.held=[e.clientX,e.clientY];view.onDrag?.();
  };
  const up=()=>{drag.held=null};
  const gone=e=>{e.preventDefault();lost(true)};
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);
  canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);
  canvas.addEventListener("webglcontextlost",gone);
  // The arrow keys turn the picture for those who do not drag.
  const keys=e=>{
    const step={ArrowLeft:[.2,0],ArrowRight:[-.2,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
    if(!step)return;
    e.preventDefault();drag.az+=step[0];drag.el=Math.max(-.7,Math.min(.9,drag.el+step[1]));drag.back=false;view.onDrag?.();
  };
  canvas.addEventListener("keydown",keys);

  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    const wanted=Math.max(.45,Math.min(globalThis.devicePixelRatio||1,1.75)*quality);
    if(w!==width||h!==height||wanted!==ratio){
      width=w;height=h;ratio=wanted;
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    return true;
  }
  // Slow machines get fewer pixels; see adapt in src/projects/scene-engine.js.
  function adapt(){
    const now=performance.now();
    if(last&&now-last<400)average+=(now-last-average)*.2;
    last=now;
    if(++frames<12)return;
    frames=0;
    if(average>42&&quality>.4)quality=Math.max(.4,quality*.72);
    else if(average<20&&quality<1)quality=Math.min(1,quality*1.15);
  }

  let pose=null;
  function paint(state,clock){
    if(disposed||!resize())return null;
    const {target,az,el,distance}=pose.camera;
    // A square picture keeps the same width in view as far as it can.
    const far=distance*Math.max(1,Math.pow(1.45/camera.aspect,.62));
    const a=az+drag.az,e=Math.max(-.9,Math.min(1.35,el+drag.el));
    camera.position.set(target.x+Math.sin(a)*Math.cos(e)*far,target.y+Math.sin(e)*far,target.z+Math.cos(a)*Math.cos(e)*far);
    camera.lookAt(target);camera.updateMatrixWorld();
    sea.update(clock,camera);moveWaterLight(clock);
    bubbleMesh.draw(bubbles.list);airMesh?.draw(air.list);
    renderer.render(scene,camera);
    return pose;
  }
  // Air from the nose rises inside the mask, and water is pushed out under the lower edge.
  function maskAir(state,delta){
    if(!airMesh)return;
    const d=cast.divers[0],head=pose.spots[0].mouth.q,at=(x,y,z)=>d.at("Feste nese").add(new T.Vector3(x,y,z).applyQuaternion(head));
    const on=state.blow>.6;
    air.step(delta,on?[{id:"nose",p:at(0,.006,-.012),rate:30,size:.0028,spread:.012,life:.34}]:[]);
    for(const b of air.list)b.y-=delta*.03;
    if(on&&state.water>.005)bubbles.step(delta,[{id:"drain",p:at(0,-.004,-.03),rate:55,size:.0046,spread:.025,life:1.6}]);
  }
  const advance=(state,clock,delta)=>{
    bubbles.step(delta,pose.emit);
    maskAir(state,delta);
    water?.update(state.water,clock);
  };
  function set(state,clock){
    pose=cast.apply(state,clock);
    pose.hoses.forEach((h,i)=>tubes[i].update(h.points));
  }

  const view={
    canvas,cast,sea,
    /** Takes over as the one live picture; the one that was live is thrown away. */
    claim(){const old=owner;owner=view;if(old&&old!==view){old.dispose();old.lost()}},
    get camera(){return camera},get pose(){return pose},
    render(state,{clock=0,delta=0,index=0}={}){
      if(disposed)return null;
      // A new step takes the camera back to the planned view.
      if(index!==drag.index){drag.index=index;drag.back=true}
      if(drag.back&&!drag.held){const k=Math.exp(-delta*3.2);drag.az*=k;drag.el*=k;if(!delta){drag.az=drag.el=0}}
      if(delta)adapt();
      set(state,clock);advance(state,clock,delta);
      return paint(state,clock);
    },
    /** A still picture with bubbles in it, as if it had run for a moment. */
    still(stateAtTime,clock,index){
      if(disposed)return null;
      bubbles.clear();air.clear();drag.index=index;drag.az=drag.el=0;
      for(let i=60;i>=0;i--){const t=clock-i*.05;set(stateAtTime,t);advance(stateAtTime,t,.05)}
      return paint(stateAtTime,clock);
    },
    dispose(){
      if(disposed)return;
      disposed=true;release(view);
      canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);
      canvas.removeEventListener("webglcontextlost",gone);canvas.removeEventListener("keydown",keys);
      cast.dispose();sea.dispose();bubbleMesh.dispose();airMesh?.dispose();water?.dispose();
      tubes.forEach(t=>t.mesh.geometry.dispose());hoseMaterial.dispose();
      renderer.dispose();renderer.forceContextLoss();
    },
  };
  view.lost=lost;
  return view;
}
