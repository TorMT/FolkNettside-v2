// Twinset on backplate and wing, mounted: node scripts/dive-models/dykking-dobbel.mjs
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,rbox,tube,skin,route,hose,LOOK}=D;
const PI=Math.PI;

const R=D.TANK_R,X=.1075,ZC=-.022-R,TOP=.061,VY=TOP+.034;
const SIDE={H:-1,V:1};                              // the diver's right is -X
const tanks=Object.values(SIDE).map(k=>D.tankBody(k*X,ZC,TOP+.03));

const valves={},stages={};
for(const [s,k] of Object.entries(SIDE)){
  valves[s]=D.valve(k*X,ZC,TOP,k);
  stages[s]=D.firstStage(valves[s].face);
}
const PH=stages.H.ports,PV=stages.V.ports;

/* manifold between the valves, isolator in the middle */
const manifold=join(
  aim(cyl(.0145,2*X-.040,{seg:24}),[1,0,0],[0,VY,ZC]),
  [-1,1].map(k=>[
    // Thread that shows on each side, and the nut against the valve.
    [0,1,2].map(i=>at(torus(.0148,.0009,{seg:24}),{p:[k*(X-.026-i*.0026),VY,ZC],r:[0,PI/2,0]})),
    aim(D.hex(.020,.015),[1,0,0],[k*(X-.042),VY,ZC])
  ]),
  aim(cyl(.020,.044,{seg:28,round:.003}),[1,0,0],[0,VY,ZC]),
  at(cyl(.012,.026,{seg:20}),{p:[0,VY+.025,ZC]}),
  at(D.hex(.0155,.010),{p:[0,VY+.022,ZC]})
);
const isolator=join(
  at(D.knurled(.030,.026,20,.0034),{p:[0,VY+.050,ZC]}),
  at(torus(.024,.0018,{seg:36}),{p:[0,VY+.064,ZC],r:[PI/2,0,0]}),
  at(lathe([[0,0],[.015,0],[.012,.006],[0,.007]],{seg:24}),{p:[0,VY+.062,ZC]})
);

/* steel bands round both cylinders, with the bolts that carry wing and plate */
const RB=R+.0017,FRONT=ZC+RB,BACK=ZC-RB;
function band(y){
  const loop=[];
  for(const k of [1,-1])for(let i=0;i<=14;i++){
    const a=(k>0?0:PI)+i/14*PI;                       // half circle round the outside
    loop.push(V(k*X+Math.sin(a)*RB,y,ZC+Math.cos(a)*RB));
  }
  const path=new THREE.CurvePath();
  loop.forEach((p,i)=>path.add(new THREE.LineCurve3(p,loop[(i+1)%loop.length])));
  return join(D.webbing(path,{width:.05,thick:.0034,across:[0,1,0],closed:true,seg:100}),
    [FRONT,BACK].map(z=>at(rbox(.040,.050,.0046,.002),{p:[0,y,z]})),
    // Block between the cylinders that the bolt is fixed in.
    at(rbox(.020,.034,.040,.004),{p:[0,y,FRONT-.020]}),
    // Clamping screw on the outside of each cylinder.
    [-1,1].map(k=>[
      [-1,1].map(j=>at(rbox(.016,.044,.006,.0025),{p:[k*(X+RB+.008),y,ZC+j*.008]})),
      aim(cyl(.004,.036,{seg:12}),[0,0,1],[k*(X+RB+.010),y,ZC]),
      [-1,1].map(j=>aim(D.hex(.0082,.0072),[0,0,1],[k*(X+RB+.010),y,ZC+j*.016]))
    ]));
}
const bolt=y=>join(
  aim(cyl(.004,.058,{seg:14}),[0,0,1],[0,y,-.017]),
  [0,2,4].map(i=>at(torus(.004,.0007,{seg:12}),{p:[0,y,.0022+i*.0022]})),
  aim(D.hex(.0105,.008),[0,0,1],[0,y,FRONT-.044])
);
const wingNut=y=>join(
  aim(cyl(.011,.0018,{seg:24}),[0,0,1],[0,y,.0008]),
  aim(lathe([[.0042,0],[.0085,0],[.0075,.0085],[.0042,.0085],[.0042,0]],{seg:20}),[0,0,1],[0,y,.0015]),
  [-1,1].map(k=>at(rbox(.018,.010,.0045,.0022),{p:[k*.0145,y+k*.003,.0062],r:[0,0,k*.35]}))
);

