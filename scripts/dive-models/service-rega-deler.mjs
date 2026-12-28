// What the FSR, Legend and MK17 models share: body, high pressure side, DIN end and tools.
// The axis lies along x, the diaphragm side to the left, the balance plug to the right, DIN downwards.
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,disc,spring,thread,red,bumps,spanner} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,rbox,tube,slab}=D;
export * from "./service-deler.mjs";
export {D,THREE,V,join,at,aim,lathe,cyl,torus,rbox,tube,slab};

export const orange={color:"#ff9f43",roughness:.5},blue={color:"#4aa8e0",roughness:.45},white={color:"#e8edf0",roughness:.5},
  toolSteel={color:"#7f8c95",metalness:.7,roughness:.4},silicone={color:"#8fa3ae",roughness:.55};

/** A flat ring between two radii. */
export const ring=(x0,x1,ri,ro)=>turn([[ri,x0],[ro,x0],[ro,x1],[ri,x1],[ri,x0]],[0,0,0],64,.0004);
/** A six-sided sleeve with a round bore, `flat` from the middle to each face. */
export const hexSleeve=(x0,x1,flat,bore)=>{
  const R=flat/Math.cos(PI/6),s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*R,Math.sin(a)*R)}));
  const hole=new THREE.Path();hole.absarc(0,0,bore,0,TAU,true);s.holes.push(hole);
  return slab(s,x1-x0,.0009,{seg:32}).rotateY(PI/2).translate((x0+x1)/2,0,0);
};

/* ---------- body with ports, and the two air ways that show when it is cut ---------- */
const R=.022;
/* [direction, x, high pressure]. The port on top stays open for the gauge, the one behind and below for the handle. */
const PLUGS=[[[0,0,1],.01,false],[[0,0,-1],.01,false],[[0,.72,.69],.029,false],[[0,.72,-.69],.029,false],[[0,-.45,.89],.028,true]];
const unit=d=>V(...d).normalize();
const port=(d,x,k)=>{const u=unit(d);return [x,u.y*k,u.z*k]};
export function body(outline){
  const boss=(d,x,r,h)=>aim(cyl(r,h,{seg:32,round:.001}),unit(d).toArray(),port(d,x,R-.003+h/2));
  const ringOn=(d,x,big,k)=>aim(torus(big?.0082:.0072,.0011,{seg:32,side:8}).rotateX(PI/2),unit(d).toArray(),port(d,x,k));
  const shell=join(outline,
    boss([0,1,0],.021,.0085,.005),ringOn([0,1,0],.021,false,R+.0022),
    aim(cyl(.0085,.016,{seg:32,round:.001}),[0,-.35,-.94],[.021,-.0085,-.0238]),
    PLUGS.map(([d,x,big])=>ringOn(d,x,big,R+.0004)),
    /* the neck the DIN connector screws into */
    turn([[.0046,0],[.0105,0],[.0105,.014],[.0046,.014],[.0046,0]],[0,0,0],32,.0006).rotateZ(PI/2).translate(.018,-.032,0));
  const plugs=join(PLUGS.map(([d,x,big])=>aim(lathe(big?[[0,0],[.0048,0],[.0048,.008],[.0074,.008],[.0074,.012],[0,.013]]:[[0,0],[.0042,0],[.0042,.008],[.0064,.008],[.0064,.012],[0,.013]],{seg:20,round:.0008}),unit(d).toArray(),port(d,x,R-.0072))));
  const plugRings=join(PLUGS.map(([d,x,big])=>aim(torus(big?.0052:.0046,.0011,{seg:24,side:8}).rotateX(PI/2),unit(d).toArray(),port(d,x,R+.0012))));
  const hp=tube([V(.018,-.031,0),V(.018,-.016,0),V(.022,-.0115,0),V(.0245,-.006,0)],.0022,{seg:40,side:12});
  const mp=tube([V(.0005,.0035,0),V(.005,.009,0),V(.014,.016,0),V(.021,.0175,0),V(.021,.0245,0)],.002,{seg:40,side:12});
  return {shell,plugs,plugRings,hp,mp};
}
/* The wall of the body round its bores: a dish for the low pressure chamber, the narrow hole for the pin,
   and the wide bore the seat, the valve and the plug go into. */
