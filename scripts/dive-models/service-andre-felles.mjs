// Shapes the second stage service models share (service-andre-*.mjs): the valve lies along x with the
// hose towards -X, the front towards +Z and the mouthpiece -Z, with the same hose, mouthpiece, diaphragm,
// exhaust valve and round case. Own simplified drawing, no marks.
import * as D from "./deler.mjs";
import {PI,TAU,turn,oring,thread,bumps} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab,warp}=D;

export const tool={color:"#7f8c95",metalness:.7,roughness:.4},grip={color:"#56636c",metalness:.6,roughness:.4},nickel={color:"#9aa7af",metalness:.75,roughness:.34},plastic={color:"#46525b",roughness:.55},
  dark={color:"#2b343b",roughness:.6},air={color:"#ffb35c",roughness:.55,opacity:.42},seatMetal={color:"#7d8c96",metalness:.8,roughness:.32},
  padRed={color:"#d92f25",roughness:.5},clear={color:"#cfe8f0",roughness:.2,opacity:.62},white={color:"#e6ecef",roughness:.55},
  glass={color:"#dff3ff",roughness:.1,opacity:.22},water={color:"#4aa8e0",roughness:.2,opacity:.7},steelCase={color:"#b9c4ca",metalness:.8,roughness:.32},
  shellPlastic={color:"#242c33",roughness:.55};

export const onZ=(profile,z,seg=48,round=.0008)=>aim(lathe(profile,{seg,round}),[0,0,1],[0,0,z]);
/** Part of a ring in the x–y plane, from angle a to b, from z0 to z1. */
export function arc(r0,r1,a,b,z0,z1,bevel=.0006){
  const s=new THREE.Shape();
  s.absarc(0,0,r1,a,b,false);s.absarc(0,0,r0,b,a,true);s.closePath();
  return slab(s,z1-z0,bevel,{seg:48}).translate(0,0,(z0+z1)/2);
}
/** A hose wall along a line: outside, inside and a ring at each end, so a cut through it shows only the wall. */
export function pipe(points,R,r,{seg=40,side=20}={}){
  const path=new THREE.CatmullRomCurve3(points,false,"centripetal"),frames=path.computeFrenetFrames(seg,false),position=[],index=[];
  for(const rad of [R,r])for(let i=0;i<=seg;i++){
    const c=path.getPointAt(i/seg);
    for(let j=0;j<side;j++){const a=j/side*TAU,p=c.clone().addScaledVector(frames.normals[i],Math.cos(a)*rad).addScaledVector(frames.binormals[i],Math.sin(a)*rad);position.push(p.x,p.y,p.z)}
  }
  const v=(wall,i,j)=>(wall*(seg+1)+i)*side+j%side,quad=(a,b,c,d)=>index.push(a,b,c,b,d,c);
  for(let j=0;j<side;j++){
    for(let i=0;i<seg;i++){quad(v(0,i,j),v(0,i,j+1),v(0,i+1,j),v(0,i+1,j+1));quad(v(1,i,j),v(1,i+1,j),v(1,i,j+1),v(1,i+1,j+1))}
    quad(v(0,0,j),v(1,0,j),v(0,0,j+1),v(1,0,j+1));quad(v(0,seg,j),v(0,seg,j+1),v(1,seg,j),v(1,seg,j+1));
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return g;
}
/** A length of a round housing along x, open downwards (towards -Z) by `gap` each way. */
export const slotted=(r0,r1,x0,x1,gap)=>arc(r0,r1,gap,TAU-gap,x0,x1,.0002).rotateY(PI/2);
export const box=(x0,x1,y0,y1,z0,z1,r=.0006)=>at(rbox(x1-x0,y1-y0,z1-z0,r),{p:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]});
export const hexShape=(r,hole,thick,x)=>{
  const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r)}));
  if(hole){const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h)}
  return slab(s,thick,.0005,{seg:24}).rotateY(PI/2).translate(x,0,0);
};

export const rod=(x0,x1,r)=>turn([[0,x0],[r,x0],[r,x1],[0,x1]],[0,0,0],32,.0002);
/* ---------- hose end ---------- */
export const hoseEnd=join(
  hexShape(.0103,.0075,.0137,-.0737),
  turn([[.0022,-.0815],[.0044,-.0815],[.0044,-.0775],[.0034,-.0772],[.0034,-.069],[.0022,-.069],[.0022,-.0815]],[0,0,0],32,.0002),
  turn([[.0022,-.090],[.0086,-.090],[.0086,-.0805],[.0022,-.0805],[.0022,-.090]],[0,0,0],40,.0004),
  pipe([V(-.0895,0,0),V(-.108,0,0),V(-.126,-.008,0),V(-.142,-.028,0),V(-.151,-.056,0)],.0064,.0032,{seg:36,side:14}));
/* the union at the other end of the hose, for the port on the first stage */
export const endNut=join(hexShape(.0081,.0045,.011,0),
  turn([[.0022,.0055],[.0055,.0055],[.0055,.0125],[.0022,.0125],[.0022,.0055]],[0,0,0],32,.0002),thread(.0062,.0122,.0055,.0011,.0004))
  .rotateZ(Math.atan2(-.95,-.31)).translate(-.1532,-.0628,0);
