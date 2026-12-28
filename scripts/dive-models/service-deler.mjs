// Parts and shapes the service models of the first stages share (dykking-service*.mjs).
// The axis of a first stage lies along x, the end cap to the left, the DIN end downwards.
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab}=D;
export const PI=Math.PI,TAU=PI*2;
export const chrome={color:"#dbe3e8",metalness:.85,roughness:.28},steel={color:"#8f9ea8",metalness:.75,roughness:.38},
  black={color:"#20272d",roughness:.6},rubber={color:"#272d32",roughness:.48},brass={color:"#c2a262",metalness:.6,roughness:.38};

export const X=[1,0,0];
/** Turned along x: profile is [radius, x]. */
export const turn=(profile,p=[0,0,0],seg=72,round=.0008)=>aim(lathe(profile,{seg,round}),X,p);
/** A ring round the x axis. */
export const oring=(x,r,thick,y=0,z=0)=>torus(r,thick,{seg:64,side:12}).rotateY(PI/2).translate(x,y,z);
export const disc=(x0,x1,r,hole=0)=>turn(hole?[[hole,x0],[r,x0],[r,x1],[hole,x1],[hole,x0]]:[[0,x0],[r,x0],[r,x1],[0,x1]]);
export const spring=(x0,x1,r,wire,turns)=>{const pts=[];for(let i=0;i<=turns*24;i++){const k=i/(turns*24),a=k*turns*TAU;pts.push(V(x0+(x1-x0)*k,Math.cos(a)*r,Math.sin(a)*r))}return tube(pts,wire,{seg:turns*26,side:8})};
/** A screw thread round the x axis: a helix with a V profile, sunk a little into the part under it, that
 *  runs out to nothing at both ends. */
export const thread=(x0,x1,r,pitch=.0019,depth=.00065,y=0,z=0)=>{
  const turns=Math.abs(x1-x0)/pitch,n=Math.ceil(turns*72),half=Math.sign(x1-x0)*pitch*.46;
  const position=[],index=[];
  for(let i=0;i<=n;i++){
    const k=i/n,a=k*turns*TAU,run=Math.min(1,k*turns*2,(1-k)*turns*2),x=x0+(x1-x0)*k,c=Math.cos(a),s=Math.sin(a);
    for(const [dx,dr] of [[-half,-depth*.6],[-half*.12,depth*run],[half*.12,depth*run],[half,-depth*.6]]){const R=r+dr;position.push(x+dx,y+c*R,z+s*R)}
    if(i)for(let j=0;j<3;j++){const p=(i-1)*4+j,q=i*4+j;index.push(p,q,p+1,q,q+1,p+1)}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return g;
};
/* The faces that must not be scratched are nodes of their own, so the guide can light them red. */
export const red={color:"#aeb9c0",metalness:.6,roughness:.3};
export const bumps=(x,r,n,w,h,d)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return at(rbox(w,h,d,Math.min(h,d)*.3),{p:[x,Math.cos(a)*r,Math.sin(a)*r],r:[a,0,0]})});
export const out=name=>new URL(`../../assets/models/dykking-service-${name}.glb`,import.meta.url).pathname;


/** A jaw round the x axis, open towards +Y, and a handle down. */
export const spanner=(inner,outer,thick,long)=>{
  const s=new THREE.Shape(),open=.85;
  s.absarc(0,0,outer,PI/2+open*.7,PI/2-open*.7+TAU,false);
  s.lineTo(inner*.72,inner*.72);s.absarc(0,0,inner,PI/2-open+TAU,PI/2+open,true);s.closePath();
  const jaw=slab(s,thick,thick*.2,{seg:24}).rotateY(PI/2);
  return join(jaw,at(rbox(thick*.85,long,outer*.62,thick*.35),{p:[0,-outer*.8-long/2,0]}));
};
/** The parts of a balanced diaphragm first stage that look the same from model to model. */
export function diaphragmCore(){
  const cap=join(turn([[.014,-.056],[.026,-.056],[.027,-.052],[.027,-.036],[.0232,-.036],[.0232,-.051],[.014,-.052],[.014,-.056]]),bumps(-.047,.027,14,.012,.003,.005),thread(-.0395,-.0365,.023));
  const hydro=turn([[0,-.049],[.014,-.0495],[.018,-.047],[.0225,-.047],[.0225,-.0445],[.017,-.0445],[.013,-.047],[0,-.0465]]);
  const transmitter=join(disc(-.046,-.043,.010),disc(-.043,-.034,.0042));
  const adjuster=join(disc(-.036,-.029,.0145,.0048),thread(-.0355,-.0295,.0148,.0016,.0005),bumps(-.0362,.0095,4,.0012,.003,.003));
  const mainSpring=spring(-.028,-.011,.0105,.0021,5);
  const carrier=join(disc(-.011,-.0085,.0135),disc(-.0085,-.0055,.0075));
  const clamp=join(turn([[.0165,-.040],[.0212,-.040],[.0212,-.028],[.0235,-.026],[.0235,-.004],[.0215,-.004],[.0215,-.008],[.0165,-.012],[.0165,-.040]]),
    bumps(-.016,.0235,6,.008,.0016,.006),thread(-.0395,-.030,.0216),thread(-.0115,-.0045,.0214));
  const membrane=turn([[0,-.0052],[.013,-.0052],[.016,-.0062],[.019,-.0046],[.022,-.0046],[.022,-.003],[.0188,-.003],[.016,-.0046],[.013,-.0036],[0,-.0036]]);
  const lifter=join(disc(-.0034,-.0012,.006),disc(-.0012,.016,.0017));
  const seat=join(turn([[0,.0165],[.0022,.0165],[.0048,.0185],[.0048,.022],[0,.022]]),disc(.022,.031,.0032));
  const seatFace=disc(.0153,.0167,.0042);
  const valveSpring=spring(.0305,.041,.0042,.0009,5);
  /* the DIN end goes downwards from the body */
  const down=(profile,y,seg=48)=>at(lathe(profile,{seg,round:.0008}),{p:[.018,y,0]});
  const ringY=(y,r,t)=>torus(r,t,{seg:40,side:8}).rotateX(PI/2).translate(.018,y,0);
  const filter=join(down([[0,0],[.0062,0],[.0045,.010],[0,.013]],-.040,24),down([[.0062,-.0015],[.0078,-.0015],[.0078,0],[.0062,0]],-.040));
  const groove=(r,y,w=.0017,deep=.0013)=>[[r,y-w],[r-deep,y-w*.8],[r-deep,y+w*.8],[r,y+w]];
  const connector=join(down([[.0066,-.062],[.0092,-.062],...groove(.0108,-.0645+.0045,.0016),[.0112,-.050],[.0095,-.049],...groove(.0095,-.032,.0015,.0011),[.0095,-.0285],[.0066,-.0285],[.0066,-.062]],0),
    thread(-.047,-.034,.0096,.0018,.0006).rotateZ(PI/2).translate(.018,0,0));
  const wheel=join(down([[.0118,-.052],[.021,-.052],[.022,-.048],[.022,-.036],[.019,-.033],[.0118,-.033],[.0118,-.052]],0),
    Array.from({length:18},(_,i)=>{const a=i/18*TAU;return at(rbox(.0035,.014,.003,.001),{p:[.018+Math.sin(a)*.022,-.042,Math.cos(a)*.022],r:[0,a,0]})}));
  return {cap,hydro,transmitter,adjuster,mainSpring,carrier,clamp,membrane,lifter,seat,seatFace,valveSpring,filter,connector,wheel,ringY};
}
