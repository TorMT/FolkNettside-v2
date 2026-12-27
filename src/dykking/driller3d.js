// The 3D drills: who stands where for one moment of the timeline (createCast, no renderer), and the
// picture of it (createView). The steps and their texts are the same as in the drawings.
import {compile,breath,exhaling} from "./driller-core.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {createDiver,loadThree} from "./dykker3d.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {createSea,createBubbleModel,createBubbleMesh} from "./hav3d.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {moveWaterLight} from "./water-light.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {VALVE_PLACES,HAND_PLACES} from "./driller3d-felles.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {gass3d} from "./driller3d-gass.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {ventil3d} from "./driller3d-ventil.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {maske3d,maskSpace,waterUnder} from "./driller3d-maske.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {smb3d} from "./driller3d-smb.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {frosk3d,flutter3d} from "./driller3d-spark.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {trim3d,stjerne3d} from "./driller3d-stilling.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {pust3d,linje3d} from "./driller3d-dybde.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {fristrom3d,vestfyll3d} from "./driller3d-noed.js?v=ec32913da418ec9165942448f548648e677b90a4";

export const DRILLS_3D={gassdeling:gass3d,maske:maske3d,ventil:ventil3d,smb:smb3d,frosk:frosk3d,flutter:flutter3d,trim:trim3d,stjerne:stjerne3d,pust:pust3d,linje:linje3d,fristrom:fristrom3d,vestfyll:vestfyll3d};
/** Hose lengths in metres: the giver's long one, an ordinary primary and the reserve. They never change. */
export const HOSE={long:1.6,main:1.05,short:.7};
const SEGMENTS=44,HOSE_RADIUS=.011,LEAD=.2;
/** The steps of a drawn variant with the 3D movements in place of the drawn ones. */
export function compile3d(drill,steps,variant="riktig"){
  const own=drill.variants?.[variant]||drill;
  if(steps.length!==own.steps.length)throw new Error(`${drill.id}: ${steps.length} steg i tegningen, ${own.steps.length} i 3D`);
  return compile(own.base,steps.map((s,i)=>({name:s.name,gjor:s.gjor,skjer:s.skjer,
    keys:own.steps[i].keys,move:own.steps[i].move??s.move,hold:own.steps[i].hold??s.hold})));
}

const SIDES={R:["H",-1],L:["V",1]};
const SHAPE={rest:"apen",main:"grep",give:"grep",their:"grep",back:"grep",throat:"flat",clasp:"grep",ok:"ok",infl:"grep",maskTop:"flat",low:"apen"};
const GRIPS=["main","give","their","back"];

/**
 * One hose: a smooth line through the route that is pushed out of the bodies, then bowed out along `sag`
 * until it has its length. Only the size of that one bow changes, so it can never crumple or jump.
 * `solids` are [from,to,radius]. `ends` are the directions the two fittings point, so the hose leaves
 * each of them straight instead of bending right at the thread. Plain numbers inside: this runs for
 * every hose in every frame.
 */
