// How the 3D diver on the technique page is posed. A pose is only numbers, so the scene can glide from one
// to the next. No renderer here, so the tests can pose it in Node.
import {pose,BASE} from "./teknikk-dykker.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";

const DEG=Math.PI/180;
const leg=(f,a,k,r,p,o)=>({f,a,k,r,p,o});
/** Relaxed legs with the knees bent `knees` degrees. */
export const restLegs=knees=>{const one=leg(0,6,knees,0,68,0);return [one,one]};

// Where the palms are with the arms at 0 (stretched forward), .5 (held in front) and 1 (along the sides),
// for the diver's left side in the model's rest frame: [place, fingers, palm, elbow].
const ARMS=[
  [[.09,-.11,1.17],[-.05,0,1],[0,-1,0],[.8,-.6,0]],
  [[.085,-.3,.74],[-.6,.1,.75],[-.75,-.5,-.1],[.8,-.65,-.25]],
  [[.27,-.14,-.02],[0,-.05,-1],[-1,0,0],[.7,.2,-.3]]];

/** Puts a pose on a diver from dykker3d.js. spec: {pos,pitch,yaw,roll,arms,head,legs:[right,left],flex} */
export function poseDiver(T,d,spec,clock=0,breath=0){
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
  const {bones,rest}=d,X=V(1,0,0);
  const spin=angle=>Q().setFromAxisAngle(X,angle);
  d.body({position:spec.pos,pitch:spec.pitch,yaw:spec.yaw,roll:spec.roll||0,clock,breath,kick:0});
  const lift=spec.head*.8*DEG;
  bones.Hals.quaternion.copy(spin(-lift*.45));bones.Hode.quaternion.copy(spin(-lift*.55));
  // The legs follow the same angles as the drawings: x toward the head there is z here, down is -y.
  const joints=pose({...BASE,legs:spec.legs}).legs,to=v=>V(v[2],-v[1],v[0]);
  for(const [s,side,i] of [["V",1,1],["H",-1,0]]){
    const j=joints[i],hip=rest[`Lar${s}`],knee=rest[`Legg${s}`],ankle=rest[`Fot${s}`];
    const l1=hip.distanceTo(knee),l2=knee.distanceTo(ankle);
    const thigh=to(j.knee).sub(to(j.hip)).normalize(),shin=to(j.ankle).sub(to(j.knee)).normalize();
    const kneeAt=hip.clone().addScaledVector(thigh,l1),target=kneeAt.clone().addScaledVector(shin,l2);
    const pole=kneeAt.clone().sub(hip.clone().add(target).multiplyScalar(.5));
    // A straight leg has no knee to point with.
    pole.addScaledVector(V(side*.1,-1,0),.012);
    const [,lower]=d.limb(`Lar${s}`,`Legg${s}`,`Fot${s}`,hip,target,pole,Q(),false);
    const foot=to(j.foot).normalize(),wide=to(j.wide).normalize(),restFoot=rest[`Finne${s}`].clone().sub(ankle).normalize();
    const turned=d.basis(foot,wide).multiply(d.basis(restFoot,V(side,0,0)).invert());
    bones[`Fot${s}`].quaternion.copy(lower.invert().multiply(turned));
    bones[`Finne${s}`].quaternion.copy(spin((spec.flex?.[i]||0)*DEG));
  }
  d.group.updateMatrixWorld(true);
  const a=Math.min(1,Math.max(0,spec.arms)),at=a<.5?0:1,w=(a-at*.5)*2;
  for(const [s,side] of [["V",1],["H",-1]]){
    const mix=k=>{const p=ARMS[at][k],q=ARMS[at+1][k];return V(side*(p[0]+(q[0]-p[0])*w),p[1]+(q[1]-p[1])*w,p[2]+(q[2]-p[2])*w)};
    const place=mix(0),world=v=>v.applyQuaternion(d.quat("Bryst"));
    d.arm(s,{p:d.from("Bryst",place.x,place.y,place.z),q:d.handQuat(s,world(mix(1)),world(mix(2))),
      elbow:mix(3).applyQuaternion(d.q),shape:a<.25?"flat":"apen"});
  }
  d.group.updateMatrixWorld(true);
}

