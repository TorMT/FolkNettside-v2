// Sidemount, mounted: two cylinders along the sides. node scripts/dive-models/dykking-sidemount.mjs
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,rbox,tube,slab,skin,trunk,route,hose,webbing,LOOK,BODY}=D;
const PI=Math.PI,TAU=PI*2;

const R=D.TANK_R,X=.265,TZ=.07,TOP=-.06,VY=TOP+.034,BELT=-.37;
const SIDE={H:-1,V:1};                              // the diver's right is -X
const tanks=Object.values(SIDE).map(k=>D.tankBody(k*X,TZ,TOP+.03));

const valves={},stages={};
for(const [s,k] of Object.entries(SIDE)){
  valves[s]=D.valve(k*X,TZ,TOP,k);
  // Right: the turret points down for the long hose. Left: up, towards the neck.
  stages[s]=D.firstStage(valves[s].face,s==="H"?-1:1);
}
const PH=stages.H.ports,PV=stages.V.ports;

/** A point round a cylinder: angle from the front, positive towards the middle of the diver. */
const on=(k,a,y,lift)=>V(k*(X-Math.sin(a)*(R+lift)),y,TZ+Math.cos(a)*(R+lift));
/* band near the bottom with a cord stump, and two rubber bands that hold the hose */
const ring=(k,y,radius,thick,width,bulge=0)=>webbing(Array.from({length:40},(_,i)=>{
  const a=i/40*TAU,d=Math.atan2(Math.sin(a-.7),Math.cos(a-.7));
  return on(k,a,y,radius-R+bulge*Math.exp(-((d/.25)**2)));
}),{width,thick,across:[0,1,0],closed:true,seg:64});
const BY=-.50;
const bandEye=k=>on(k,2.15,BY,.022);
const band=k=>join(
  ring(k,BY,R+.0026,.0042,.042),
  at(rbox(.020,.034,.016,.005),{p:on(k,.0,BY,.008).toArray()}),           // screw of the clamp
  tube([on(k,2.15,BY,.004),bandEye(k)],.004,{seg:6}),
  ring(k,-.215,R+.0042,.0075,.016,.018),ring(k,-.40,R+.0042,.0075,.016,.018)
);
/* lower back piece with the rings for the cylinders */
const hipRing=k=>V(k*.180,-.405,.022);
const backBase=join(
  at(rbox(.27,.062,.008,.004),{p:[0,-.385,-.001]}),
  [-1,1].map(k=>[
    webbing([V(k*.12,-.385,.004),V(k*.160,-.385,.018),hipRing(k).add(V(0,.018,0))],{width:.04,across:[0,1,0]}),
    D.dring([k*.180,-.388,.022],[k,0,-.45])
  ])
);
const clip=k=>D.snap(bandEye(k).toArray(),hipRing(k).add(V(0,-.022,0)).toArray());
/* cord round the neck of each cylinder, its snap on the chest ring */
const chestRing=k=>skin(k*.108,-.062,1,.011);
const neckCord=k=>{
  const y=TOP+.003,hook=chestRing(k).add(V(k*.004,-.022,.008));
  const eye=hook.clone().add(V(k*.070,.0,-.004));
  const loop=Array.from({length:24},(_,i)=>{const a=i/24*TAU;return V(k*X+Math.cos(a)*.027,y,TZ+Math.sin(a)*.027)});
  return join(tube(loop,.0036,{seg:40,closed:true}),
    tube([V(k*(X-.020),y,TZ+.018),V(k*(X-.050),y-.012,TZ+.085),eye],.0036,{seg:20}),
    D.snap(eye.toArray(),hook.toArray()));
};

/* harness: shoulders, waist and crotch, with the chest rings */
const around=(y,lift,i,n)=>{
  const a=i/n*TAU,[w,d]=trunk(y),s=Math.sin(a),c=Math.cos(a),p=(Math.abs(s)**3+Math.abs(c)**3)**(-1/3);
  return V(s*p*(w+lift),y,BODY.z+c*p*(d+lift));
};
const shoulder=k=>[V(k*.04,-.075,.001),V(k*.075,-.02,-.001),V(k*.098,.048,.018),V(k*.115,.078,.075),V(k*.118,.076,.14),
  skin(k*.115,.048,1,.006),skin(k*.108,-.04,1,.006),skin(k*.103,-.16,1,.005),skin(k*.105,-.28,1,.005),skin(k*.12,BELT,1,.006)];