/* wing: a ring whose bladder sits outside the cylinders */
const sheet=x=>{const a=Math.abs(x);return a<=.105?D.bend(x):D.bend(.105)-(a-.105)*.6};
const half=[[.075,.024,.018,.012,-.018],[.130,.012,.022,.015,-.022],[.200,-.055,.034,.024,-.035],[.218,-.19,.038,.028,-.037],
  [.214,-.34,.038,.028,-.037],[.165,-.455,.040,.028,-.035],[.080,-.495,.038,.024,-.030]];
const wing=join(
  D.bladder([[0,.022,.018,.012,-.018],...half,[0,-.50,.036,.022,-.028],...half.map(q=>[-q[0],...q.slice(1)]).reverse()],{seg:60}),
  D.web(.37,.022,-.45,-.0075,sheet),
  aim(lathe([[0,0],[.022,0],[.021,.010],[.019,.013],[.019,.024],[0,.024]],{seg:24}),[.1,.8,.5],[.055,.014,-.022])
);
const HEAD=[.118,-.045,.262];
const inflator=D.inflator(HEAD,[-.05,-1,.02]);
const corrugated=route([V(.058,.035,-.010),V(.066,.070,.018),V(.072,.105,.050),V(.118,.112,.085),V(.134,.103,.14),V(.130,.070,.225),V(.120,.005,.262),V(...HEAD)],{gap:.02,tanks,hold:.04});

/* second stages: the long hose in the mouth, the backup under the chin */
const MAIN=[0,.172,.305],BACKUP=[0,.072,.300];
const mainIn=D.inletOf(MAIN),backupIn=D.inletOf(BACKUP);
const from=(port,out=.03)=>[port.p,port.p.clone().addScaledVector(port.d,out)];
const into=(end,back=.045)=>[end.clone().add(V(-back,0,0)),end];

// Down behind the wing on the right, under the arm, across the chest, round the neck.
const long=hose(route([...from(PH.LPh1),V(-.195,.040,-.075),V(-.232,-.05,-.090),V(-.235,-.20,-.090),V(-.245,-.31,-.082),
  V(-.268,-.372,-.035),V(-.235,-.385,.060),V(-.180,-.375,.150),V(-.120,-.335,.238),V(-.045,-.225,.262),V(.040,-.120,.265),
  V(.115,-.020,.252),V(.142,.055,.205),V(.125,.090,.120),V(.072,.092,.042),V(0,.094,.034),V(-.070,.096,.046),V(-.112,.110,.115),
  V(-.128,.145,.205),...into(mainIn,.05)],{tanks}));
// From the left post behind the neck and over the right shoulder.
const short=hose(route([...from(PV.LPv1),V(.150,.085,.020),V(.095,.128,.008),V(0,.132,.012),V(-.085,.130,.028),
  V(-.142,.108,.095),V(-.145,.088,.195),...into(backupIn,.05)],{tanks,hold:.025}));
const toWing=hose(route([...from(PH.LPh2,.022),V(-.178,.110,-.070),V(-.095,.160,-.045),V(.040,.166,-.012),V(.095,.150,.040),
  V(.112,.130,.095),V(.112,.108,.155),V(.108,.075,.245),V(.106,0,.29),V(.115,-.08,.29),V(.140,-.140,.283),V(.155,-.145,.268),inflator.barb],
  {tanks,gap:.006,hold:.025}),.0064);
const suit=D.suitValve();
const toSuit=hose(route([...from(PV.LPv2,.022),V(.195,.045,-.090),V(.232,-.06,-.092),V(.255,-.145,-.078),V(.270,-.180,-.020),
  V(.240,-.200,.085),V(.180,-.205,.230),V(.11,-.20,.262),suit.end.clone().add(V(.028,0,.004)),suit.end],{tanks,gap:.009}),.0064);
