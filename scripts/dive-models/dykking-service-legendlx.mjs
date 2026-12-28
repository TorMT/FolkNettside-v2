// The Aqualung Legend LX second stage, one node per part, assembled. Own simplified drawing, no marks.
// node scripts/dive-models/dykking-service-legendlx.mjs
import * as D from "./deler.mjs";
import {PI,TAU,turn,oring,thread,bumps,out} from "./service-deler.mjs";
import {look,rod,front,valve,hexNut,hoseEnd,hoseRings,membrane,mouth,exhaustValve,airIn,airShuttle,toolSet} from "./service-andre-apeks.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab}=D;

const caseShell=join(front([[0,-.022],[.022,-.022],[.042,-.013],[.049,.003],[.049,.019],[.0445,.019],[.0445,.006],[.038,-.011],[.020,-.019],[0,-.019]],0,64),
  turn([[.0128,.038],[.0158,.038],[.0158,.045],[.0128,.045],[.0128,.038]],[0,0,0]),turn([[.0108,-.046],[.0152,-.046],[.0152,-.039],[.0108,-.039],[.0108,-.046]]));
/* The front, from the diaphragm and out: thrust washer, threaded retainer, soft purge cover and two rings. */
const washer=front([[.0372,0],[.043,0],[.043,.0007],[.0372,.0007],[.0372,0]],.0184,64);
const retainer=join(front([[.036,0],[.044,0],[.044,.004],[.04,.0045],[.036,.0036],[.036,0]],.0192,64),
  [0,1,2,3].map(i=>{const a=i/4*TAU;return at(rbox(.0062,.0062,.0035,.0012),{p:[Math.cos(a)*.0335,Math.sin(a)*.0335,.0238],r:[0,0,a]})}));
const purgeCover=front([[.0455,0],[.0488,0],[.0488,.0025],[.044,.0045],[.036,.010],[.022,.0155],[0,.0175],[0,.0155],[.021,.0136],[.034,.0085],[.0422,.0032],[.0455,.0022],[.0455,0]],.0222,64);
const mating=front([[.0492,0],[.0525,0],[.0525,.003],[.0492,.003],[.0492,0]],.0218,64);
const lockRing=join(front([[.053,-.004],[.0575,-.004],[.0578,.002],[.0555,.006],[.0495,.0065],[.0495,.004],[.053,.0032],[.053,-.004]],.022,64),
  Array.from({length:24},(_,i)=>{const a=i/24*TAU;return at(rbox(.003,.0045,.007,.001),{p:[Math.cos(a)*.0578,Math.sin(a)*.0578,.022],r:[0,0,a]})}));
/* A wide tee that pushes the bubbles well out to the sides. */
const tee=(()=>{
  const s=new THREE.Shape();
  s.moveTo(-.058,-.050);s.quadraticCurveTo(-.035,-.043,-.017,-.044);s.lineTo(-.0165,-.053);s.lineTo(.0165,-.053);s.lineTo(.017,-.044);s.quadraticCurveTo(.035,-.043,.058,-.050);
  s.quadraticCurveTo(.066,-.063,.054,-.071);s.quadraticCurveTo(0,-.078,-.054,-.071);s.quadraticCurveTo(-.066,-.063,-.058,-.050);
  return slab(s,.028,.0045,{seg:32}).translate(0,0,-.006);
})();
/* The clamp of the mouthpiece is closed with a small cam. */
const clamp=join(torus(.0165,.0016,{seg:48,side:8}).translate(0,0,-.027),at(rbox(.006,.009,.007,.0012),{p:[.0192,0,-.027]}),
  tube([V(.0215,0,-.027),V(.0245,.006,-.027),V(.0225,.011,-.027)],.0018,{seg:16,side:8}),at(ball(.0026,10),{p:[.0222,.0115,-.027]}));
/* Heat exchanger, large end towards the case, and the nut that holds it. */
const exchanger=join(turn([[.0095,-.0535],[.0122,-.0535],[.0135,-.0505],[.0168,-.0495],[.018,-.0445],[.0155,-.0445],[.0145,-.0465],[.0108,-.0465],[.0108,-.042],[.0095,-.042],[.0095,-.0535]],[0,0,0],56,.0003),
  Array.from({length:14},(_,i)=>{const a=i/14*TAU;return at(rbox(.0055,.0022,.0022,.0006),{p:[-.0475,Math.cos(a)*.0172,Math.sin(a)*.0172],r:[a,0,0]})}));