const harness=join(
  webbing(shoulder(1)),webbing(shoulder(-1)),
  webbing(Array.from({length:40},(_,i)=>around(BELT,.006,i,40)),{across:[0,1,0],closed:true,seg:100}),
  webbing([V(0,BELT,.004),V(0,-.46,.008),V(0,-.55,.035),V(0,-.595,.12),V(0,-.545,.21),skin(0,-.46,1,.008),skin(0,BELT,1,.016)],{width:.046}),
  at(D.buckle(),{p:skin(0,BELT,1,.017).toArray()}),
  [-1,1].map(k=>[D.dring(chestRing(k).toArray(),[k*.2,.1,1]),at(rbox(.056,.014,.011,.003),{p:skin(k*.108,-.052,1,.006).toArray()})])
);
/* small plate between the shoulder blades */
const plate=join(
  at(rbox(.17,.13,.006,.003),{p:[0,-.09,-.004]}),
  [-1,1].map(k=>[at(rbox(.028,.10,.010,.004),{p:[k*.052,-.09,-.008]}),at(torus(.012,.0034),{p:[k*.052,-.064,-.015]})])
);
/* bungees: from the plate, under the arm, over the valve and back */
const bungee=join(Object.values(SIDE).map(k=>{
  const y=TOP+.016,c=V(k*X,y,TZ);
  const round=Array.from({length:9},(_,i)=>{const a=-2.2+i/8*4.4;return V(c.x+k*Math.cos(a)*.033,y,c.z+Math.sin(a)*.033)});
  const under=[V(k*.052,-.064,-.019),V(k*.115,-.060,-.016),V(k*.178,-.050,-.002),V(k*.205,-.047,.038)];
  return [tube([...under,...round,...under.slice().reverse().map(p=>p.clone().add(V(0,-.014,-.001)))],.0042,{seg:110})];
}));
/* low wing */
const sheet=(()=>{
  const s=new THREE.Shape();s.absellipse(0,-.33,.085,.15,0,TAU);
  return at(slab(s,.008,.003,{seg:14,steps:1}),{p:[0,0,-.016]});
})();
const wing=join(D.bladder([[0,-.150,.030,.020,-.030],[.085,-.180,.042,.025,-.033],[.110,-.29,.044,.028,-.036],[.108,-.42,.044,.028,-.036],
  [.060,-.485,.036,.024,-.032],[0,-.497,.032,.022,-.030],[-.060,-.485,.036,.024,-.032],[-.108,-.42,.044,.028,-.036],
  [-.110,-.29,.044,.028,-.036],[-.085,-.180,.042,.025,-.033]],{seg:56}),sheet);

/* inflator: ribbed hose from the wing under the left arm, head on the chest */
const HEAD=[.108,-.145,.268];
const head=D.inflator(HEAD,[-.04,-1,0]);
const corrugated=route([V(.130,-.245,-.040),V(.185,-.215,.000),V(.200,-.175,.070),V(.188,-.130,.170),V(.150,-.110,.245),V(...HEAD)],{gap:.02,tanks,hold:.04});
const inflator=join(D.ribbed(corrugated),head.geometry);

/* second stages */
const MAIN=[0,.172,.305],BACKUP=[0,.072,.300];
const mainIn=D.inletOf(MAIN),backupIn=D.inletOf(BACKUP);
const from=(port,out=.028)=>[port.p,port.p.clone().addScaledVector(port.d,out)];
const into=(end,back=.045)=>[end.clone().add(V(-back,0,0)),end];
// Down along the right cylinder, up across the chest, round the neck outermost.
const long=hose(route([...from(PH.LPv1),on(-1,.95,-.125,.024),on(-1,.72,-.215,.012),on(-1,.70,-.33,.012),on(-1,.72,-.45,.014),on(-1,.68,-.55,.016),
  V(-.170,-.580,.200),V(-.115,-.470,.260),V(-.040,-.275,.262),V(.045,-.150,.266),V(.112,-.035,.255),V(.142,.050,.205),
  V(.122,.085,.115),V(.070,.088,.038),V(0,.090,.022),V(-.070,.092,.038),V(-.112,.108,.115),V(-.128,.145,.205),...into(mainIn,.05)],{tanks}));