export function hosePath(T,route,length,sag,solids=[],ends=[]){
  const n=SEGMENTS,base=new T.CatmullRomCurve3(route,false,"centripetal").getSpacedPoints(n);
  // Only the parts near enough to matter.
  const middle=base[n>>1],walls=solids.filter(([a,b])=>Math.min(a.distanceTo(middle),b.distanceTo(middle))<length*.75+.2)
    .map(([a,b,r])=>[a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,r+HOSE_RADIUS,1/(a.distanceToSquared(b)||1)]);
  const P=new Float64Array((n+1)*3),Q=new Float64Array((n+1)*3);
  // The fittings themselves sit close to the body, so the ends are left as they are.
  const loose=i=>Math.max(0,Math.min(1,(i-3)/8,(n-i-1)/6));
  let lead=Math.min(.3,LEAD/length);
  const build=amount=>{
    for(let i=0;i<=n;i++){
      const bow=amount*Math.sin(Math.PI*i/n)**2;
      P[i*3]=base[i].x+sag.x*bow;P[i*3+1]=base[i].y+sag.y*bow;P[i*3+2]=base[i].z+sag.z*bow;
    }
    for(let pass=0;pass<9;pass++){
      if(pass<6)for(let i=2;i<n-1;i++){
        const k=i*3,weight=loose(i);
        for(const [ax,ay,az,bx,by,bz,want,inverse] of walls){
          const px=P[k]-ax,py=P[k+1]-ay,pz=P[k+2]-az,t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)*inverse));
          const dx=px-bx*t,dy=py-by*t,dz=pz-bz*t,square=dx*dx+dy*dy+dz*dz;
          if(square<want*want&&square>1e-10){
            const out=(want/Math.sqrt(square)-1)*weight;
            P[k]+=dx*out;P[k+1]+=dy*out;P[k+2]+=dz*out;
          }
        }
      }
      // Stiffness.
      Q.set(P);
      for(let i=2;i<n-1;i++)for(let c=0,k=i*3;c<3;c++,k++)P[k]=Q[k]*.4+(Q[k-3]+Q[k+3])*.2+(Q[k-6]+Q[k+6])*.1;
    }
    // Near a fitting every point is swung round it toward the way the fitting points, at the same distance.
    ends.forEach((way,e)=>{
      if(!way)return;
      const from=e?route.at(-1):route[0],reach=Math.round(n*lead),o=(e?n-reach:reach)*3;
      // Evenly spaced out to where the free part takes over, so no points bunch up at the fitting.
      const out=Math.hypot(P[o]-from.x,P[o+1]-from.y,P[o+2]-from.z)/reach;
      for(let i=1;i<reach;i++){
        const u=i/reach,keep=u*u*(3-2*u),k=(e?n-i:i)*3;
        const x=P[k]-from.x,y=P[k+1]-from.y,z=P[k+2]-from.z,far=Math.hypot(x,y,z)||1e-6;
        const bx=way.x+(x/far-way.x)*keep,by=way.y+(y/far-way.y)*keep,bz=way.z+(z/far-way.z)*keep,m=Math.hypot(bx,by,bz)||1;
        P[k]=from.x+bx/m*i*out;P[k+1]=from.y+by/m*i*out;P[k+2]=from.z+bz/m*i*out;
      }
    });
    // Round off where the lead meets the rest.
    if(ends.length)for(let pass=0;pass<3;pass++){
      Q.set(P);
      for(let i=2;i<n-1;i++)for(let c=0,k=i*3;c<3;c++,k++)P[k]=(Q[k-3]+2*Q[k]+Q[k+3])/4;
    }
    let sum=0;
    for(let k=3;k<P.length;k+=3)sum+=Math.hypot(P[k]-P[k-3],P[k+1]-P[k-2],P[k+2]-P[k-1]);
    return sum;
  };
  // Find the bow that gives the length: a few steps of regula falsi, since the length grows evenly with it.
  let low=0,short=build(0)-length;
  // A hose that is nearly stretched out has no length to spare for a long lead.
  while(short>.015&&lead>.09){lead-=.035;short=build(0)-length}
  if(short<0){
    let high=length*.6,long=build(high)-length;
    for(let i=0;i<9&&long>0;i++){
      const mid=low+(high-low)*Math.min(.9,Math.max(.1,short/(short-long))),miss=build(mid)-length;
      if(Math.abs(miss)<.006)break;
      if(miss>0){high=mid;long=miss;short*=.5}else {low=mid;short=miss;long*=.5}
    }
  }
  return base.map((p,i)=>new T.Vector3().fromArray(P,i*3));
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
export function cameraPosition(T,{target,az,el,distance},aspect=1.6,turn={az:0,el:0},{fit,fitShare=1,narrowTurn=0}={}){
  // On a narrow screen the camera can also go further round, so two divers along the picture are foreshortened.
  const narrow=Math.min(1,Math.max(0,(1.45-aspect)/.4));
  let far=distance*Math.max(1,Math.pow(1.45/aspect,.72));
  const a=az+turn.az+narrow*fitShare*narrowTurn*Math.PI/180,e=Math.max(-.9,Math.min(1.45,el+turn.el));
  const back=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
  // Far enough off that nothing that must be seen is cut at the sides.
  if(fit&&narrow){
    const right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),wide=Math.tan(16*Math.PI/180)*aspect*.95,p=new T.Vector3();
    let need=far;
    for(const point of fit){p.subVectors(point,target);need=Math.max(need,p.dot(back)+Math.abs(p.dot(right))/wide)}
    far+=(need-far)*narrow*fitShare;
  }
  return back.multiplyScalar(far).add(target);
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
    const s=state,bodies=letters.map((p,i)=>({position:drill.lift?[s[`${p}Pos`][0],s[`${p}Pos`][1]+drill.lift(s,clock),s[`${p}Pos`][2]]:s[`${p}Pos`],yaw:s[`${p}Yaw`],pitch:s[`${p}Pitch`],
      roll:s[`${p}Roll`]||0,clock,breath:drill.breathing?.(s,clock)??breath(clock+i*2.2),phase:i*2.3,legs:drill.legs?.(s,clock,i),twist:drill.still?0:24*(s[`${p}R`].give||0)+9*(s[`${p}Main`].other||0)+9*(s[`${p}R`].clasp||0)}));
    divers.forEach((d,i)=>d.body(bodies[i]));
    // Where each diver looks, then the body once more with the head turned there.
    const eyes=divers.map((d,i)=>{
      const w=s[`${letters[i]}Look`],other=divers[1-i]||d;
      const ahead=d.from("Bryst",0,.05,2.8);
      const forward=d.from("Bryst",0,0,1.2).sub(d.from("Bryst",0,0,.2)).setY(0).normalize();
      const places={ahead:{p:ahead},other:{p:other===d?ahead:other.at("Feste munn")},
        up:{p:d.at("Feste nese").addScaledVector(forward,.6).add(V(0,.75,0))},hand:{p:d.from("Bryst",-.16,-.2,1.2)}};
      return drill.eyes?.(s,{d,V,clock,ahead})??blendPoint(w,places,"p");
    });
    divers.forEach((d,i)=>d.body({...bodies[i],look:eyes[i]}));

    const spots=divers.map(d=>{
      const mouth={p:d.at("Feste munn"),q:d.quat("Hode")},chest=d.quat("Bryst");
      return {mouth,chest,
        out:{p:V(-.015,-.035,.15).applyQuaternion(mouth.q).add(mouth.p),q:mouth.q},
        // Hanging by its own weight: straight below the shoulder, with the hose coming down into it.
        hang:{p:d.from("Bryst",-.31,0,.7).add(V(0,-.36,0)),
          q:Q().setFromAxisAngle(V(0,1,0),d.group.rotation.y).multiply(Q().setFromAxisAngle(V(0,0,1),-Math.PI/2))},
        reserve:{p:d.at("Feste reserve"),q:chest},
        away:{p:d.from("Bryst",-.19,-.11,1.01),q:mouth.q.clone().multiply(turnX(-68))}};
    });
    // What only this drill has: places for hands and second stages, air, and things in the water.
    const own=drill.own?.(s,{T,V,Q,divers,spots,clock})||{};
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
      const moved=own.valves?.[i]?.[k];
      if(moved){object.position.lerp(moved.p,moved.w);object.quaternion.slerp(moved.q,moved.w)}
      object.updateMatrixWorld(true);
      return object;
    }));
    const grip=(valve,side,kind)=>{
      // A point on the second stage and how the hand lies there, in the valve's own frame.
      const [p,fingers,palm]=kind==="give"
        ?[V(-side*.03,-.022,.05),V(side*.55,.2,-.8),V(side*.8,.55,0)]
        :kind==="back"
        // Lower on the reserve, so its coloured cover is seen.
        ?[V(side*.028,-.048,.022),V(-side,.3,.1),V(0,1,-.1)]
        :[V(side*.02,-.042,.034),V(-side,.25,.2),V(0,1,-.2)];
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
            // A flat hand drawn back and forth in front of the throat, well clear of it so the stroke is seen.
            const sway=(s.slice||0)*Math.sin(clock*5.6)*.17;
            places[name]=make(chest(sway,-.165,.66),dir(-x,0,.25),dir(0,.25,1),V(x,-.35,0).applyQuaternion(d.q));
          }else if(name==="clasp"){
            const own=V(-1,0,0).applyQuaternion(d.group.quaternion).setY(0).normalize();
            places[name]=make(between.clone().addScaledVector(forward,.125).addScaledVector(own,.008),
              forward.clone().add(V(0,-.1,0)),own.clone().negate(),V(x,-.35,0).applyQuaternion(d.q));
          }else if(name==="ok")places[name]=make(chest(x*.17,-.15,.89),dir(0,1,.25),dir(0,0,1),V(x,-.8,0).applyQuaternion(d.q));
          else if(name==="infl")places[name]=make(chest(x*.13,-.2,.54),dir(-x*.2,.3,1),dir(-x,0,0));
          // Fingertips on the upper edge of the frame, the wrist lower and out to the side, the palm to the face.
          else if(name==="maskTop")places[name]=make(d.at("Feste maske topp").add(V(x*.04,.004,.008).applyQuaternion(headQ)),
            V(-x,.5,0).applyQuaternion(headQ),V(0,0,-1).applyQuaternion(headQ),V(x,-.8,-.15).applyQuaternion(d.q));
          else places[name]=make(chest(x*.17,-.33,.68),dir(-x*.3,-.2,.9),dir(-x,0,0));
        }
        let target=blendPoint(w,places,"p"),q=blendQuat(w,places),hint=blendPoint(w,places,"elbow");
        const best=Object.keys(w).reduce((a,b)=>w[b]>w[a]?b:a);
        let shape=w[best]>.8?SHAPE[best]:"apen";
        const mine=own.hands?.[i]?.[key];
        if(mine&&mine.w>0){
          target.lerp(mine.p,mine.w);q.slerp(d.handQuat(side,mine.fingers,mine.palm),mine.w);
          if(mine.elbow)hint.lerp(mine.elbow,mine.w);
          if(mine.w>.5)shape=mine.shape||"apen";
          if(mine.w>.999&&mine.valve!==undefined)held.push({diver:i,side,target,valve:valves[i][mine.valve]});
        }
        d.arm(side,{p:target,q,elbow:hint,shape,tip:w.maskTop||0});
        palms[i][key]=target;
        if(mine&&mine.w>0)continue;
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
        const length=k?drill.reserveHose||HOSE.short:drill.long===i?HOSE.long:drill.mainHose||HOSE.main;
        const first=start.clone().add(dir(k?.035:-.055,.005,-.01));
        // The reserve comes over the right shoulder; the primary runs under the right arm, a long one with a turn by the waist.
        // A hanging one takes the hose further out, clear of the arm above it.
        const clear=k?0:.08*(s[`${letters[i]}Main`].hang||0);
        const middle=k?[chest(-.1,.1,.61),chest(-.18,-.02,.62)]
          :length>1.2?[chest(-.2-clear,.11,.45),chest(-.23-clear,0,.22),chest(-.24-clear,-.17,.28),chest(-.22-clear,-.19,.5)]
          :[chest(-.19-clear,.11,.5),chest(-.23-clear,-.07,.4),chest(-.2-clear,-.16,.6)];
        const points=hosePath(T,[start,first,...middle,inlet,end],length,(k?dir(-1,-.15,.2):dir(-.45,-1,0).lerp(dir(-1,0,-.6),s[`${letters[i]}Main`].hang||0)).normalize(),solids,
          [first.clone().sub(start).normalize(),inlet.clone().sub(end).normalize()]);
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

    emit.push(...own.emit||[]);
    const body=valve=>V(0,0,.045).applyQuaternion(valve.quaternion).add(valve.position);
    const places={aMain:{p:body(valves[0][0])},aBack:{p:body(valves[0][1])},
      mid:{p:spots[0].mouth.p.clone().add((spots[1]||spots[0]).mouth.p).multiplyScalar(.5).add(V(0,-.12,0))},
      aMouth:{p:spots[0].mouth.p},bMouth:{p:(spots[1]||spots[0]).mouth.p},aR:{p:palms[0].R},bR:{p:(palms[1]||palms[0]).R},
      bThroat:{p:(divers[1]||divers[0]).from("Bryst",0,-.05,.73)},face:{p:divers[0].at("Feste nese").add(V(0,.022,-.02).applyQuaternion(spots[0].mouth.q))},
      chest:{p:divers[0].from("Bryst",0,-.1,.78)},bChest:{p:(divers[1]||divers[0]).from("Bryst",0,-.1,.78)},...own.places};
    const cam=s.cam,target=blendPoint(cam.t,places,"p"),az=cam.az*Math.PI/180,el=cam.el*Math.PI/180;
    const out={divers,valves,spots,palms,held,hoses,emit,breathing,extra:own.extra,fit:drill.fit?.(divers),fitShare:drill.fitShare?.(s)??1,narrowTurn:drill.narrowTurn||0,hud:drill.hud(s,{breathing,extra:own.extra}),
      camera:{target,az,el,distance:cam.d}};
    drill.after?.(out,s);
    return out;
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
  const meshes=[skin("#1697f5",.68),skin("#bff2ff",.72),skin("#ffffff",1),skin("#ffffff",.13)].map((material,i)=>{
    const mesh=new T.Mesh(new T.BufferGeometry(),material);mesh.frustumCulled=false;mesh.renderOrder=[1.1,1.2,1.3,1][i];group.add(mesh);return mesh;
  });
  const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),skin("#8fe2ff",.55),70),dummy=new T.Object3D();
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
        const b=f[(i+1)%f.length],up=p=>[p[0],p[1]+.0028,p[2]];
        return [a,b,up(b),a,up(b),up(a)];
      })));
      const dry=waterUnder(flip(world),-level);
      fill(meshes[3],blow>.05?fan(flip([dry.faces]).flat()):[]);
      // A stream of water out under the lower edge.
      const out=wet&&blow>.6;
      drops.count=out?70:0;
      if(out){
        const turn=diver.quat("Hode"),ahead=V().set(0,0,1).applyQuaternion(turn),across=V().set(1,0,0).applyQuaternion(turn);
        // Two streams, from the lower corners of the skirt and out past the mouthpiece.
        const lips=[-1,1].map(x=>at(x*.046,.066,.858).clone());
        for(let i=0;i<70;i++){
          const x=i%2?1:-1,u=(clock*1.7+i/70)%1;
          dummy.position.copy(lips[i%2]).addScaledVector(ahead,.008+u*.03+Math.sin(i*7.1)*.004).addScaledVector(across,x*u*.055+Math.sin(i*12.9)*.005);
          dummy.position.y-=.002+u*u*.07+u*.014;
          dummy.scale.setScalar(.0044*(1-u*.6)*(.6+Math.abs(Math.sin(i*3.3))*.6));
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
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.6,.06,90),sea=createSea(T,{surface:drill.surface});
  scene.add(sea.group);
  const props=drill.props?.(T,{sea,cast});
  if(props)scene.add(props.group);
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
  const bubbles=createBubbleModel(420,drill.surface),bubbleMesh=createBubbleMesh(T);scene.add(bubbleMesh.mesh);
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

  let pose=null,fixed=null;
  function paint(state,clock){
    if(disposed||!resize())return null;
    const shot=fixed?{...pose.camera,az:fixed.az*Math.PI/180,el:fixed.el*Math.PI/180,distance:fixed.d||pose.camera.distance,
      target:fixed.on?pose.extra[fixed.on]:pose.camera.target}:pose.camera;
    camera.position.copy(cameraPosition(T,shot,camera.aspect,drag,pose));
    camera.lookAt(shot.target);camera.updateMatrixWorld();
    sea.fog.value=state.fog??.085;
    props?.update(pose,state,clock,camera);
    sea.update(clock,camera);moveWaterLight(clock);
    bubbleMesh.draw(bubbles.list);airMesh?.draw(air.list);
    renderer.render(scene,camera);
    return pose;
  }
  // Air from the nose rises inside the mask and collects at the top.
  function maskAir(state,clock,delta){
    const top=water.update(state.water,clock,state.blow||0),d=cast.divers[0],head=pose.spots[0].mouth.q;
    const nose=d.at("Feste nese").add(new T.Vector3(0,.012,-.014).applyQuaternion(head));
    air.step(delta,state.blow>.6?[{id:"nose",p:nose,rate:60,size:.0046,spread:.02,life:.9}]:[]);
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
    /** Triangles, draw calls and textures of the last picture, for tests of speed. */
    get stats(){const {render:r,memory:m}=renderer.info;return {triangles:r.triangles,calls:r.calls,textures:m.textures,geometries:m.geometries,ratio}},
    /** Looks from one of the drill's fixed angles; null follows the steps again. */
    setView(name){fixed=drill.views?.find(v=>v.id===name)||null;drag.az=drag.el=0},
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
      cast.dispose();props?.dispose();sea.dispose();bubbleMesh.dispose();airMesh?.dispose();water?.dispose();
      tubes.forEach(t=>t.mesh.geometry.dispose());hoseMaterial.dispose();
      renderer.dispose();renderer.forceContextLoss();
    },
  };
  view.lost=lost;
  return view;
}
