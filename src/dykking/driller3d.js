// The 3D drills: who stands where for one moment of the timeline (createCast, no renderer), and the
// picture of it (createView). The steps and their texts are the same as in the drawings.
import {compile,breath,exhaling} from "./driller-core.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createDiver,loadThree} from "./dykker3d.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createSea,createBubbleModel,createBubbleMesh} from "./hav3d.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {moveWaterLight} from "./water-light.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {VALVE_PLACES,HAND_PLACES} from "./driller3d-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {gass3d} from "./driller3d-gass.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {ventil3d} from "./driller3d-ventil.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {maske3d,maskSpace,waterUnder} from "./driller3d-maske.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {smb3d} from "./driller3d-smb.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {frosk3d,flutter3d} from "./driller3d-spark.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {trim3d,stjerne3d} from "./driller3d-stilling.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {pust3d,linje3d} from "./driller3d-dybde.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {fristrom3d,vestfyll3d} from "./driller3d-noed.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {REDNING_3D} from "./driller3d-redning.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {LEDELSE_3D} from "./driller3d-ledelse.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

export const DRILLS_3D={gassdeling:gass3d,maske:maske3d,ventil:ventil3d,smb:smb3d,frosk:frosk3d,flutter:flutter3d,trim:trim3d,stjerne:stjerne3d,pust:pust3d,linje:linje3d,fristrom:fristrom3d,vestfyll:vestfyll3d,...REDNING_3D,...LEDELSE_3D};
/** Hose lengths in metres: the giver's long one, an ordinary primary and the reserve. They never change. */
export const HOSE={long:1.6,main:1.05,short:.7};
const SEGMENTS=64,COARSE=44,HOSE_RADIUS=.011;
/** The straight piece out of a fitting, how far the curve from it reaches, and the tightest bend. */
export const LEAD=.035,TIGHTEST=.045;
const REACH=.17;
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
 * Opens the bends of an evenly spaced line that are tighter than `limit` radians from one piece to the
 * next, keeping the pieces their length and the first and last `held` of them still. Plain numbers:
 * this is the dearest thing done for a hose.
 */
function relax(line,step,held,limit,walls){
  const least=Math.cos(limit),enough=Math.cos(limit*1.1);
  const m=line.length-1,x=new Float64Array(m*3+3);
  line.forEach((p,i)=>{x[i*3]=p.x;x[i*3+1]=p.y;x[i*3+2]=p.z});
  const free=i=>i>held&&i<m-held?1:0;
  for(let round=0;round<1200;round++){
    let tight=false;
    // Anything the fitted ends or the easing drew deep into a body is let out again, early on.
    if(round<40)for(let i=Math.max(held+1,6),k=i*3;i<=Math.min(m-held-1,m-6);i++,k+=3)for(const [ax,ay,az,bx,by,bz,want,inverse] of walls){
      const px=x[k]-ax,py=x[k+1]-ay,pz=x[k+2]-az,t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)*inverse));
      const dx=px-bx*t,dy=py-by*t,dz=pz-bz*t,square=dx*dx+dy*dy+dz*dz,near=want-HOSE_RADIUS-.047;
      if(square<near*near&&square>1e-10){
        const out=(near/Math.sqrt(square)-1)*.4;
        x[k]+=dx*out;x[k+1]+=dy*out;x[k+2]+=dz*out;tight=true;
      }
    }
    for(let i=1,k=3;i<m;i++,k+=3){
      const ax=x[k]-x[k-3],ay=x[k+1]-x[k-2],az=x[k+2]-x[k-1],bx=x[k+3]-x[k],by=x[k+4]-x[k+1],bz=x[k+5]-x[k+2];
      const cos=(ax*bx+ay*by+az*bz)/Math.sqrt((ax*ax+ay*ay+az*az)*(bx*bx+by*by+bz*bz)||1);
      if(cos>=least)continue;
      // Nearly there is good enough to stop on.
      if(cos<enough)tight=true;
      const before=free(i-1),here=free(i),after=free(i+1),sum=here+(before+after)/4;
      if(!sum)continue;
      const f=Math.min(1,1.7*(1-limit/Math.acos(Math.max(-1,cos))))/sum;
      for(let c=0;c<3;c++){
        const d=((x[k-3+c]+x[k+3+c])/2-x[k+c])*f;
        x[k+c]+=d*here;x[k-3+c]-=d*before/2;x[k+3+c]-=d*after/2;
      }
    }
    for(let i=0,k=0;i<m;i++,k+=3){
      const p=free(i),q=free(i+1);
      if(!p&&!q)continue;
      const dx=x[k+3]-x[k],dy=x[k+4]-x[k+1],dz=x[k+5]-x[k+2],f=(1-step/(Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-9))/(p+q);
      x[k]+=dx*f*p;x[k+1]+=dy*f*p;x[k+2]+=dz*f*p;x[k+3]-=dx*f*q;x[k+4]-=dy*f*q;x[k+5]-=dz*f*q;
    }
    if(!tight)break;
  }
  line.forEach((p,i)=>p.set(x[i*3],x[i*3+1],x[i*3+2]));
}