export const hoseRings=join(oring(-.0758,.0037,.0008),oring(-.0717,.0037,.0008));
export const protector=(()=>{
  const sleeve=turn([[.0088,-.108],[.0098,-.108],[.0118,-.096],[.0118,-.083],[.0096,-.0815],[.0088,-.083],[.0088,-.108]],[0,0,0],40,.0008);
  return join(sleeve,bumps(-.092,.0118,8,.011,.0016,.004));
})();

/* ---------- diaphragm, mouthpiece and exhaust ---------- */
export const membrane=onZ([[0,0],[.019,0],[.026,.0032],[.033,-.0006],[.040,0],[.040,.0017],[.033,.0012],[.026,.005],[.019,.0018],[0,.0018]],.0168);
export const disc=onZ([[0,0],[.0185,0],[.0185,.0019],[0,.0019]],.0148,48,.0004);
export const mouth=join(onZ([[.0125,0],[.0158,0],[.0153,.020],[.0125,.020],[.0125,0]],-.0525,48),
  warp(at(slab((()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0175,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0145,.0085,0,TAU,true);s.holes.push(h);return s})(),.003,.001,{seg:24}),{p:[0,0,-.0535]}),p=>{p.z+=p.x*p.x*6}),
  [-1,1].map(s=>at(rbox(.008,.004,.012,.0018),{p:[s*.017,0,-.0595]})));
/* the plastic strap round the mouthpiece, with its lock */
export const strap=join(onZ([[.0157,0],[.0171,0],[.0171,.0042],[.0157,.0042],[.0157,0]],-.0405,48,.0003),box(-.0035,.0035,.0158,.0198,-.0408,-.036,.0008));
export const flap=onY=>join(aim(lathe([[0,0],[.0135,0],[.0137,.0009],[.008,.0017],[.0026,.0024],[0,.0024]],{seg:40,round:.0004}),[0,-1,0],[0,onY,-.002]),
  turn([[0,0],[.0016,0],[.0016,.001],[0,.001]]).rotateZ(PI/2).translate(0,onY,-.002),
  tube([V(0,onY,-.002),V(0,onY+.0065,-.002)],.0014,{seg:4,side:10}),at(ball(.0022,12),{p:[0,onY+.0068,-.002]}));
/* seat of the exhaust valve: a rim and three spokes, part of the case */
export const spokes=y=>join(torus(.0128,.0012,{seg:40,side:8}).rotateX(PI/2).translate(0,y,-.002),
  [0,1,2].map(i=>at(rbox(.0252,.0014,.0022,.0006),{p:[0,y,-.002],r:[0,i*PI/3,0]})));

/* ---------- case ---------- */
/** The round case: wall with a gap for the inlet and one for the plug, and a back with the mouth opening. */
export function shell(neckGap,holes=[]){
  const R=.040,r=.037,g=Math.asin(neckGap/R),p=Math.asin(.0058/R);
  const back=new THREE.Shape();back.absarc(0,0,R-.0012,0,TAU,false);
  for(const [x,rad] of [[0,.0125],...holes]){const h=new THREE.Path();h.absarc(x,0,rad,0,TAU,true);back.holes.push(h)}
  return join(arc(r,R,p,PI-g,-.018,.0168),arc(r,R,PI+g,TAU-p,-.018,.0168),
    [-1,1].map(k=>box(-.0402,-.0368,-neckGap-.0002,neckGap+.0002,k>0?.0105:-.0172,k>0?.0166:-.0105)),
    [-1,1].map(k=>box(.0368,.0402,-.006,.006,k>0?.0088:-.0172,k>0?.0166:-.0088)),
    slab(back,.003,.0008,{seg:48}).translate(0,0,-.0168),
    onZ([[.0125,0],[.0148,0],[.0148,.019],[.0125,.019],[.0125,0]],-.0345,48,.0004),
    /* the boss round the plug hole */
    turn([[.0058,.0372],[.0095,.0372],[.0095,.0442],[.0058,.0442],[.0058,.0372]],[0,0,0],48,.0004));
}
/* Working end in the origin, shaft along +X, handle towards -Y. */
export const xx=(profile,seg=40)=>aim(lathe(profile,{seg,round:.0006}),[1,0,0],[0,0,0]);
export const hexKey=(r,short,long)=>tube([V(0,0,0),V(short*.5,0,0),V(short-r*3,0,0),V(short,-r*3,0),V(short,-long*.5,0),V(short,-long,0)],r,{seg:60,side:6});

/* the water column that measures the opening effort, on the mouthpiece */
const uPath=[V(0,0,-.064),V(0,-.004,-.086),V(.012,-.02,-.094),V(.022,-.052,-.094),V(.034,-.066,-.094),V(.046,-.052,-.094),V(.046,.005,-.094),V(.046,.03,-.094)];
const column=tube(uPath,.0042,{seg:90,side:12});
const inside=tube([V(.021,-.048,-.094),V(.026,-.06,-.094),V(.034,-.066,-.094),V(.043,-.06,-.094),V(.046,-.048,-.094),V(.046,-.02,-.094)],.0031,{seg:48,side:10});
const scale=join(at(rbox(.018,.075,.003,.001),{p:[.062,-.025,-.096]}),Array.from({length:8},(_,i)=>at(rbox(i%2?.006:.01,.0009,.001,.0003),{p:[.058,-.056+i*.0088,-.094]})));

export const gaugeNodes=[
  ["Sugemåler rør",column,glass],["Sugemåler vann",inside,water],["Sugemåler skala",scale,plastic]
];