const G=[.205,-.405,.150];
const clock=D.gauge(G,[.75,.05,.66]);
const hp=hose(route([...from(PV.HPv,.035),V(.215,.035,-.075),V(.238,-.08,-.095),V(.248,-.21,-.090),V(.272,-.265,-.035),
  V(.248,-.29,.050),V(.215,-.32,.140),clock.end.clone().add(V(0,.03,0)),clock.end],{tanks,gap:.009,hold:.03}),.0058);

/* backup on a bungee round the neck */
const loop=[[0,.074,.246],[.040,.084,.228],[.072,.103,.165],[.070,.112,.092],[0,.116,.050],[-.070,.112,.092],[-.072,.103,.165],[-.040,.084,.228]];
const necklace=tube(loop.map(p=>V(...p)),.0036,{seg:80,side:8,closed:true});

const rings=D.harnessRings();
const clipGauge=D.snap([G[0]-.006,G[1]+.058,G[2]-.022],[.172,D.BELT_Y-.02,.108]);
const clipLong=D.snap(skin(-.108,-.165,1,.022).toArray(),skin(-.108,-.086,1,.016).toArray());

const sides=(name,make)=>Object.keys(SIDE).map(s=>[`${name} ${s}`,...make(s)]);
await D.write(new URL("../../assets/models/dykking-dobbel.glb",import.meta.url).pathname,[
  ...sides("Flaske",s=>[D.cylinder(SIDE[s]*X,ZC,TOP),LOOK.tank]),
  ["Bånd oppe",band(D.HOLES[0]),LOOK.steel],
  ["Bånd nede",band(D.HOLES[1]),LOOK.steel],
  ["Bolt oppe",bolt(D.HOLES[0]),LOOK.chrome],
  ["Bolt nede",bolt(D.HOLES[1]),LOOK.chrome],
  ["Vingemutter oppe",wingNut(D.HOLES[0]),LOOK.ring],
  ["Vingemutter nede",wingNut(D.HOLES[1]),LOOK.ring],
  ["Manifold",manifold,LOOK.chrome],
  ...sides("Kran",s=>[[valves[s].body,valves[s].wheel],LOOK.chrome]),
  ["Isolasjonskran",isolator,LOOK.wheel],
  ["Bakplate",D.backplate(),LOOK.metal],
  ["Harness",D.harness(),LOOK.strap],
  ...Object.entries(rings).map(([name,g])=>[name,g,LOOK.ring]),
  ["Skrittstropp",D.crotch(),LOOK.strap],
  ["Spenne",D.beltBuckle(),LOOK.metal],
  ["Vinge",wing,LOOK.wing],
  ["Vingeslange",D.ribbed(corrugated),LOOK.rubber],
  ["Inflator",inflator.geometry,LOOK.plastic],
  ...sides("Førstetrinn",s=>[stages[s].body,LOOK.stage,D.portsOf(stages[s].ports)]),
  ...sides("DIN-skrue",s=>[stages[s].din,LOOK.chrome]),
  ...sides("O-ring",s=>[stages[s].oring,LOOK.accent]),
  ["Slange lang",long,LOOK.hose],
  ["Andretrinn",D.secondStage(MAIN),LOOK.plastic],
  ["Slange kort",short,LOOK.hose],
  ["Reserve",D.secondStage(BACKUP),LOOK.reserve],
  ["Strikk",necklace,LOOK.accent],
  ["Slange HP",hp,LOOK.hoseHP],
  ["Manometer",clock.geometry,LOOK.chrome],
  ["Slange vinge",toWing,LOOK.hoseWing],
  ["Slange drakt",toSuit,LOOK.hoseSuit],
  ["Draktkobling",suit.geometry,LOOK.metal],
  ["Karabin manometer",clipGauge,LOOK.ring],
  ["Karabin lang",clipLong,LOOK.ring]
]);