const nut=hexNut(-.057,.0142,.0095,.0075);
const venturi=join(turn([[.0104,.0335],[.0122,.0335],[.0122,.0465],[.0104,.0465],[.0104,.0335]],[0,0,0],48,.0003),
  at(rbox(.002,.021,.0075,.0009),{p:[.0456,.02,.003],r:[-.3,0,0]}),at(ball(.0046,14),{p:[.0456,.0305,.0063]}));
/* The knob: a core with a bore for the pin and the screw, a soft grip round it and a plug in its end. */
const knobCore=join(turn([[.0036,.031],[.0075,.031],[.0075,.0352],[.0063,.0354],[.0063,.0376],[.0075,.0378],[.0075,.045],[.0105,.046],[.012,.048],[.012,.069],[.0068,.069],[.0068,.0515],[.0036,.051],[.0036,.031]],[0,0,0],48,.0003),
  thread(.0385,.0445,.0075,.0012,.00045));
const grip=join(turn([[.0121,.0485],[.0165,.0485],[.0178,.052],[.0178,.064],[.0165,.067],[.0121,.067],[.0121,.0485]],[0,0,0],56,.0004),bumps(.058,.0177,12,.0135,.003,.0045));
const adjustPin=join(rod(.029,.0505,.0022),rod(.0505,.0525,.0034));
const screw=join(turn([[0,.0525],[.0055,.0525],[.0055,.0575],[.0042,.0578],[.0042,.0592],[.0055,.0595],[.0055,.0625],[.0024,.0625],[.0024,.058],[0,.058]],[0,0,0],40,.0002),thread(.053,.057,.0055,.0009,.0003));
const plug=join(turn([[0,.0645],[.0065,.0645],[.0065,.069],[.009,.0692],[.009,.0712],[0,.0718]],[0,0,0],40,.0004),at(rbox(.0012,.0014,.012,.0004),{p:[.0719,0,0]}));

await D.write(out("legendlx"),[
  ["Hus",caseShell,look.black],["Membran",membrane,look.rubber],["Trykkskive",washer,look.white],["Membranring",retainer,look.plastic],["Dusjdeksel",purgeCover,look.rubber],["Mellomring",mating,look.steel],["Låsering",lockRing,look.black],
  ["Eksosventil",exhaustValve,look.rubber],["Eksosdeksel",tee,look.black],["Munnstykke",mouth,look.black],["Klemme",clamp,look.steel],
  ["Ventilrør",valve.spindle,look.chrome],["Krone",valve.crown,look.brass],["Sete",valve.softSeat,look.seat],["Ventil",valve.shuttle,look.shuttle],["Fjær",valve.valveSpring,look.steel],
  ["Motvektssylinder",valve.chamber,look.brass],["Arm",valve.lever,look.lever],["Fjærpinne",valve.pin,look.chrome],
  ["Justerpinne",adjustPin,look.chrome],["Justerratt",knobCore,look.knob],["Ratthylse",grip,look.plastic],["Justerskrue",screw,look.brass],["Plugg",plug,look.black],["Venturispak",venturi,look.plastic],
  ["Varmeveksler",exchanger,look.chrome],["Låsemutter",nut,look.brass],["Slange",hoseEnd,look.hose],
  ["O-ring slange",hoseRings,look.black],["O-ring rør ratt",oring(.0325,.0111,.001),look.black],["O-ring rør slange",oring(-.043,.0108,.001),look.black],
  ["O-ring venturi",oring(.0368,.0125,.0009),look.black],["O-ring ratt",oring(.0405,.0077,.0009),look.black],["O-ring skrue",oring(.0585,.0048,.0009),look.black],
  ["O-ring ventil",oring(.0197,.0036,.0009),look.black],["O-ring krone",oring(-.0183,.0071,.0009),look.black],
  ["Trykkluft",airIn,look.air],["Trykkluft ventil",airShuttle,look.air]
]);
await toolSet();