/** The hose from the frame before, moved along with its two fittings. Null when they moved too far for that. */
export function followed(was,start,end,far=.05){
  const a=start.clone().sub(was.start),b=end.clone().sub(was.end);
  if(a.length()>far||b.length()>far)return null;
  const m=was.points.length-1;
  return was.points.map((p,i)=>{const t=i/m,w=t*t*(3-2*t);return p.clone().addScaledVector(a,1-w).addScaledVector(b,w)});
}

/**
 * One hose: a smooth line through the route that is pushed out of the bodies, then bowed out along `sag`
 * until it has its length. Only the size of that one bow changes, so it can never crumple or jump.
 * `solids` are [from,to,radius]. `ends` are the directions the two fittings point, so the hose leaves
 * each of them straight instead of bending right at the thread. Plain numbers inside: this runs for
 * every hose in every frame.
 */
export function hosePath(T,route,length,sag,solids=[],ends=[]){
  const n=COARSE,m=SEGMENTS,base=new T.CatmullRomCurve3(route,false,"centripetal").getSpacedPoints(n);
  // Only the parts near enough to matter.
  const middle=base[n>>1],walls=solids.filter(([a,b])=>Math.min(a.distanceTo(middle),b.distanceTo(middle))<length*.75+.2)
    .map(([a,b,r])=>[a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,r+HOSE_RADIUS,1/(a.distanceToSquared(b)||1)]);
  const P=new Float64Array((n+1)*3),Q=new Float64Array((n+1)*3);
  // The fittings themselves sit close to the body, so the ends are left as they are.
  const loose=i=>Math.max(0,Math.min(1,(i-3)/10,(n-i-3)/10));
  let reach=Math.min(REACH,length*.24),lax=1,stiff=9;
  // What the two fitted ends add to the length, so the search for the bow does not fit them every time.
  let bowed=0,out=null,extra=0;
  const plainAt=amount=>{extra=0;const plain=build(amount);if(ends.length)extra=fitted(false)-plain;return plain+extra};
  const build=amount=>{
    bowed=amount;
    for(let i=0;i<=n;i++){
      const bow=amount*Math.sin(Math.PI*i/n)**2;
      P[i*3]=base[i].x+sag.x*bow;P[i*3+1]=base[i].y+sag.y*bow;P[i*3+2]=base[i].z+sag.z*bow;
    }
    for(let pass=0;pass<stiff;pass++){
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
    return measure()+extra;
  };
  const measure=()=>{
    let sum=0;
    for(let k=3;k<P.length;k+=3)sum+=Math.hypot(P[k]-P[k-3],P[k+1]-P[k-2],P[k+2]-P[k-1]);
    return sum;
  };
  /**
   * Each end again: a straight piece the way the fitting points, then a cubic that takes up the free
   * line with the same direction. Then anything still tighter than allowed is eased.
   */
  const fitted=ease=>{
    let line=[...Array(n+1)].map((_,i)=>new T.Vector3().fromArray(P,i*3));
    for(let e=0;e<2;e++){
      line.reverse();
      // Now line[0] is one fitting: the second on the first round, the first on the second.
      const from=e?route[0]:route.at(-1),way=ends[e?0:1],start=from.clone().addScaledVector(way,LEAD);
      let j=1,far=0;
      for(;j<line.length-3&&far<reach;j++)far+=line[j+1].distanceTo(line[j]);
      const join=line[j],on=line[j+1].clone().sub(line[j-1]).normalize(),
        // Long handles when the line goes back the way the fitting points, so the turn gets room.
        back=(1-way.dot(join.clone().sub(start).normalize()))/2,size=Math.max(.05+.06*lax,start.distanceTo(join)*(.75+.35*lax))+back*.22*lax;
      const curve=new T.CubicBezierCurve3(start,start.clone().addScaledVector(way,size/2.4),join.clone().addScaledVector(on,-size/2.4),join);
      line=[from.clone(),from.clone().addScaledVector(way,LEAD/2),...curve.getPoints(16),...line.slice(j+1)];
    }
    // Evenly spaced again, with the straight pieces held while the bends are eased.
    const even=()=>{
      const at=[0];
      for(let i=1;i<line.length;i++)at.push(at[i-1]+line[i].distanceTo(line[i-1]));
      const total=at.at(-1),out=[];
      for(let i=0,k=1;i<=m;i++){
        const want=total*i/m;
        while(k<line.length-1&&at[k]<want)k++;
        out.push(line[k-1].clone().lerp(line[k],(want-at[k-1])/(at[k]-at[k-1]||1)));
      }
      line=out;return total/m;
    };
    let step=even();
    // Position based, as for a rod: bends that are too tight are opened and the pieces keep their length,
    // with the straight pieces held still.
    const held=Math.max(1,Math.floor(LEAD/step)),limit=step/(TIGHTEST*1.2);
    for(const [e,end] of [route[0],route.at(-1)].entries())for(let i=0;i<=held;i++)line[e?m-i:i].copy(end).addScaledVector(ends[e],i*step);
    if(ease)relax(line,step,held,limit,walls);
    out=line;
    let sum=0;
    for(let i=1;i<=m;i++)sum+=line[i].distanceTo(line[i-1]);
    return sum;
  };
  // Find the bow that gives the length: a few steps of regula falsi, since the length grows evenly with it.
  let low=0,short=plainAt(0)-length;
  // A hose that is nearly stretched out has no length to spare for a long lead.
  while(short>.015&&reach>.06){reach-=.025;lax*=.6;short=plainAt(0)-length}
  // Still too long: more stiffness draws the loops in.
  while(short>.03&&stiff<33){stiff+=6;short=plainAt(0)-length}
  const search=()=>{
    if(short>=0)return;
    let high=length*.6,long=build(high)-length;
    for(let i=0;i<9&&long>0;i++){
      const mid=low+(high-low)*Math.min(.9,Math.max(.1,short/(short-long))),miss=build(mid)-length;
      if(Math.abs(miss)<.006)break;
      if(miss>0){high=mid;long=miss;short*=.5}else {low=mid;short=miss;long*=.5}
    }
  };
  search();
  // With a large bow the fitted ends can add something else than they did without one: then once more.
  if(ends.length&&bowed){
    const plain=build(bowed)-extra,whole=fitted(false);
    if(Math.abs(whole-length)>.02){
      extra=whole-plain;low=0;short=build(0)-length;
      while(short>.015&&reach>.06){reach-=.025;lax*=.6;short=plainAt(0)-length}
      search();
    }
  }
  // The bends are eased once, when the bow is found: the pieces keep their length through it.
  if(ends.length){build(bowed);fitted(true);return out}
  const plain=new T.CatmullRomCurve3(base.map((p,i)=>new T.Vector3().fromArray(P,i*3)),false,"centripetal");
  return plain.getSpacedPoints(m);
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
  // Three divers in some fifty pieces each is too much for a phone.
  if(drill.join)divers.forEach((d,i)=>d.join(drill.join[i]));
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
  const letters=divers.map((_,i)=>"abcd"[i]);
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

  // While a scene plays, one hose is worked out per frame and the others follow their fittings.
  const lastHoses=[];let turn=0;
  function apply(state,clock=0,live=false){
    // A drill may work out places from the state, such as a point along a route.
    const s=drill.derive?.(state)??state,bodies=letters.map((p,i)=>({position:drill.lift?[s[`${p}Pos`][0],s[`${p}Pos`][1]+drill.lift(s,clock),s[`${p}Pos`][2]]:s[`${p}Pos`],yaw:s[`${p}Yaw`],pitch:s[`${p}Pitch`],
      roll:s[`${p}Roll`]||0,clock,breath:drill.breathing?.(s,clock)??breath(clock+i*2.2),phase:i*2.3,legs:drill.legs?.(s,clock,i),twist:drill.still?0:24*(s[`${p}R`].give||0)+9*(s[`${p}Main`].other||0)+9*(s[`${p}R`].clasp||0)}));
    divers.forEach((d,i)=>d.body(bodies[i]));
    // Where each diver looks, then the body once more with the head turned there.
    const eyes=divers.map((d,i)=>{
      const w=s[`${letters[i]}Look`],other=divers[1-i]||d;
      const ahead=d.from("Bryst",0,.05,2.8);
      const forward=d.from("Bryst",0,0,1.2).sub(d.from("Bryst",0,0,.2)).setY(0).normalize();
      const places={ahead:{p:ahead},other:{p:other===d?ahead:other.at("Feste munn")},
        up:{p:d.at("Feste nese").addScaledVector(forward,.6).add(V(0,.75,0))},hand:{p:d.from("Bryst",-.16,-.2,1.2)}};
      return drill.eyes?.(s,{d,i,V,clock,ahead})??blendPoint(w,places,"p");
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
        // Both ports point out to the right, the reserve's a little up toward the shoulder it goes over.
        const first=start.clone().add(k?dir(-.05,.03,-.01):dir(-.055,.005,-.01));
        // The reserve comes over the right shoulder; the primary runs under the right arm, a long one with a turn by the waist.
        // A hanging one takes the hose further out, clear of the arm above it.
        const clear=k?0:.08*(s[`${letters[i]}Main`].hang||0);
        const middle=k?[chest(-.1,.1,.61),chest(-.18,-.02,.62)]
          :length>1.2?[chest(-.2-clear,.11,.45),chest(-.23-clear,0,.22),chest(-.24-clear,-.17,.28),chest(-.22-clear,-.19,.5)]
          :[chest(-.19-clear,.11,.5),chest(-.23-clear,-.07,.4),chest(-.2-clear,-.16,.6)];
        const ends=[first.clone().sub(start).normalize(),inlet.clone().sub(end).normalize()];
        const n=hoses.length,near=live&&lastHoses[n]&&followed(lastHoses[n],start,end);
        let points=near;
        if(!near||n===turn%(divers.length*2)){
          points=hosePath(T,[start,first,...middle,inlet,end],length,(k?dir(-1,-.15,.2):dir(-.45,-1,0).lerp(dir(-1,0,-.6),s[`${letters[i]}Main`].hang||0)).normalize(),solids,ends);
          // The new shape is eased in, so nothing hops when a hose gets its turn.
          if(near)points.forEach((p,j)=>p.lerp(near[j],.6));
        }
        hoses.push({points,start,end,length,solids,ends});
      });
    });
    turn++;hoses.forEach((h,n)=>{lastHoses[n]=h});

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
function createTube(T,material,radius,samples=SEGMENTS,sides=9){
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
  // What a drill reads from a file is there before the first picture, which may be the only one.
  await props?.ready;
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
    props?.update(pose,drill.derive?.(state)??state,clock,camera);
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
  let shown=0;
  function set(state,clock){
    const now=performance.now();
    pose=cast.apply(state,clock,now-shown<120);shown=now;
    // A drill may leave out the hoses altogether, for a scene on land.
    tubes.forEach((t,i)=>{const h=pose.hoses[i];t.mesh.visible=Boolean(h);if(h)t.update(h.points)});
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
