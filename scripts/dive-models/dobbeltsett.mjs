// Twinset: two cylinders with isolation manifold, bands, two first stages and the hoses.
// The diver looks towards +Z, so the diver's left is +X and the valve outlets face -Z.
// node scripts/dive-models/dobbeltsett.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,rbox,tube,sweep,section,slab,curve,follow,look,write} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI;
const R=.0855,X=.108,VY=.622;
function knurled(radius,height,teeth,depth){
  const shape=new THREE.Shape();
  for(let i=0;i<=teeth*8;i++){
    const a=i/(teeth*8)*TAU,r=radius+depth*.5*Math.max(-1,Math.min(1,Math.cos(a*teeth)*1.25));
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
  [-X,X].map(x=>[
    sweep(circle(x,R+.0024,y),section(.05,.005,.0022),()=>V(0,1,0),{seg:96,closed:true}),
    [-.0225,.0225].map(dy=>sweep(circle(x,R+.005,y+dy),section(.004,.003,.0014),()=>V(0,1,0),{seg:96,closed:true}))
  ]),
  [-1,1].map(z=>at(rbox(.064,.046,.008,.0035),{p:[0,y,z*.047]})),
  // Tightening lugs on the outside of each band, with a bolt through them.
  [-1,1].map(side=>[
    [-1,1].map(k=>at(rbox(.018,.044,.0065,.0025),{p:[side*(X+R+.010),y,k*.0085]})),
    aim(cyl(.0042,.036,{seg:14}),[0,0,1],[side*(X+R+.012),y,0]),
    aim(hex(.0085,.0075),[0,0,1],[side*(X+R+.012),y,-.0165]),
    aim(hex(.0085,.0075),[0,0,1],[side*(X+R+.012),y,.0165])
  ])
]));
/* the long bolts that carry the backplate */
const bolts=join(bandY.map(y=>[
  aim(cyl(.0058,.162,{seg:16}),[0,0,1],[0,y,.006]),
  Array.from({length:7},(_,i)=>at(torus(.0058,.0009,{seg:20,side:6}),{p:[0,y,.064+i*.0032]})),
  [-.0525,.0525].map(z=>aim(cyl(.0165,.0035,{seg:32}),[0,0,1],[0,y,z])),
  aim(hex(.013,.009),[0,0,1],[0,y,-.059]),
  // Wing nut on the side towards the diver.
  aim(cyl(.0105,.012,{seg:20}),[0,0,1],[0,y,.061]),
  [-1,1].map(k=>at(rbox(.022,.012,.0055,.0026),{p:[k*.018,y+k*.004,.061],r:[0,0,k*.4]}))
]));

