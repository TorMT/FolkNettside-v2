// Single cylinder on backplate and wing, mounted: node scripts/dive-models/dykking-enkel.mjs
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,rbox,tube,curve,skin,route,hose,LOOK}=D;
const PI=Math.PI;

const ZC=-.122,TOP=.061;                          // axis of the cylinder, end of its neck
const tanks=[D.tankBody(0,ZC,TOP+.03)];
const valve=D.valve(0,ZC,TOP,1);                  // the wheel on the diver's left
const stage=D.firstStage(valve.face);
const P=stage.ports;

/* cam bands: round the cylinder, through wing and plate */
const R=D.TANK_R+.0028;
function band(y){
  const round=[];
  for(let i=0;i<=22;i++){const a=.62+i/22*(2*PI-1.24);round.push(V(Math.sin(a)*R,y,ZC+Math.cos(a)*R))}
  const front=[-.047,-.052,-.03,0,.03,.052,.047].map((x,i)=>V(x,y,i===0||i===6?-.022:.0022+D.bend(x)));
  return D.webbing([...round,...front],{width:.05,thick:.0042,across:[0,1,0],closed:true,seg:100});
}
const camBuckle=y=>{
  const a=PI+.85,g=D.buckle(.07,.058);
  return at(g,{p:[Math.sin(a)*(R+.006),y,ZC+Math.cos(a)*(R+.006)],r:[0,a,0]});
};
/* single tank adapter with its two bolts through the 11 mm holes */
const adapter=join(
  at(rbox(.064,.32,.006,.0025),{p:[0,(D.HOLES[0]+D.HOLES[1])/2,-.0135]}),
  [-.026,.026].map(x=>at(rbox(.010,.32,.022,.004),{p:[x,(D.HOLES[0]+D.HOLES[1])/2,-.025]})),
  D.HOLES.map(y=>[
    aim(cyl(.0042,.028,{seg:14}),[0,0,1],[0,y,-.004]),
    aim(cyl(.0095,.0018,{seg:20}),[0,0,1],[0,y,.0008]),
    aim(D.hex(.0105,.007),[0,0,1],[0,y,.0052])
  ])
);
/* wing: a horseshoe around the cylinder */
const wing=join(
  D.bladder([[0,.021,.022,.020,-.038],[.085,.002,.040,.028,-.040],[.135,-.07,.040,.030,-.043],[.145,-.20,.045,.034,-.047],
    [.140,-.36,.047,.036,-.048],[.105,-.46,.046,.032,-.045],[0,-.495,.040,.028,-.042],[-.105,-.46,.046,.032,-.045],
    [-.140,-.36,.047,.036,-.048],[-.145,-.20,.045,.034,-.047],[-.135,-.07,.040,.030,-.043],[-.085,.002,.040,.028,-.040]]),
  D.web(.21,.022,-.45),
  // Elbow where the ribbed hose leaves the wing.
  aim(lathe([[0,0],[.024,0],[.022,.014],[.019,.018],[.019,.032],[0,.032]],{seg:24}),[.25,.72,.3],[.070,.006,-.040])
);

/* second stages */
const MAIN=[0,.172,.305],OCTO=[-.035,-.092,.292];
const stages={main:D.secondStage(MAIN),octo:D.secondStage(OCTO)};
const mainIn=D.inletOf(MAIN),octoIn=D.inletOf(OCTO);
const from=(port,out=.035)=>[port.p,port.p.clone().addScaledVector(port.d,out)];
const into=(end,back=.04)=>[end.clone().add(V(-back,0,0)),end];

const main=hose(route([...from(P.LPh1,.03),V(-.115,.10,-.028),V(-.140,.092,.04),V(-.142,.088,.13),V(-.130,.125,.22),...into(mainIn,.045)],{tanks}));
const short=hose(route([...from(P.LPh2,.03),V(-.125,.055,-.085),V(-.215,-.03,-.045),V(-.222,-.11,.05),V(-.212,-.14,.16),
  V(-.165,-.125,.255),...into(octoIn,.04)],{tanks,gap:.012}));
/* inflator on the left chest, the ribbed hose over the left shoulder */
const HEAD=[.118,-.045,.262];
const inflator=D.inflator(HEAD,[-.05,-1,.02]);
const corrugated=D.route([V(.078,.028,-.031),V(.105,.075,-.012),V(.128,.104,.055),V(.134,.103,.14),V(.130,.070,.225),V(.120,.005,.262),V(...HEAD)],{gap:.02,tanks,hold:.04});
const toWing=hose(route([...from(P.LPv1,.028),V(.100,.092,-.018),V(.105,.118,.05),V(.108,.115,.15),V(.108,.075,.245),V(.106,0,.29),
  V(.115,-.08,.29),V(.140,-.140,.283),V(.155,-.145,.268),inflator.barb],{tanks,gap:.006,hold:.03}),.0064);
