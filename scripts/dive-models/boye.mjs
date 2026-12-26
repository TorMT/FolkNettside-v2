// Surface marker buoy, half filled, with dump valve, line, finger spool and double ender.
// node scripts/dive-models/boye.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,curve,follow,look,write} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI,H=.66;
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
/** Half width, half depth and squareness of the buoy at height share t. */
function shape(t){
  const full=smooth(.30,.66,t),mouth=smooth(0,.12,t),dome=t<.88?1:Math.sqrt(Math.max(0,1-((t-.88)/.12)**2));
  const a=mix(mix(.050,.096,mouth),.076,full)*mix(.12,1,dome);
  const b=mix(mix(.016,.008,mouth),.076,full**1.6)*mix(.12,1,dome);
  return {a,b,full};
}
/** A point on the skin: angle 0 is the +X edge, PI/2 the front (+Z). */
function skin(t,angle,lift=0){
  const {a,b,full}=shape(t),c=Math.cos(angle),s=Math.sin(angle),square=mix(.75,1,full);
  const x=Math.sign(c)*Math.abs(c)**square*(a+lift);
  // A few slanted creases where the empty lower half folds, soft tension folds up into the air.
  const loose=1-full,crease=(t0,slope,width,depth)=>depth*Math.exp(-(((t-t0-slope*x)/width)**2));
  const fold=loose*(crease(.14,.45,.030,.009)+crease(.24,-.60,.026,-.011)+crease(.36,.30,.040,.010)+crease(.47,-.25,.030,-.006))
    +.0018*Math.sin(angle*5+t*7)*Math.exp(-(((t-.52)/.09)**2));
  const z=Math.sign(s)*Math.abs(s)**square*(b+lift)+fold+.016*loose**2*Math.sin(t*9);
  // The flat part hangs with a half twist, so it reads as fabric from any side.
  const turn=.58*Math.sin(PI*smooth(.04,.62,t));
  return V(x*Math.cos(turn)+z*Math.sin(turn),t*H,-x*Math.sin(turn)+z*Math.cos(turn));
}
function grid(rows,cols,point,wrap=true){
  const position=[],index=[],n=wrap?cols:cols+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<n;j++){const p=point(i/rows,j/cols);position.push(p.x,p.y,p.z)}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;
    index.push(a,b,c,b,d,c);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);
  return clean(g);
}

const bag=join(
  grid(150,72,(u,v)=>skin(u,-v*TAU)),
  at(ball(.0095),{p:[0,H,0],s:[1,.35,1]})
);
const seams=join(
  [0,PI].map(a=>tube(Array.from({length:40},(_,i)=>skin(.015+i/39*.95,a,.0008)),.0026,{seg:160,side:8})),
  [.115,.90].map(t=>tube(Array.from({length:48},(_,i)=>skin(t,i/48*TAU,.0006)),.0018,{seg:96,side:6,closed:true}))
);
// Two bands, so the pair stays with the bag when the viewer pulls the parts apart.
const reflex=join([.775,.16].map(t0=>grid(8,72,(u,v)=>skin(t0+u*.042,-v*TAU,.0018))));
const handle=join(
  tube([skin(.965,0,-.004),V(.022,H+.022,0),V(0,H+.030,0),V(-.022,H+.022,0),skin(.965,PI,-.004)],.0045,{seg:40,side:10}),
  // Webbing loop under the mouth, where the line is tied on.
  sweep(curve([[-.030,.012,0],[-.018,-.022,0],[0,-.034,0],[.018,-.022,0],[.030,.012,0]]),section(.016,.0045),()=>V(0,0,1),{seg:40})
);
const mouth=join(
  tube(Array.from({length:40},(_,i)=>{const a=i/40*TAU;return V(Math.cos(a)*.051,.002,Math.sin(a)*.0165)}),.0062,{seg:80,side:12,closed:true}),
  sweep(curve([[0,-.001,0],[0,.009,0],[0,.020,0]]),t=>{const {a,b}=shape(t*.03);return section(2*a+.004,2*b+.004,b)},()=>V(1,0,0),{seg:6})
);

