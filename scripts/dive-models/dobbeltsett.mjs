// Twinset: two cylinders with isolation manifold, bands, two first stages and the hoses.
// The diver looks towards +Z, so the diver's left is +X and the valve outlets face -Z.
// node scripts/dive-models/dobbeltsett.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,rbox,tube,sweep,section,slab,curve,look,write} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI;
const R=.0855,X=.108,VY=.622;
function knurled(radius,height,teeth,depth){
  const shape=new THREE.Shape();
  for(let i=0;i<=teeth*8;i++){
    const a=i/(teeth*8)*TAU,r=radius+depth*(Math.cos(a*teeth)*.5);
    shape[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);
  }
  return at(slab(shape,height,Math.min(.004,height*.3),{seg:4}),{r:[PI/2,0,0]});
}
const hex=(radius,height)=>{
  const shape=new THREE.Shape();
  for(let i=0;i<=6;i++){const a=i/6*TAU;shape[i?"lineTo":"moveTo"](Math.cos(a)*radius,Math.sin(a)*radius)}
  return at(slab(shape,height,.0018,{seg:2,steps:2}),{r:[PI/2,0,0]});
};

/* cylinders */
const tank=x=>at(lathe([[0,.016],[.045,.010],[.068,0],[.081,.006],[R,.028],[R,.488],[.0825,.515],[.070,.540],[.050,.557],[.029,.567],[.024,.570],[.024,.586],[0,.586]],{seg:96,round:.007}),{p:[x,0,0]});

/* bands with a centre bolt each */
const bandY=[.14,.40];
const circle=(x,r,y)=>new THREE.CatmullRomCurve3(Array.from({length:48},(_,i)=>V(x+Math.cos(i/48*TAU)*r,y,Math.sin(i/48*TAU)*r)),true);
const bands=join(bandY.map(y=>[
  [-X,X].map(x=>sweep(circle(x,R+.0022,y),section(.048,.0048,.0022),()=>V(0,1,0),{seg:96,closed:true})),
  [-1,1].map(z=>at(rbox(.064,.046,.008,.0035),{p:[0,y,z*.047]})),
  aim(cyl(.0055,.150,{seg:16}),[0,0,1],[0,y,0]),
  aim(hex(.013,.009),[0,0,1],[0,y,-.056]),
  aim(cyl(.017,.004,{seg:32}),[0,0,1],[0,y,-.052]),
  aim(hex(.012,.008),[0,0,1],[0,y,.066])
]));

/* valves: body in the neck, knob outwards, outlet backwards */
const valve=side=>join(
  at(lathe([[0,.578],[.026,.578],[.026,.592],[.020,.596],[.022,.602],[.024,.612],[.024,.640],[.019,.650],[.010,.654],[0,.655]],{seg:40,round:.003}),{p:[side*X,0,0]}),
  at(hex(.029,.012),{p:[side*X,.590,0]}),
  aim(lathe([[0,0],[.016,0],[.016,.026],[.012,.028],[.012,.036],[0,.036]],{seg:32}),[side,0,0],[side*(X+.018),VY,0]),
  aim(lathe([[0,0],[.0185,0],[.0185,.026],[.015,.029],[0,.029]],{seg:32}),[0,0,-1],[side*X,VY,-.016])
);
const knob=side=>join(
  aim(knurled(.031,.032,12,.0065),[side,0,0],[side*(X+.070),VY,0]),
  aim(lathe([[0,0],[.015,0],[.012,.006],[0,.007]],{seg:32}),[side,0,0],[side*(X+.085),VY,0])
);
const manifold=join(
  aim(cyl(.0105,2*X-.02,{seg:24}),[1,0,0],[0,VY,0]),
  [-1,1].map(s=>[
    aim(hex(.018,.018),[1,0,0],[s*(X-.031),VY,0]),
    aim(cyl(.0145,.012,{seg:32}),[1,0,0],[s*(X-.047),VY,0])
  ]),
  aim(cyl(.0185,.046,{seg:32,round:.003}),[1,0,0],[0,VY,0]),
  at(cyl(.012,.030,{seg:24}),{p:[0,VY+.020,0]}),
  at(hex(.0155,.010),{p:[0,VY+.020,0]})
);
const isolator=join(
  at(knurled(.033,.024,12,.007),{p:[0,VY+.048,0]}),
  at(lathe([[0,0],[.016,0],[.013,.006],[0,.007]],{seg:32}),{p:[0,VY+.059,0]})
);