/* valves: body in the neck, knob outwards, outlet backwards */
const valve=side=>join(
  at(lathe([[0,.578],[.026,.578],[.026,.592],[.020,.596],[.022,.602],[.024,.612],[.024,.640],[.019,.650],[.010,.654],[0,.655]],{seg:40,round:.003}),{p:[side*X,0,0]}),
  at(hex(.029,.012),{p:[side*X,.590,0]}),
  aim(lathe([[0,0],[.016,0],[.016,.026],[.012,.028],[.012,.036],[0,.036]],{seg:32}),[side,0,0],[side*(X+.018),VY,0]),
  aim(lathe([[0,0],[.0185,0],[.0185,.026],[.015,.029],[0,.029]],{seg:32}),[0,0,-1],[side*X,VY,-.016])
);
const knob=side=>join(
  aim(knurled(.031,.032,18,.0034),[side,0,0],[side*(X+.070),VY,0]),
  [-.012,.012].map(d=>aim(torus(.0318,.0016,{seg:48,side:8}).rotateX(PI/2),[side,0,0],[side*(X+.070+d),VY,0])),
  aim(lathe([[0,0],[.015,0],[.012,.006],[0,.007]],{seg:32}),[side,0,0],[side*(X+.085),VY,0])
);
const manifold=join(
  aim(cyl(.0105,2*X-.02,{seg:24}),[1,0,0],[0,VY,0]),
  [-1,1].map(s=>[
    aim(hex(.018,.018),[1,0,0],[s*(X-.031),VY,0]),
    aim(cyl(.0145,.012,{seg:32}),[1,0,0],[s*(X-.047),VY,0])
  ]),
  aim(cyl(.0185,.046,{seg:32,round:.003}),[1,0,0],[0,VY,0]),
  [-.030,-.0245,.0245,.030].map(x=>at(torus(.0128,.0016,{seg:32,side:8}),{p:[x,VY,0],r:[0,PI/2,0]})),
  [-.06,.06].map(x=>aim(knurled(.0155,.008,16,.0014),[1,0,0],[x,VY,0])),
  at(cyl(.012,.030,{seg:24}),{p:[0,VY+.020,0]}),
  at(hex(.0155,.010),{p:[0,VY+.020,0]})
);
const isolator=join(
  at(knurled(.033,.024,18,.0036),{p:[0,VY+.048,0]}),
  at(torus(.026,.0018,{seg:48,side:8}),{p:[0,VY+.0605,0],r:[PI/2,0,0]}),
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
    aim(knurled(.0285,.020,18,.0028),[0,0,1],[x,VY,-.055]),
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
  // Housing, a ring round the cover, and spokes between slots on the front.
  out(o,lathe([[0,-.019],[.026,-.018],[.039,-.010],[.0405,.004],[.043,.006],[.043,.009],[.040,.011],[.039,.015],[.033,.019],[.024,.0205],[.022,.017],[0,.017]],{seg:56,round:.0016})),
  out(o,torus(.0418,.0022,{seg:56,side:8}).rotateX(PI/2),.0078),
  Array.from({length:10},(_,i)=>{const a=i/10*TAU;return out(o,tube([[Math.cos(a)*.0235,.0205,Math.sin(a)*.0235],[Math.cos(a+.2)*.030,.0212,Math.sin(a+.2)*.030],[Math.cos(a+.34)*.036,.0178,Math.sin(a+.34)*.036]],.0019,{seg:10,side:8}))}),
  out(o,torus(.0225,.002,{seg:40,side:8}).rotateX(PI/2),.0208),
  aim(lathe([[0,0],[.012,0],[.012,.016],[.009,.018],[0,.018]],{seg:24}),[1,0,0],[o.p.x+.030,o.p.y,o.p.z]),
  // Exhaust deflector under the housing.
  sweep(curve([[o.p.x-.033,o.p.y-.030,o.p.z+.002],[o.p.x-.018,o.p.y-.043,o.p.z-.004],[o.p.x,o.p.y-.047,o.p.z-.005],[o.p.x+.018,o.p.y-.043,o.p.z-.004],[o.p.x+.033,o.p.y-.030,o.p.z+.002]]),section(.022,.010,.0045),()=>V(0,0,1),{seg:32})
]));
const purges=join(seconds.map(o=>[
  out(o,lathe([[0,0],[.020,0],[.0195,.005],[.012,.009],[0,.0102]],{seg:40,round:.002}),.019),
  [-.006,0,.006].map(y=>tube([V(-.009,y,0),V(0,y,0),V(.009,y,0)].map((q,i)=>o.p.clone().addScaledVector(V(...o.n).normalize(),i===1?.0298:.0278).add(V(q.x*Math.abs(o.n[2]),y,q.x*o.n[0]))),.0012,{seg:12,side:8}))
]));
const mouths=join(seconds.map((o,i)=>{
  const dir=V(i?.62:-.62,-.68,-.42).normalize(),from=o.p.clone().add(V(i?.022:-.022,-.028,-.006));
  const at_=k=>from.clone().addScaledVector(dir,k);
  return [
    aim(lathe([[0,0],[.0135,0],[.0135,.004],[.0112,.006],[.0112,.018],[.0135,.020],[0,.020]],{seg:32,round:.001}),dir.toArray(),from.toArray()),
    sweep(curve([at_(.019),at_(.021),at_(.024)]),section(.052,.03,.0145),()=>V(1,0,0),{seg:4}),
    [-1,1].map(k=>sweep(curve([at_(.022).add(V(k*.012,0,0)),at_(.038).add(V(k*.015,0,0))]),section(.012,.005,.0024),()=>V(1,0,0),{seg:4}))
  ];
}));
/* bungee necklace for the backup, on the diver's left */
const neckAt=seconds[1].p;
const necklace=tube([neckAt.clone().add(V(-.014,-.036,0)),neckAt.clone().add(V(-.052,.01,-.004)),neckAt.clone().add(V(-.047,.066,0)),V(.052,.575,-.085),V(.038,.60,-.04),V(.05,.585,-.018)],.0032,{seg:80,side:8});
/* rubber rings that hold the stowed long hose */
const keepers=join([.19,.33].map(y=>tube(Array.from({length:64},(_,i)=>{
  const a=i/64*TAU,lift=.0045+.013*Math.exp(-(((Math.atan2(Math.sin(a+.6),Math.cos(a+.6)))/.22)**2));
  return on(-1,a,y,lift);
}),.0042,{seg:128,side:8,closed:true})));
/* crimped sleeves on the hoses */
function ferrule(points,radius,from,flip){
  const path=curve(points),u=flip?1-from/path.getLength():from/path.getLength(),h=radius+.0024;
  const dir=path.getTangentAt(u).multiplyScalar(flip?-1:1);
  return aim(lathe([[0,-.013],[radius+.0012,-.013],[h,-.010],[h,-.004],[h-.0012,-.0026],[h,-.0012],[h,.004],[h-.0012,.0054],[h,.0068],[h,.010],[radius+.0004,.013],[0,.013]],{seg:24,round:.0005}),dir.toArray(),path.getPointAt(u).toArray());
}
const sleeves=join([long,short,spg].map((path,i)=>[ferrule(path,i<2?.0068:.0062,.022,false),ferrule(path,i<2?.0068:.0062,.026,true)]));
const boots=join([-X,X].map(x=>at(lathe([[0,.008],[.06,-.004],[.084,-.004],[R+.0045,.014],[R+.006,.05],[R+.004,.074],[R+.0006,.078],[R-.002,.068]],{seg:72,round:.003}),{p:[x,0,0]})));
const necks=join([-X,X].map(x=>[
  at(lathe([[.02,.562],[.032,.562],[.033,.568],[.030,.571],[.033,.574],[.031,.580],[.02,.580]],{seg:40,round:.001}),{p:[x,0,0]})
]));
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