const VT=.70,face=skin(VT,PI/2),front=face.z;
const valve=join(
  aim(lathe([[0,-.008],[.033,-.008],[.034,.004],[.027,.008],[.025,.014],[.014,.017],[0,.017]],{seg:48,round:.0025}),[0,0,1],[0,face.y,front]),
  at(torus(.0285,.003,{seg:48,side:8}),{p:[0,face.y,front+.008]}),
  Array.from({length:6},(_,i)=>{const a=i/6*TAU;return tube([[Math.cos(a)*.006,face.y+Math.sin(a)*.006,front+.0172],[Math.cos(a)*.019,face.y+Math.sin(a)*.019,front+.0145]],.0016,{seg:4,side:8})})
);
const cordEnd=V(.128,.34,.050);
const pull=join(
  tube([[0,face.y-.003,front+.016],[.012,face.y-.030,front+.022],[.066,.42,.078],cordEnd],.0022,{seg:64,side:8}),
  at(ball(.014),{p:[cordEnd.x,cordEnd.y-.010,cordEnd.z]})
);

/* finger spool facing the viewer */
const S=V(.085,-.175,.0),RS=.064;
function flange(z){
  const disc=new THREE.Shape();disc.absarc(0,0,RS,0,TAU);
  const hole=(x,y,r)=>{const p=new THREE.Path();p.absarc(x,y,r,0,TAU,true);disc.holes.push(p)};
  hole(0,0,.015);
  for(let i=0;i<6;i++){const a=i/6*TAU;hole(Math.cos(a)*.040,Math.sin(a)*.040,.0085)}
  return at(slab(disc,.008,.0028,{seg:32}),{p:[S.x,S.y,z]});
}
const spool=join(
  flange(.019),flange(-.019),
  at(lathe([[.0148,-.017],[.021,-.017],[.021,.017],[.0148,.017],[.0148,-.017]],{seg:40}),{p:S.toArray(),r:[PI/2,0,0]})
);
const wound=Array.from({length:8},(_,i)=>at(torus(.0285-.0012*(i%2),.0026,{seg:64,side:8}),{p:[S.x,S.y,-.0122+i*.0035]}));
const line=join(
  tube([[S.x-.022,S.y+.019,.006],[S.x-.030,S.y+.060,.004],[.026,-.085,0],[.004,-.052,0],[0,-.036,0]],.0024,{seg:64,side:8}),
  at(torus(.0062,.0024,{seg:24,side:8}),{p:[0,-.034,0],r:[0,PI/2,0]})
);

/* double ender: two bolt snaps back to back, one end through a hole in the flange */
const hole=V(S.x+.044,S.y,.019);
function snap(){
  // Built upright with the joint at the origin and the hook at the top.
  const hook=curve([[-.0065,.026,0],[-.012,.040,0],[-.008,.054,0],[.004,.058,0],[.0125,.049,0],[.0105,.038,0]]);
  return join(
    lathe([[0,.004],[.006,.004],[.0085,.010],[.0075,.024],[.0095,.028],[0,.032]],{seg:24,round:.002}),
    tube(hook,.0042,{seg:40,side:10}),
    tube([[.0045,.026,0],[.0095,.038,0]],.0028,{seg:6,side:8}),
    at(ball(.004),{p:[.0095,.028,0]})
  );
}
const snaps=join(snap(),at(snap(),{r:[PI,0,0]}),torus(.0062,.003,{seg:24,side:8}),at(cyl(.0034,.012),{}));
const ender=at(snaps,{s:[1.2,1.2,1.2],p:[hole.x+.004,hole.y-.060,hole.z+.0005],r:[0,PI/2-.35,0]});

const skinned=join(bag,seams);
// Parts five places apart get the same spread in the viewer: Bøye and Refleksbånd, Spole and Spolesnor.
await write(new URL("../../assets/models/dykking-boye.glb",import.meta.url).pathname,[
  ["Løftestropp",handle,{color:"#2b3a44",roughness:.85}],
  ["Overtrykksventil",valve,{color:"#2b343b",roughness:.5}],
  ["Utløsersnor",pull,look.accent],
  ["Spole",spool,{color:"#3f5462",roughness:.45}],
  ["Bøye",skinned,{color:"#ee6416",roughness:.8}],
  ["Snor",line,{color:"#e8eef0",roughness:.7}],
  ["Fylleåpning",mouth,{color:"#1c2830",roughness:.8}],
  ["Dobbeltkrok",ender,look.metal],
  ["Spolesnor",join(wound),{color:"#e8eef0",roughness:.7}],
  ["Refleksbånd",follow(reflex,skinned),{color:"#dfe8ea",metalness:.4,roughness:.38}]
]);