const INNER=[[.0079,.0133],[.0042,.0133],[.0042,.0004],[.0135,-.0008],[.0135,-.003]];
/** Round body; `outer` are [r,x] points from the diaphragm end to the plug end. */
export const roundBody=outer=>turn([[.0135,-.003],...outer,[.0079,.040],...INNER],[0,0,0],72,.0007);
/** Body with eight flat sides. */
export function flatBody(half,cut){
  const slice=(x0,x1,bore)=>{
    const s=new THREE.Shape([[-half+cut,-half],[half-cut,-half],[half,-half+cut],[half,half-cut],[half-cut,half],[-half+cut,half],[-half,half-cut],[-half,-half+cut]].map(([a,b])=>new THREE.Vector2(a,b)));
    const hole=new THREE.Path();hole.absarc(0,0,bore,0,TAU,true);s.holes.push(hole);
    return slab(s,x1-x0,.0012,{seg:32}).rotateY(PI/2).translate((x0+x1)/2,0,0);
  };
  return join(turn([[.0135,-.003],[half-cut,-.003],[half-cut,0],[.0135,0],[.0135,-.003]]),slice(-.0008,.0135,.0042),slice(.0128,.0385,.0079),
    turn([[.0079,.0375],[.017,.0375],[.016,.040],[.0079,.040],[.0079,.0375]]));
}

/* ---------- high pressure side ---------- */
/** The seat that can be taken out of the body, with its groove, its O-ring and the edge the valve closes on. */
export const seat={
  body:()=>turn([[.0022,.0135],[.0078,.0135],[.0078,.015],[.0063,.015],[.0063,.017],[.0078,.017],[.0078,.019],[.0046,.019],[.0037,.0196],[.0022,.019],[.0022,.0135]],[0,0,0],56,.00025),
  ring:()=>oring(.016,.0071,.0009),
  edge:()=>turn([[.0023,.0191],[.003,.0207],[.0034,.0207],[.0044,.019],[.0023,.0191]],[0,0,0],48,.0001)
};
export const poppet={
  body:()=>turn([[0,.0224],[.0048,.0224],[.0048,.0252],[.0028,.0262],[.0028,.0452],[0,.0456]],[0,0,0],40,.0004),
  face:()=>disc(.0208,.0224,.0045),
  spring:()=>spring(.0262,.0332,.0047,.0008,4)
};
/** The plug: hollow for the stem of the valve, a hex socket in the head. */
export const balance=()=>join(turn([[0,.047],[.0053,.047],[.0053,.0343],[.0078,.034],[.0078,.040],[.012,.0402],[.012,.050],[.0105,.052],[.005,.052],[.005,.048],[0,.048]],[0,0,0],56,.0003),
  thread(.035,.0395,.0078,.0015,.0005));
export const insideRing=()=>oring(.0405,.0041,.0012);

/* ---------- DIN end ---------- */
const down=(profile,y=0,seg=48)=>at(lathe(profile,{seg,round:.0007}),{p:[.018,y,0]});
export const ringY=(y,r,t)=>torus(r,t,{seg:40,side:8}).rotateX(PI/2).translate(.018,y,0);
export const din={
  connector:()=>join(down([[.0066,-.062],[.0092,-.062],[.0108,-.0605],[.0108,-.0598],[.0095,-.0595],[.0095,-.0575],[.0108,-.0572],[.0112,-.050],[.0095,-.049],[.0095,-.033],[.0085,-.0325],[.0085,-.0318],[.0095,-.0315],[.0095,-.0285],[.0066,-.0285],[.0066,-.062]]),
    thread(-.047,-.034,.0096,.0018,.0006).rotateZ(PI/2).translate(.018,0,0)),
  wheel:()=>join(down([[.0118,-.052],[.021,-.052],[.022,-.048],[.022,-.036],[.019,-.033],[.0118,-.033],[.0118,-.052]]),
    Array.from({length:18},(_,i)=>{const a=i/18*TAU;return at(rbox(.0035,.014,.003,.001),{p:[.018+Math.sin(a)*.022,-.042,Math.cos(a)*.022],r:[0,a,0]})})),
  outer:()=>ringY(-.0585,.0104,.0015),
  inner:()=>ringY(-.032,.009,.0011)
};

/* ---------- faces that must not be scratched ---------- */
export const rim=()=>join(oring(-.0032,.0203,.0008),oring(-.0034,.0188,.0006));

/* ---------- tools: working end in the origin, shaft along +X, handle towards -Y ---------- */
/** A thin rod with a handle, for pushing a seat out or in. */
export const seatTool=r=>({rod:turn([[0,.009],[r,.009],[r,.058],[.009,.060],[.0095,.095],[.007,.099],[0,.100]],[0,0,0],32,.0008),
  tip:turn([[0,0],[r*.85,0],[r,.001],[r,.009],[0,.009]],[0,0,0],32,.0003)});
export const flatSpanner=(flat,thick=.006)=>spanner(flat+.0006,flat+.0115,thick,.1);