/* first stages on the outlets: hand wheel, body and end cap hanging down and outwards */
const FZ=-.096;
const first=side=>{
  const x=side*X;
  const port=(dir,y,plug=.004)=>{
    const d=V(...dir).normalize();
    return [aim(hex(.0095,.007),d.toArray(),[x+d.x*.031,y,FZ+d.z*.031]),
      aim(cyl(.0056,plug,{seg:16}),d.toArray(),[x+d.x*(.0345+plug/2),y,FZ+d.z*(.0345+plug/2)])];
  };
  return join(
    aim(knurled(.0285,.020,11,.005),[0,0,1],[x,VY,-.055]),
    aim(cyl(.0145,.030,{seg:32}),[0,0,1],[x,VY,-.066]),
    at(lathe([[0,-.066],[.019,-.064],[.023,-.058],[.023,-.044],[.018,-.040],[.030,-.034],[.031,-.026],[.031,.014],[.026,.022],[0,.024]],{seg:56,round:.003}),{p:[x,VY,FZ]}),
    at(torus(.0236,.0018,{seg:48,side:8}),{p:[x,VY-.051,FZ],r:[PI/2,0,0]}),
    port([side,0,0],VY-.012,.014),port([-side,0,0],VY-.012),port([side*.6,0,-.8],VY-.004),
    port([-side*.5,0,-.87],VY-.02),at(hex(.017,.008),{p:[x,VY-.069,FZ]})
  );
};

