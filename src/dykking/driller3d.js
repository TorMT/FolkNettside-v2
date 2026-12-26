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
/** Hose lengths in metres: the giver's long one, an ordinary primary and the reserve. They never change. */
export const HOSE={long:1.5,main:1.05,short:.66};
const SEGMENTS=44,HOSE_RADIUS=.011;
/** The steps of a drawn variant with the 3D movements in place of the drawn ones. */
export function compile3d(drill,steps){
  if(steps.length!==drill.steps.length)throw new Error(`${drill.id}: ${steps.length} steg i tegningen, ${drill.steps.length} i 3D`);
  return compile(drill.base,steps.map((s,i)=>({name:s.name,gjor:s.gjor,skjer:s.skjer,
    keys:drill.steps[i].keys,move:drill.steps[i].move??s.move,hold:drill.steps[i].hold??s.hold})));
}

const SIDES={R:["H",-1],L:["V",1]};
const SHAPE={rest:"apen",main:"grep",give:"grep",their:"grep",back:"grep",throat:"flat",clasp:"grep",ok:"ok",infl:"grep",maskTop:"flat",low:"apen"};
const GRIPS=["main","give","their","back"];

/** A smooth line through the route, bent out along `sag` until it has the wanted length. */
function guess(T,route,length,sag){
  const build=amount=>new T.CatmullRomCurve3(route.map((p,i)=>
    p.clone().addScaledVector(sag,i>1&&i<route.length-2?amount*Math.sin(Math.PI*i/(route.length-1)):0)),false,"centripetal").getPoints(SEGMENTS);
  const measure=list=>list.reduce((sum,p,i)=>i?sum+p.distanceTo(list[i-1]):0,0);
  let low=0,high=length,best=build(0);
  if(measure(best)>=length)return best;
  for(let i=0;i<16;i++){
    const mid=(low+high)/2,list=build(mid),long=measure(list);
    if(long>length)high=mid;else low=mid;
    best=list;
    if(Math.abs(long-length)<.004)break;
  }
  return best;
}
/**
 * The hose itself: the guess relaxed until it keeps its length, bends softly and lies outside the bodies.
 * A fixed number of passes, so the same pose always gives the same hose. `solids` are [from,to,radius].
 */
export function hosePath(T,route,length,sag,solids=[]){
  const points=guess(T,route,length,sag),n=points.length-1,rest=length/n,PIN=2;
  // The hose leaves its fittings straight, in steps of the same length as the rest of it.
  for(const [end,step,toward] of [[0,1,route[1]],[n,-1,route.at(-2)]]){
    const out=toward.clone().sub(points[end]).normalize();
    for(let k=1;k<=PIN;k++)points[end+step*k].copy(points[end]).addScaledVector(out,rest*k);
  }
  // Plain numbers from here: this runs for every hose in every frame.
  const P=new Float64Array(points.length*3),Q=new Float64Array(points.length*3);
  points.forEach((p,i)=>p.toArray(P,i*3));
  const lo=PIN+1,hi=n-PIN-1;
  const walls=solids.map(([a,b,r])=>[a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,r+HOSE_RADIUS,1/(a.distanceToSquared(b)||1)]);
  const clear=()=>{
    for(let i=5;i<n-4;i++){
      const k=i*3;
      for(const [ax,ay,az,bx,by,bz,want,inverse] of walls){
        const px=P[k]-ax,py=P[k+1]-ay,pz=P[k+2]-az,t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)*inverse));
        const dx=px-bx*t,dy=py-by*t,dz=pz-bz*t,square=dx*dx+dy*dy+dz*dz;
        if(square<want*want&&square>1e-10){
          const out=want/Math.sqrt(square)-1;
          P[k]+=dx*out;P[k+1]+=dy*out;P[k+2]+=dz*out;
        }
      }
    }
  };
  const link=i=>{
    const a=i*3,b=a+3,wa=i>=lo&&i<=hi?1:0,wb=i+1>=lo&&i+1<=hi?1:0;
    if(!(wa+wb))return;
    const dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],far=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,k=(far-rest)/far/(wa+wb);
    P[a]+=dx*k*wa;P[a+1]+=dy*k*wa;P[a+2]+=dz*k*wa;P[b]-=dx*k*wb;P[b+1]-=dy*k*wb;P[b+2]-=dz*k*wb;
  };
  const stretch=()=>{for(let i=0;i<n;i++)link(i);for(let i=n-1;i>=0;i--)link(i)};
  // Stiffness: each point moves toward the middle of those two steps away.
  const soften=(amount,reach)=>{
    Q.set(P);
    for(let i=lo;i<=hi;i++){
      const r=Math.min(reach,i,n-i);
      for(let c=0;c<3;c++)P[i*3+c]+=((Q[(i-r)*3+c]+Q[(i+r)*3+c])/2-Q[i*3+c])*amount;
    }
  };
  const slack=[sag.x*.0026,sag.y*.0026,sag.z*.0026];
  for(let pass=0;pass<40;pass++){
    soften(.3,2);
    // What is slack hangs.
    for(let i=lo;i<=hi;i++)for(let c=0;c<3;c++)P[i*3+c]+=slack[c];
    stretch();stretch();
    if(pass%2)clear();
  }
  for(let pass=0;pass<90;pass++){
    if(pass%2===0)soften(.35,pass<60?4:2);
    stretch();
    if(pass<80&&pass%5===0)clear();
  }
  points.forEach((p,i)=>p.fromArray(P,i*3));
  return points;
}
/** What a hose may not pass through: head, neck, trunk, tank and arms of one diver. */
function solidsOf(d){
  const at=(bone,x,y,z)=>d.from(bone,x,y,z),list=[
    [at("Hode",0,.07,.75),at("Hode",0,.07,.77),.11],[at("Hals",0,.015,.56),at("Hode",0,.05,.69),.065],
    [at("Bryst",.065,0,.02),at("Bryst",.065,0,.46),.11],[at("Bryst",-.065,0,.02),at("Bryst",-.065,0,.46),.11],
    [at("Bryst",0,.28,.02),at("Bryst",0,.28,.58),.095]];
  for(const s of ["V","H"])list.push([d.at(`Overarm${s}`),d.at(`Underarm${s}`),.062],[d.at(`Underarm${s}`),d.at(`Hand${s}`),.05]);
  return list;
}

