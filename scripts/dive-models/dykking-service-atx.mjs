// The Apeks ATX200 / ATX50 second stage, one node per part, assembled. Own simplified drawing, no marks.
// node scripts/dive-models/dykking-service-atx.mjs
import * as D from "./deler.mjs";
import {PI,TAU,turn,oring,thread,out} from "./service-deler.mjs";
import {look,rod,front,valve,knobBody,exchanger,hoseEnd,hoseRings,membrane,mouth,tie,exhaustValve,airIn,airShuttle,toolSet} from "./service-andre-apeks.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab}=D;

/* A round case with a collar for the valve body on each side. */
const caseShell=join(front([[0,-.021],[.020,-.021],[.040,-.012],[.046,.004],[.046,.016],[.043,.016],[.043,.005],[.037,-.010],[.019,-.018],[0,-.018]],0,64),
  turn([[.0128,.0385],[.0152,.0385],[.0152,.044],[.0128,.044],[.0128,.0385]],[0,0,0]),turn([[.0108,-.0445],[.0148,-.0445],[.0148,-.0385],[.0108,-.0385],[.0108,-.0445]]));
/* The case cover: two rings joined by bars, the gaps between them are the slots. */
const caseCover=join(front([[.0255,0],[.0295,0],[.0295,.011],[.0275,.0135],[.0255,.012],[.0255,0]],.0205,64),front([[.0405,0],[.0475,0],[.048,.005],[.045,.0105],[.0405,.011],[.0405,0]],.019,64),
  Array.from({length:10},(_,i)=>{const a=i/10*TAU+PI/10;return at(rbox(.014,.0075,.004,.0016),{p:[Math.cos(a)*.035,Math.sin(a)*.035,.0295],r:[0,0,a]})}));
const purge=join(front([[0,0],[.0225,0],[.0245,.004],[.019,.0095],[0,.0115]],.0285),
  [-1,1].map(k=>join(at(rbox(.004,.006,.012,.001),{p:[k*.0215,0,.0235]}),at(ball(.0026,10),{p:[k*.0232,0,.0185]}))));
const purgeSpring=(()=>{const pts=[];for(let i=0;i<=110;i++){const k=i/110,a=k*3.6*TAU,r=.0075+k*.006;pts.push(V(Math.cos(a)*r,Math.sin(a)*r,.0238+k*.0058))}return tube(pts,.0008,{seg:90,side:7})})();
/* The diaphragm cover: a metal ring with three spokes and a seat for the spring. */
const plate=join(front([[.031,0],[.0435,0],[.0435,.0022],[.031,.0022],[.031,0]],.0188,64),front([[0,0],[.009,0],[.009,.0018],[0,.0018]],.0218),
  [0,1,2].map(i=>{const a=i/3*TAU+PI/2;return at(rbox(.025,.005,.0016,.0007),{p:[Math.cos(a)*.020,Math.sin(a)*.020,.0222],r:[0,0,a]})}));
/* The deflector: a curved vane over the opening to the mouthpiece. */
const deflector=(()=>{
  const s=new THREE.Shape();s.absarc(0,0,.0185,PI*.08,PI*.92,false);s.absarc(0,0,.0155,PI*.92,PI*.08,true);s.closePath();
  return join(slab(s,.009,.0005,{seg:24}).translate(0,-.001,-.0125),[-1,1].map(k=>at(rbox(.005,.0025,.004,.0008),{p:[k*.018,.004,-.016]})));
})();
/* One piece that snaps on under the case and leads the bubbles to both sides. */
const exhaustCover=(()=>{
  const s=new THREE.Shape();
  s.moveTo(-.046,-.052);s.quadraticCurveTo(-.03,-.044,-.017,-.043);s.lineTo(-.0165,-.052);s.lineTo(.0165,-.052);s.lineTo(.017,-.043);s.quadraticCurveTo(.03,-.044,.046,-.052);
  s.quadraticCurveTo(.051,-.062,.04,-.068);s.quadraticCurveTo(0,-.073,-.04,-.068);s.quadraticCurveTo(-.051,-.062,-.046,-.052);
  return slab(s,.027,.004,{seg:32}).translate(0,0,-.006);
})();
/* The venturi lever: a sleeve on the valve body with a tab outside the case. */
const venturi=join(turn([[.0104,.0335],[.0122,.0335],[.0122,.046],[.0104,.046],[.0104,.0335]],[0,0,0],48,.0003),
  at(rbox(.0018,.019,.008,.0008),{p:[.0451,.019,.004],r:[-.35,0,0]}),at(rbox(.003,.005,.011,.0012),{p:[.0453,.028,.0073],r:[-.35,0,0]}));
/* The spring adjuster: a long thin pin with a slotted head, in from the knob end. */
const adjuster=join(rod(.029,.049,.0022),rod(.049,.057,.0034),thread(.0495,.0565,.0034,.001,.0003),[-1,1].map(k=>at(rbox(.0052,.0029,.0072,.0007),{p:[.0595,k*.0022,0]})));

await D.write(out("atx"),[
  ["Hus",caseShell,look.black],["Membran",membrane,look.rubber],["Membrandeksel",plate,look.chrome],["Frontdeksel",caseCover,look.black],["Dusjfjær",purgeSpring,look.steel],["Dusjknapp",purge,look.plastic],
  ["Deflektor",deflector,look.plastic],["Eksosventil",exhaustValve,look.rubber],["Eksosdeksel",exhaustCover,look.black],["Munnstykke",mouth,look.black],["Strips",tie,look.plastic],
  ["Ventilrør",valve.spindle,look.chrome],["Krone",valve.crown,look.brass],["Sete",valve.softSeat,look.seat],["Ventil",valve.shuttle,look.shuttle],["Fjær",valve.valveSpring,look.steel],
  ["Motvektssylinder",valve.chamber,look.brass],["Arm",valve.lever,look.lever],["Fjærpinne",valve.pin,look.chrome],
  ["Justerratt",knobBody(),look.knob],["Fjærjustering",adjuster,look.brass],["Venturispak",venturi,look.orange],
  ["Varmeveksler",exchanger,look.chrome],["Slange",hoseEnd,look.hose],
  ["O-ring slange",hoseRings,look.black],["O-ring rør ratt",oring(.0325,.0111,.001),look.black],["O-ring rør slange",oring(-.043,.0108,.001),look.black],
  ["O-ring venturi",oring(.0368,.0125,.0009),look.black],["O-ring justering",join(oring(.0405,.0031,.0009),oring(.046,.0031,.0009)),look.black],
  ["O-ring ratt",oring(.0405,.0077,.0009),look.black],["O-ring ventil",oring(.0197,.0036,.0009),look.black],["O-ring krone",oring(-.0183,.0071,.0009),look.black],
  ["Trykkluft",airIn,look.air],["Trykkluft ventil",airShuttle,look.air]
]);
await toolSet();