/* hoses */
/** A point on the back of a cylinder, angle from -Z towards +X, lifted off the surface. */
const on=(side,angle,y,lift=.0075)=>V(side*X+Math.sin(angle)*(R+lift),y,-Math.cos(angle)*(R+lift));
const seconds=[
  {p:on(-1,.30,.455,.021),n:[.30,0,-.95]},
  {p:on(1,-.25,.485,.021),n:[-.25,0,-.97]}
];
const inlet=(i,side)=>seconds[i].p.clone().add(V(side*.052,0,0));
const long=[V(-X-.036,VY-.012,FZ),V(-X-.078,.595,-.092),on(-1,-.85,.50),on(-1,-.75,.30),on(-1,-.55,.13,.012),on(-1,-.1,.070,.009),on(-1,.45,.10,.014),on(-1,.55,.25),on(-1,.55,.40,.012),inlet(0,1).add(V(.020,-.035,0)),inlet(0,1).add(V(.012,0,0)),inlet(0,1).add(V(-.006,0,0))];
const short=[V(X+.036,VY-.012,FZ),V(X+.070,.600,-.100),V(X+.062,.53,-.112),inlet(1,1).add(V(.030,-.005,-.004)),inlet(1,1).add(V(-.006,0,0))];
const gaugeAt=on(1,.55,.205,.019);
const spg=[V(X+Math.sin(.9)*0+.022,VY-.050,FZ-.012),V(X+.070,.535,-.096),on(1,.95,.46),on(1,.85,.36),on(1,.60,.29),gaugeAt.clone().add(V(0,.040,0)),gaugeAt.clone().add(V(0,.022,0))];
const hoses=join(
  tube(long,.0068,{seg:240,side:14}),
  tube(short,.0068,{seg:64,side:14}),
  tube(spg,.0062,{seg:96,side:12})
);
const fittings=join(
  [[long,1],[short,1]].map(([path])=>aim(hex(.0105,.016),[1,0,0],path.at(-1).toArray())),
  aim(hex(.009,.016),[0,1,0],spg.at(-1).toArray()),
  // Bolt snaps that hold the gauge and the long hose to the lower band.
  [on(1,.55,.158,.011),on(-1,-.62,.14,.022)].map(p=>[at(torus(.009,.0028,{seg:24,side:8}),{p:p.toArray()}),at(rbox(.009,.026,.007,.003),{p:[p.x,p.y-.018,p.z]})])
);
/** A small second stage facing outwards from the cylinder. */
const out=(o,shape,offset=0)=>aim(shape,o.n,o.p.clone().add(V(...o.n).normalize().multiplyScalar(offset)).toArray());
const stages=join(seconds.map(o=>[
  out(o,torus(.033,.0026,{seg:56,side:8}).rotateX(PI/2),.0175),
  out(o,lathe([[0,-.019],[.026,-.018],[.039,-.010],[.041,.006],[.037,.014],[.028,.019],[0,.019]],{seg:56,round:.004})),
  aim(lathe([[0,0],[.012,0],[.012,.016],[.009,.018],[0,.018]],{seg:24}),[1,0,0],[o.p.x+.030,o.p.y,o.p.z]),
  at(rbox(.050,.018,.022,.008),{p:[o.p.x,o.p.y-.040,o.p.z+.003]})
]));
const purges=join(seconds.map(o=>out(o,lathe([[0,0],[.021,0],[.019,.006],[.011,.0095],[0,.0105]],{seg:40,round:.002}),.018)));
/* gauge */
const gn=[Math.sin(.55),0,-Math.cos(.55)];
const gauge=aim(lathe([[0,-.017],[.028,-.016],[.033,-.008],[.033,.008],[.030,.012],[.027,.008],[0,.008]],{seg:48,round:.003}),gn,gaugeAt.toArray());
const gv=V(...gn);
const dial=aim(cyl(.0272,.002,{seg:48,round:.0004}),gn,gaugeAt.clone().addScaledVector(gv,.0086).toArray());
const right=V().crossVectors(V(0,1,0),gv).normalize();
const face=(a,r)=>gaugeAt.clone().addScaledVector(gv,.0103).addScaledVector(right,Math.cos(a)*r).addScaledVector(V(0,1,0),Math.sin(a)*r);
const needle=join(
  tube([face(PI*1.2,.004),face(.55,.021)],.001,{seg:4,side:8}),
  Array.from({length:11},(_,i)=>{const a=PI*1.25-i/10*PI*1.5;return tube([face(a,.020),face(a,.025)],.0007,{seg:2,side:6})})
);

// The order decides the small spread the viewer adds: parts five apart move together.
await write(new URL("../../assets/models/dykking-dobbeltsett.glb",import.meta.url).pathname,[
  ["Venstre flaske",tank(X),{color:"#93a7b3",metalness:.5,roughness:.4}],
  ["Manifold",manifold,look.metal],
  ["Høyre flaske",tank(-X),{color:"#93a7b3",metalness:.5,roughness:.4}],
  ["Isolator",isolator,look.accent],
  ["Flaskebånd",bands,{color:"#3d4a53",metalness:.6,roughness:.35}],
  ["Slanger",hoses,{color:"#141a1f",roughness:.7}],
  ["Venstre kran",valve(1),look.metal],
  ["Manometer",gauge,look.plastic],
  ["Høyre kran",valve(-1),look.metal],
  ["Venstre kranratt",knob(1),look.plastic],
  ["Andretrinn",stages,look.plastic],
  ["Slangekoblinger",fittings,look.metal],
  ["Urskive",dial,look.white],
  ["Høyre kranratt",knob(-1),look.plastic],
  ["Venstre førstetrinn",first(1),look.dark],
  ["Luftedusjer",purges,look.accent],
  ["Høyre førstetrinn",first(-1),look.dark],
  ["Viser",needle,{color:"#141a1f",roughness:.6}]
]);