/* suit valve on the chest and its hose under the left arm */
const VALVE=skin(.035,-.20,1,.012);
const suitEnd=VALVE.clone().add(V(.040,0,.004));
const suit=join(
  at(lathe([[0,-.012],[.036,-.012],[.040,-.006],[.038,.002],[.028,.008],[0,.008]],{seg:32,round:.003}),{p:VALVE.toArray(),r:[PI/2,0,0]}),
  at(lathe([[0,0],[.018,0],[.017,.009],[.012,.011],[0,.0115]],{seg:20}),{p:[VALVE.x,VALVE.y,VALVE.z+.006],r:[PI/2,0,0]}),
  aim(lathe([[0,0],[.0085,0],[.0085,.010],[.011,.012],[.011,.028],[.008,.030],[0,.030]],{seg:16,round:.001}),[1,0,.1],[VALVE.x+.012,VALVE.y,VALVE.z])
);
const toSuit=hose(route([...from(P.LPv2,.028),V(.105,.052,-.092),V(.205,-.035,-.060),V(.230,-.145,.02),V(.224,-.20,.12),
  V(.175,-.205,.235),V(.11,-.20,.262),suitEnd.clone().add(V(.028,0,.004)),suitEnd],{tanks,gap:.009}),.0064);

/* gauge at the left hip */
const G=[.205,-.405,.150];
const clock=D.gauge(G,[.75,.05,.66]);
const hp=hose(route([...from(P.HPv,.03),V(.11,.085,-.075),V(.200,.0,-.070),V(.228,-.12,-.01),V(.222,-.24,.08),V(.208,-.31,.145),
  clock.end.clone().add(V(0,.03,0)),clock.end],{tanks,gap:.009,hold:.03}),.0058);

const rings=D.harnessRings();
const clipGauge=D.snap([G[0]-.006,G[1]+.058,G[2]-.022],[.172,D.BELT_Y-.02,.108]);
const clipShoulder=D.snap(skin(-.108,-.165,1,.022).toArray(),skin(-.108,-.086,1,.016).toArray());
/* rubber loop that holds the octopus on the chest */
const holder=tube([[-.108,-.092,skin(-.108,-.092,1,.008).z],[-.088,-.093,.248],[-.052,-.080,.246],[-.030,-.092,.246],[-.038,-.108,.246],[-.066,-.110,.246],[-.108,-.104,skin(-.108,-.104,1,.008).z]],.0034,{seg:60,side:8});

const cap=D.dustcap([P.HPh.p.x+.01,P.HPh.p.y-.012,P.HPh.p.z],[-.068,.025,-.078]);

await D.write(new URL("../../assets/models/dykking-enkel.glb",import.meta.url).pathname,[
  ["Flaske",D.cylinder(0,ZC,TOP),LOOK.tank],
  ["Kran",valve.body,LOOK.chrome],
  ["Kranratt",valve.wheel,LOOK.wheel],
  ["Bakplate",D.backplate(),LOOK.metal],
  ["Harness",D.harness(),LOOK.strap],
  ...Object.entries(rings).map(([name,g])=>[name,g,LOOK.ring]),
  ["Skrittstropp",D.crotch(),LOOK.strap],
  ["Spenne",D.beltBuckle(),LOOK.metal],
  ["Vinge",wing,LOOK.wing],
  ["Vingeslange",D.ribbed(corrugated),LOOK.rubber],
  ["Inflator",inflator.geometry,LOOK.plastic],
  ["Adapter",adapter,LOOK.steel],
  ["Flaskestropp oppe",band(D.CAM_Y[0]),LOOK.band],
  ["Flaskestropp nede",band(D.CAM_Y[1]),LOOK.band],
  ["Spenne oppe",camBuckle(D.CAM_Y[0]),LOOK.chrome],
  ["Spenne nede",camBuckle(D.CAM_Y[1]),LOOK.chrome],
  ["Førstetrinn",stage.body,LOOK.stage,D.portsOf(P)],
  ["DIN-skrue",stage.din,LOOK.chrome],
  ["O-ring",stage.oring,LOOK.accent],
  ["Støvhette",cap,LOOK.wheel],
  ["Slange lang",main,LOOK.hose],
  ["Andretrinn",stages.main,LOOK.plastic],
  ["Slange kort",short,LOOK.hose],
  ["Reserve",stages.octo,LOOK.reserve],
  ["Strikk",holder,LOOK.accent],
  ["Slange HP",hp,LOOK.hoseHP],
  ["Manometer",clock.geometry,LOOK.chrome],
  ["Slange vinge",toWing,LOOK.hoseWing],
  ["Slange drakt",toSuit,LOOK.hoseSuit],
  ["Draktkobling",suit,LOOK.metal],
  ["Karabin manometer",clipGauge,LOOK.ring],
  ["Karabin lang",clipShoulder,LOOK.ring]
]);