/** Every number in `now` moves toward the same number in `goal`. k is 0 to 1. */
export function approach(now,goal,k){
  if(typeof goal==="number")return typeof now==="number"?now+(goal-now)*k:goal;
  if(Array.isArray(goal))return goal.map((v,i)=>approach(now?.[i],v,k));
  return Object.fromEntries(Object.entries(goal).map(([key,v])=>[key,approach(now?.[key],v,k)]));
}

/** Where diver and camera should be. z is toward the diver's head; az is degrees round, -90 is the diver's right side.
 *  floor moves the whole sea up or down, so that depth is seen; dark is 0 to 1. */
export const PIVOT=.2;
/** Where the centre of weight sits along the diver, from the balance in teknikk-fysikk.js. Drawn larger than it is. */
export const weightZ=({g})=>PIVOT+((g?.[0]??62)-62)*.006;
/** From the centre of weight to the centre of lift on screen, [along, up], with the diver `pitch` degrees head up. */
export function liftOffset({g,b},pitch){
  const turn=-pitch*DEG,dx=b[0]-g[0],dy=b[1]-g[1];
  return [(dx*Math.cos(turn)-dy*Math.sin(turn))*.016,-(dx*Math.sin(turn)+dy*Math.cos(turn))*.016];
}

export function goalFor(state){
  const base={pos:[0,0,0],pitch:2,yaw:0,arms:.5,head:30,legs:restLegs(62),flex:[0,0],az:-66,el:8,dist:4.6,tx:0,ty:0,tz:-.05,floor:.2,dark:0,depth:6};
  if(state.mode==="buoy"){
    const {depth,lift=0}=state.buoy;
    return {...base,pos:[0,Math.max(-.12,Math.min(.12,lift*.05)),0],pitch:2+Math.max(-6,Math.min(6,lift*3)),
      floor:depth<10?depth*.39-3.9:(depth-10)*.085,dark:Math.min(.55,depth/50),depth,dist:4.9};
  }
  if(state.mode==="trim"){
    // The diver turns round the centre of weight, which stays where it is.
    const pitch=-state.trim.angle,zg=weightZ(state.trim),turn=pitch*DEG,dz=zg-PIVOT;
    return {...base,pos:[0,-Math.sin(turn)*dz,PIVOT-Math.cos(turn)*dz],pitch,arms:state.trim.arms/100,head:state.trim.head,
      legs:restLegs(state.trim.knees),az:-90,el:3,dist:4.9};
  }
  if(state.mode==="kick"){
    const {kick,u,view}=state.kick,legs=kick.legs(u),before=kick.legs(u-.05);
    // The blade lags behind the foot.
    const height=angles=>pose({...BASE,legs:angles}).legs.map(j=>j.ankle[1]),then=height(before);
    const flex=height(legs).map((y,i)=>Math.max(-20,Math.min(20,(y-then[i])*1.4)));
    const camera=view==="back"?{az:-180,el:17,dist:4.3}:view==="top"?{az:-90,el:83,dist:4.8}:{az:-90,el:5,dist:4.6};
    return {...base,...camera,arms:.5,head:34,legs,flex,floor:1.65,depth:8,tz:-.15};
  }
  if(state.mode==="deep"){
    const depth=state.deep;
    return {...base,az:-70,dist:4.7,arms:.3,depth,floor:depth<10?depth*.39-3.9:(depth-10)*.085,dark:Math.min(.76,.08+depth/40)};
  }
  if(state.mode==="current"){
    // Legs beating all the time; on the way home the diver has turned round.
    const legs=state.swim.kick.legs(state.swim.u);
    return {...base,yaw:state.way==="with"?180:0,az:-90,el:6,dist:4.9,arms:.3,legs,floor:1.4,depth:8,tz:0};
  }
  if(state.mode==="night")return {...base,az:-62,el:10,dist:5.3,arms:.12,head:34,floor:1.3,depth:12,dark:.95,tz:.35,ty:-.2};
  if(state.mode==="wreck")return {...base,pos:[0,.25,0],az:-70,el:13,dist:6,floor:.75,depth:16,dark:.3,ty:-.35};
  return base;
}