const parts=[
  ["Venstre flaske",tank(X),{color:"#93a7b3",metalness:.5,roughness:.4}],
  ["Manifold",manifold,look.metal],
  ["Høyre flaske",tank(-X),{color:"#93a7b3",metalness:.5,roughness:.4}],
  ["Isolator",isolator,look.accent],
  ["Flaskebånd",bands,{color:"#9aa6ae",metalness:.6,roughness:.38}],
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
  ["Bolter",bolts,{color:"#c3ccd2",metalness:.6,roughness:.35}],
  ["Munnstykker",mouths,{color:"#3c4c58",roughness:.75}],
  ["Halsstrikk",necklace,look.accent],
  ["Slangestrikk",keepers,{color:"#2e3b45",roughness:.8}],
  ["Flaskeføtter",boots,{color:"#1b2228",roughness:.75}],
  ["Halsringer",necks,look.metal]
];
// Companions go five places apart from their host, so the viewer moves the two alike.
const waiting=[
  ["Slanger",["Slangehylser",follow(sleeves,hoses),{color:"#c3ccd2",metalness:.6,roughness:.35}]],
  ["Urskive",["Viser",follow(needle,dial),{color:"#141a1f",roughness:.6}]]
];
const order=[];
while(parts.length||waiting.length){
  const i=waiting.findIndex(([host])=>{const h=order.findIndex(part=>part[0]===host);return h>=0&&(h%5===order.length%5||!parts.length)});
  order.push(i>=0?waiting.splice(i,1)[0][1]:parts.length?parts.shift():waiting.shift()[1]);
}
await write(new URL("../../assets/models/dykking-dobbeltsett.glb",import.meta.url).pathname,order);