/** Where the camera stands for a pose, in a picture of this shape. A narrow one stands further off. */
export function cameraPosition(T,{target,az,el,distance},aspect=1.6,turn={az:0,el:0}){
  const far=distance*Math.max(1,Math.pow(1.45/aspect,.62)),a=az+turn.az,e=Math.max(-.9,Math.min(1.35,el+turn.el));
  return new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(far).add(target);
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
      clock,breath:breath(clock+i*2.2),phase:i*2.3,twist:24*(s[`${p}R`].give||0)+9*(s[`${p}Main`].other||0)+9*(s[`${p}R`].clasp||0)}));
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
        hang:{p:d.from("Bryst",-.22,-.34,.76),q:chest.clone().multiply(turnX(-62))},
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
          // Fingertips flat on the upper edge of the frame, the elbow out and down.
          else if(name==="maskTop")places[name]=make(d.at("Feste maske topp").add(V(x*.062,.012,.004).applyQuaternion(headQ)),
            V(-x,.12,.05).applyQuaternion(headQ),V(0,-.35,-1).applyQuaternion(headQ),V(x,-.8,-.15).applyQuaternion(d.q));
          else places[name]=make(chest(x*.17,-.33,.68),dir(-x*.3,-.2,.9),dir(-x,0,0));
        }
        const target=blendPoint(w,places,"p"),best=Object.keys(w).reduce((a,b)=>w[b]>w[a]?b:a);
        d.arm(side,{p:target,q:blendQuat(w,places),elbow:blendPoint(w,places,"elbow"),shape:w[best]>.8?SHAPE[best]:"apen"});
        palms[i][key]=target;
        const gripping=Math.max(w.back||0,(w.main||0)+(w.give||0)+(w.their||0));
        if(gripping>.999)held.push({diver:i,side,target,valve:w.their>.5?valves[1-i][0]:valves[i][w.back>.5?1:0]});
      }
    });

    const hoses=[],solids=divers.flatMap(solidsOf);
    divers.forEach((d,i)=>{
      const chestQ=spots[i].chest,dir=(a,b,c)=>V(a,b,c).applyQuaternion(chestQ),chest=(x,y,z)=>d.from("Bryst",x,y,z);
      valves[i].forEach((valve,k)=>{
        const start=d.at(k?"Feste slange V":"Feste slange H");
        const end=V(-.058,-.002,.04).applyQuaternion(valve.quaternion).add(valve.position);
        const inlet=end.clone().add(V(-.055,0,0).applyQuaternion(valve.quaternion));
        const length=k?HOSE.short:drill.long===i?HOSE.long:HOSE.main;
        const first=start.clone().add(dir(k?.035:-.055,.005,-.01));
        // The reserve comes over the right shoulder; the primary runs under the right arm, a long one with a turn by the waist.
        const middle=k?[chest(-.1,.1,.61),chest(-.18,-.02,.62)]
          :length>1.2?[chest(-.2,.11,.45),chest(-.23,0,.22),chest(-.24,-.17,.28),chest(-.22,-.19,.5)]
          :[chest(-.19,.11,.5),chest(-.23,-.07,.4),chest(-.2,-.16,.6)];
        const points=hosePath(T,[start,first,...middle,inlet,end],length,(k?dir(-1,-.15,.2):dir(-.45,-1,0)).normalize(),solids);
        hoses.push({points,start,end,length,solids});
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

    const body=valve=>V(0,0,.045).applyQuaternion(valve.quaternion).add(valve.position);
    const places={aMain:{p:body(valves[0][0])},aBack:{p:body(valves[0][1])},
      mid:{p:spots[0].mouth.p.clone().add((spots[1]||spots[0]).mouth.p).multiplyScalar(.5).add(V(0,-.12,0))},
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

/** The water and the air inside the mask, and the water that is driven out under the lower edge. */
function createMaskWater(T,diver){
  const parts=maskSpace(),group=new T.Group(),rest=diver.rest.Hode,V=()=>new T.Vector3();
  const skin=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  // Water, its surface, the bright line where it meets the mask, and the air above it.
  const meshes=[skin("#35c4ff",.56),skin("#bff2ff",.72),skin("#ffffff",1),skin("#ffffff",.13)].map((material,i)=>{
    const mesh=new T.Mesh(new T.BufferGeometry(),material);mesh.frustumCulled=false;mesh.renderOrder=[1.1,1.2,1.3,1][i];group.add(mesh);return mesh;
  });
  const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),skin("#7fdcff",.9),70),dummy=new T.Object3D();
  drops.frustumCulled=false;drops.renderOrder=4;drops.count=0;group.add(drops);
  const fill=(mesh,list)=>{mesh.geometry.dispose();mesh.geometry=new T.BufferGeometry().setFromPoints(list.map(p=>new T.Vector3(...p)))};
  const fan=polygons=>polygons.flatMap(f=>f.slice(2).flatMap((p,i)=>[f[0],f[i+1],p]));
  const flip=list=>list.map(part=>part.map(face=>face.map(([x,y,z])=>[x,-y,z])));
  return {group,
    update(fraction,clock,blow){
      group.visible=fraction>.004||blow>.05;
      const bone=diver.bones.Hode,v=V(),at=(x,y,z)=>v.set(x-rest.x,y-rest.y,z-rest.z).applyMatrix4(bone.matrixWorld);
      const world=parts.map(part=>part.map(face=>face.map(p=>at(...p).toArray())));
      const ys=world.flat(2).map(p=>p[1]),low=Math.min(...ys),high=Math.max(...ys);
      // Half full reaches half way up the glass, with a small tremble that grows while air is blown in.
      const level=low+(high-low)*fraction+Math.sin(clock*(3+blow*9))*(.0005+blow*.0006);
      const wet=fraction>.004,{faces,tops}=wet?waterUnder(world,level):{faces:[],tops:[]};
      fill(meshes[0],fan(faces));fill(meshes[1],fan(tops));
      fill(meshes[2],tops.flatMap(f=>f.flatMap((a,i)=>{
        const b=f[(i+1)%f.length],up=p=>[p[0],p[1]+.0022,p[2]];
        return [a,b,up(b),a,up(b),up(a)];
      })));
      const dry=waterUnder(flip(world),-level);
      fill(meshes[3],blow>.05?fan(flip([dry.faces]).flat()):[]);
      // A stream of water out under the lower edge.
      const out=wet&&blow>.6;
      drops.count=out?70:0;
      if(out){
        const lip=at(0,.064,.85).clone(),ahead=V().set(0,0,1).applyQuaternion(diver.quat("Hode"));
        for(let i=0;i<70;i++){
          const u=(clock*2.1+i/70)%1,side=Math.sin(i*12.9)*.022*(1+u);
          dummy.position.copy(lip).addScaledVector(ahead,.012+u*.035+Math.sin(i*7.1)*.004);
          dummy.position.y-=.004+u*u*.085+u*.012;
          dummy.position.addScaledVector(V().set(1,0,0).applyQuaternion(diver.quat("Hode")),side);
          dummy.scale.setScalar(.0036*(1-u*.55)*(.6+Math.abs(Math.sin(i*3.3))*.6));
          dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
        }
        drops.instanceMatrix.needsUpdate=true;
      }
      return high;
    },
    dispose(){meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()});drops.geometry.dispose();drops.material.dispose();drops.dispose()},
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
      if(o.material.transparent){o.material.opacity=Math.min(o.material.opacity,id==="maske"?.04:.22);o.material.depthWrite=false;o.renderOrder=2}
      // Skin, lips and eyes are not woven.
      let part=o;
      while(part&&!/^Ansikt/.test(part.userData?.body||part.name))part=part.parent;
      sea.patch(o.material,.42,!part);
    });
    for(let k=0;k<2;k++){
      const tube=createTube(T,hoseMaterial,k?.0085:.0098,SEGMENTS);tubes.push(tube);scene.add(tube.mesh);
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
    camera.position.copy(cameraPosition(T,pose.camera,camera.aspect,drag));
    camera.lookAt(pose.camera.target);camera.updateMatrixWorld();
    sea.update(clock,camera);moveWaterLight(clock);
    bubbleMesh.draw(bubbles.list);airMesh?.draw(air.list);
    renderer.render(scene,camera);
    return pose;
  }
  // Air from the nose rises inside the mask and collects at the top.
  function maskAir(state,clock,delta){
    const top=water.update(state.water,clock,state.blow||0),d=cast.divers[0],head=pose.spots[0].mouth.q;
    const nose=d.at("Feste nese").add(new T.Vector3(0,.012,-.014).applyQuaternion(head));
    air.step(delta,state.blow>.6?[{id:"nose",p:nose,rate:46,size:.0032,spread:.014,life:.7}]:[]);
    for(const b of air.list)b.y=Math.min(b.y,top-.006-b.r);
  }
  const advance=(state,clock,delta)=>{
    bubbles.step(delta,pose.emit);
    if(water)maskAir(state,clock,delta);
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