const short=hose(route([...from(PV.LPh1),V(.175,.060,.085),V(.120,.108,.045),V(.060,.120,.040),V(0,.122,.042),V(-.070,.122,.048),
  V(-.130,.108,.100),V(-.146,.088,.195),...into(backupIn,.05)],{tanks,gap:.008,hold:.025}));
const suit=D.suitValve();
const toSuit=hose(route([...from(PV.LPh2,.022),V(.170,.015,.035),V(.182,-.075,.060),V(.196,-.165,.090),V(.205,-.215,.165),
  V(.160,-.215,.245),V(.11,-.20,.262),suit.end.clone().add(V(.028,0,.004)),suit.end],{tanks,gap:.009}),.0064);
const toWing=hose(route([...from(PV.LPv1,.02),V(.262,-.005,.215),V(.225,-.085,.215),V(.175,-.200,.255),V(.158,-.262,.268),V(.130,-.268,.280),
  head.barb.clone().add(V(.014,-.035,.008)),head.barb],{tanks,gap:.006,hold:.025}),.0064);

/* a small gauge on a short hose at each first stage */
const gauges={},hoses={};
for(const [s,k] of Object.entries(SIDE)){
  const port=stages[s].ports[s==="H"?"HPv":"HPh"];
  const clock=D.gauge([k*.182,.032,.170],[0,.25,1],[0,-1,0],.72);
  gauges[s]=clock.geometry;
  hoses[s]=hose(route([...from(port,.016),V(k*.184,-.030,.166),clock.end.clone().add(V(0,-.016,0)),clock.end],{gap:.006,tanks:[],hold:.03}),.0056);
}
const necklace=tube([[0,.074,.246],[.040,.084,.228],[.072,.103,.165],[.070,.110,.092],[0,.111,.050],[-.070,.110,.092],[-.072,.103,.165],[-.040,.084,.228]]
  .map(p=>V(...p)),.0036,{seg:80,side:8,closed:true});

const sides=(name,make)=>Object.entries(SIDE).map(([s,k])=>[`${name} ${s}`,...make(s,k)]);
await D.write(new URL("../../assets/models/dykking-sidemount.glb",import.meta.url).pathname,[
  ...sides("Flaske",(s,k)=>[D.cylinder(k*X,TZ,TOP),LOOK.tank]),
  ...sides("Kran",s=>[[valves[s].body,valves[s].wheel],LOOK.chrome]),
  ...sides("Bånd",(s,k)=>[band(k),LOOK.band]),
  ...sides("Karabin",(s,k)=>[clip(k),LOOK.ring]),
  ...sides("Halssnor",(s,k)=>[neckCord(k),LOOK.ring]),
  ["Sele",harness,LOOK.strap],
  ["Ryggplate",plate,LOOK.metal],
  ["Bakstykke",backBase,LOOK.steel],
  ["Strikk rygg",bungee,LOOK.accent],
  ["Vinge",wing,LOOK.wing],
  ["Inflator",inflator,LOOK.rubber],
  // The DIN screw and O-ring are part of the first stage here.
  ...sides("Førstetrinn",s=>[[stages[s].body,stages[s].din,stages[s].oring],LOOK.stage,D.portsOf(stages[s].ports)]),
  ["Slange lang",long,LOOK.hose],
  ["Andretrinn",D.secondStage(MAIN),LOOK.plastic],
  ["Slange kort",short,LOOK.hose],
  ["Reserve",D.secondStage(BACKUP),LOOK.reserve],
  ["Strikk",necklace,LOOK.accent],
  ...sides("Slange HP",s=>[hoses[s],LOOK.hoseHP]),
  ...sides("Manometer",s=>[gauges[s],LOOK.chrome]),
  ["Slange vinge",toWing,LOOK.hoseWing],
  ["Slange drakt",toSuit,LOOK.hoseSuit]
]);
