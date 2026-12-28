// The Poseidon Jetstream second stage: a neck along x with the mouthpiece on its -Z side and the switch on
// its +Z side, bent up into a round diaphragm chamber with a ribbed cover at the +X end. Inside lies the
// servo valve: the valve insert with its rubber sleeve, the long thin valve tube and the needle under the
// diaphragm. One node per part, assembled. Own simplified drawing, no marks.
// node scripts/dive-models/dykking-service-jetstream.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,spring,thread,bumps,out} from "./service-deler.mjs";
import {tool,orange,dark,air,low,plastic,shell,holeTube,plate,clip,xx,driver,pick,grip,column} from "./service-andre-deler.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab,warp}=D;
const along=(profile,seg=48,round=.0004)=>turn(profile,[0,0,0],seg,round);
const rod_=(x0,x1,r)=>along([[0,x0],[r,x0],[r,x1],[0,x1]],24,.0002);
/* The valve and the neck lie 4 mm under the middle of the model. */
const AXIS=-.004,low_=g=>at(g,{p:[0,AXIS,0]});
/* The chamber leans 14 degrees: it is built upright round x=.032 and tipped about the point on the neck's axis. */
const LEAN=14*PI/180,PX=.032;
const tip=g=>{const c=D.clean(g);c.translate(-PX,-AXIS,0).rotateZ(-LEAN).translate(PX,AXIS,0);return c};
/** Turned about the upright axis of the chamber: [radius, height]. */
const up=(profile,seg=72,round=.0004)=>tip(at(lathe(profile,{seg,round}),{p:[PX,0,0]}));

/* ---------- the case ---------- */
const neck=low_(join(holeTube(-.040,.002,.0160,.0129,[{a:-PI/2,x:-.018,w:.019,h:.019},{a:PI*.695,x:-.006,w:.0052,h:.0052}],{nx:56,na:72}),
  along([[.0160,-.040],[.0172,-.040],[.0172,-.0370],[.0160,-.0370],[.0160,-.040]],64,.0003)));
const wall=tip(holeTube(-.026,.012,.0352,.0336,[{a:0,x:-.0126,w:.027,h:.030}],{nx:30,na:96}).rotateZ(PI/2).translate(PX,0,0));
const caseShell=join(neck,wall,up([[0,-.028],[.031,-.028],[.0352,-.0258],[.0336,-.0252],[0,-.0252]]),
  up([[.0336,.0102],[.0372,.0102],[.0372,.012],[.0336,.012],[.0336,.0102]],96,.0002),
  low_(aim(lathe([[.0098,.0154],[.0118,.0154],[.0118,.030],[.0098,.030],[.0098,.0154]],{seg:40,round:.0004}),[0,0,-1],[-.018,0,0])));

/* ---------- diaphragm, cover and button ---------- */
const membrane=join(up([[0,.0122],[.012,.0122],[.022,.0124],[.0265,.0112],[.031,.0124],[.0345,.0122],[.0345,.0135],[.031,.0138],[.0265,.0126],[.022,.0138],[0,.0136]],80,.0002),
  tip(plate(0,.0014,.0115,0,{more:[(()=>{const h=new THREE.Path();h.absarc(0,.0062,.0022,0,TAU,true);return h})()]}).rotateZ(PI/2).translate(PX,.0108,0)));
const coverBody=join(up([[.0318,.0136],[.0358,.0136],[.0362,.0165],[.0345,.0195],[.030,.0215],[.027,.0205],[.030,.019],[.0318,.0168],[.0318,.0136]]),
  tip(plate(0,.0018,.029,.0042,{ring:.0185,count:6,size:.0050,turn:PI/6}).rotateZ(PI/2).translate(PX,.0196,0)),
  // ribs
  Array.from({length:12},(_,i)=>{const a=i/12*TAU+PI/12;return tip(at(rbox(.009,.0014,.0022,.0006),{p:[PX+Math.cos(a)*.0272,.0219,Math.sin(a)*.0272],r:[0,-a,0]}))}));
const SCREWS=[0,1,2,3].map(i=>{const a=i/4*TAU+PI/4;return [PX+Math.cos(a)*.031,Math.sin(a)*.031]});
const screws=join(SCREWS.map(([x,z])=>tip(join(at(lathe([[0,.0206],[.0031,.0206],[.0031,.0222],[.0024,.0232],[0,.0234]],{seg:20,round:.0003}),{p:[x,0,z]}),
  at(lathe([[0,.010],[.0013,.010],[.0013,.0206],[0,.0206]],{seg:12,round:.0001}),{p:[x,0,z]}),at(rbox(.0046,.0009,.0009,.0002),{p:[x,.0235,z]})))));
const button=join(tip(at(rbox(.062,.0042,.019,.002),{p:[PX,.0300,0]})),[-1,1].map(s=>tip(at(rbox(.0042,.0085,.019,.0018),{p:[PX+s*.030,.0265,0]}))),
  up([[0,.0138],[.0032,.0138],[.0032,.028],[0,.028]],24,.0004));
const buttonSpring=tip(tube(Array.from({length:61},(_,i)=>{const k=i/60,a=k*4*TAU;return V(PX+Math.cos(a)*.0052,.0222+k*.0062,Math.sin(a)*.0052)}),.0006,{seg:80,side:7}));

/* ---------- mouthpiece and switch ---------- */
const lips=(()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0165,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0125,.0072,0,TAU,true);s.holes.push(h);return slab(s,.003,.001,{seg:28})})();
const mouth=low_(join(aim(lathe([[.0119,.0228],[.0140,.0228],[.0136,.0410],[.0119,.0410],[.0119,.0228]],{seg:40,round:.0004}),[0,0,-1],[-.018,0,0]),
  warp(at(lips,{p:[-.018,0,-.042]}),p=>{p.z+=(p.x+.018)**2*6}),[-1,1].map(s=>at(rbox(.008,.0036,.012,.0016),{p:[-.018+s*.0165,0,-.048]}))));
const strap=low_(join(torus(.0142,.0011,{seg:48,side:8}).translate(-.018,0,-.0262),at(rbox(.005,.0038,.0042,.001),{p:[-.0038,0,-.0262]})));
// The switch: a knob outside the neck on a shaft; inside, a washer and the cam that reaches in under the diaphragm.
const SX=-.006,SY=.005;
const zTurn=(profile,seg=32)=>aim(lathe(profile,{seg,round:.0003}),[0,0,1],[SX,SY,0]);
const knob=join(zTurn([[0,.0062],[.0022,.0062],[.0022,.0150],[.0056,.0150],[.0056,.0192],[.0044,.0208],[0,.021]]),at(rbox(.014,.0042,.0036,.0015),{p:[SX-.0062,SY,.0188]}));
const washer=zTurn([[.0023,.0094],[.0044,.0094],[.0044,.0102],[.0023,.0102],[.0023,.0094]]);
const knobRing=torus(.0026,.0007,{seg:32,side:8}).translate(SX,SY,.0125);
const cam=(()=>{const s=new THREE.Shape();s.moveTo(SX,SY-.0032);s.quadraticCurveTo(SX+.010,SY-.001,.0122,.0098);s.quadraticCurveTo(.0136,.0128,.0106,.0126);s.quadraticCurveTo(SX+.006,SY+.005,SX,SY+.0032);s.absarc(SX,SY,.0032,PI/2,PI*1.5,false);
  return slab(s,.0024,.0005,{seg:20}).translate(0,0,.0078)})();

/* ---------- the low pressure valve ---------- */
const housing=low_(join(
  along([[.0050,-.056],[.0100,-.056],[.0100,-.046],[.0152,-.0452],[.0160,-.0404],[.0124,-.0400],[.0124,-.0385],[.0114,-.0382],[.0114,-.0358],[.0124,-.0355],[.0092,-.0350],[.0092,-.052],[.0050,-.053],[.0050,-.056]],56,.0002),
  holeTube(-.0352,-.028,.0124,.0092,Array.from({length:8},(_,i)=>({a:i/8*TAU,x:-.0318,w:.0042,h:.0050})),{nx:24,na:80}),
  thread(-.055,-.047,.0099,.0012,.0004)));
const bigRing=low_(oring(-.0370,.0122,.0011));
const filter=low_(along([[.0040,-.0505],[.0088,-.0505],[.0088,-.0456],[.0040,-.0456],[.0040,-.0505]],40,.0006));
const insert=low_(join(
  along([[.0016,-.0456],[.0090,-.0456],[.0090,-.0436],[.0016,-.0436],[.0016,-.0456]],40,.0002),
  along([[.0062,-.0382],[.0091,-.0382],[.0091,-.0362],[.0062,-.0362],[.0062,-.0382]],48,.0002),
  [0,1,2,3].map(i=>{const a=i/4*TAU+PI/4;return rod_(-.044,-.030,.0009).translate(0,Math.cos(a)*.0080,Math.sin(a)*.0080)}),
  along([[.0021,-.0312],[.0090,-.0312],[.0090,-.0302],[.0082,-.0300],[.0082,-.0292],[.0090,-.0290],[.0090,-.028],[.0021,-.028],[.0021,-.0312]],48,.0002)));
/* The rubber sleeve, resting against the seat lip, and drawn in when the pressure inside is gone. */
const sleeve=waist=>low_(along([[.0016,-.0436],[.0062,-.0436],[.0062,-.0412],[waist,-.0374],[.0062,-.0336],[.0062,-.0312],[.0052,-.0312],[.0052,-.0340],[waist-.001,-.0374],[.0052,-.0408],[.0050,-.0426],[.0016,-.0426],[.0016,-.0436]],48,.0003));
const insertRing=low_(oring(-.0296,.0088,.0007));
const faceRing=low_(oring(-.0563,.0072,.0009));
const nut=low_(join(along([[.0021,-.028],[.0108,-.028],[.0108,-.0188],[.0096,-.018],[.0021,-.018],[.0021,-.028]],48,.0003),
  bumps(-.0215,.0106,6,.004,.0016,.005),thread(-.0278,-.0252,.0094,.001,.0003)));
const stopScrew=join(aim(lathe([[0,.0030],[.0018,.0030],[.0018,.0072],[0,.0072]],{seg:16,round:.0002}),[0,1,0],[-.0222,AXIS,0]),at(rbox(.0032,.0008,.0007,.0002),{p:[-.0222,AXIS+.0074,0]}));
const stopPad=aim(lathe([[0,.0019],[.0017,.0019],[.0017,.0030],[0,.0030]],{seg:16,round:.0002}),[0,1,0],[-.0222,AXIS,0]);
const valveTube=low_(join(along([[.0011,-.028],[.0019,-.028],[.0019,.030],[.0011,.030],[.0011,-.028]],24,.0001),
  along([[.0019,-.0164],[.0036,-.0164],[.0036,-.0120],[.0019,-.0120],[.0019,-.0164]],32,.0003),
  Array.from({length:14},(_,i)=>{const a=i/14*TAU;return rod_(-.0162,-.0122,.00045).translate(0,Math.cos(a)*.0036,Math.sin(a)*.0036)}),
  thread(-.026,-.017,.0018,.0008,.00025)));
const tubeRing1=low_(oring(-.0194,.0024,.0007)),tubeRing2=low_(oring(.0292,.0024,.0007));
const servo=join(low_(along([[.0019,.030],[.0034,.030],[.0036,.0316],[.0036,.0380],[.0026,.0392],[0,.0392],[0,.0312],[.0019,.0312],[.0019,.030]],32,.0003)),
  at(lathe([[0,-.0032],[.0029,-.0032],[.0029,.0012],[.0016,.0018],[0,.0018]],{seg:20,round:.0003}),{p:[.0345,0,0]}));
const needle=join(tube([V(.0345,.0012,0),V(.0356,.0100,0)],.00065,{seg:6,side:8}),at(ball(.0011,10),{p:[.0356,.0100,0]}));

/* ---------- hose ---------- */
const hosePath=[V(-.066,AXIS,0),V(-.084,AXIS,0),V(-.108,AXIS-.008,0),V(-.126,AXIS-.030,0),V(-.134,AXIS-.060,0)];
const hoseNut=low_(join(along([[.0048,-.0655],[.0100,-.0655],[.0110,-.0605],[.0136,-.0600],[.0140,-.0470],[.0109,-.0465],[.0109,-.0567],[.0048,-.0570],[.0048,-.0655]],48,.0004),
  bumps(-.0535,.0137,18,.010,.0015,.0032)));
const hose=join(low_(rod_(-.066,-.050,.0046)),tube(hosePath,.0064,{seg:44,side:12}),
  // the fitting for the first stage, hanging at the far end
  aim(lathe([[0,0],[.0082,0],[.0082,.008],[.0100,.009],[.0100,.017],[.0062,.018],[.0062,.024],[.0050,.0245],[.0050,.028],[0,.028]],{seg:24,round:.0005}),[-.12,-.99,0],[-.1335,AXIS-.056,0]));
const hoseRing1=aim(torus(.0056,.0009,{seg:32,side:8}).rotateX(PI/2),[-.12,-.99,0],[-.1364,AXIS-.080,0]);
/* Where the maker's safety valve sits in the hose is not given: drawn as a collar with holes. */
const safety=join(aim(lathe([[.0062,-.008],[.0090,-.007],[.0098,-.003],[.0098,.004],[.0090,.008],[.0062,.009]],{seg:32,round:.0006}),[-.62,-.78,0],[-.1185,AXIS-.0195,0]),
  [0,1,2,3,4,5].map(i=>{const a=i/6*TAU;return aim(torus(.0016,.0006,{seg:16,side:6}).rotateX(PI/2),[.78*Math.cos(a),-.62*Math.cos(a),Math.sin(a)],[-.1185+.78*Math.cos(a)*.0099,AXIS-.0195-.62*Math.cos(a)*.0099,Math.sin(a)*.0099])}));

/* ---------- the air, drawn to show how the valve works ---------- */
const supply=low_(join(rod_(-.0655,-.050,.0030),along([[.0064,-.0455],[.0088,-.0455],[.0088,-.0385],[.0064,-.0385],[.0064,-.0455]],40,.0004),rod_(-.0505,-.0455,.0036)));
const control=join(low_(join(rod_(-.0424,-.0314,.0026),rod_(-.0314,.030,.00095))),rod_(.030,.0344,.001).translate(0,AXIS,0));

await D.write(out("jetstream"),[
  ["Hus",caseShell,shell],["Membran",membrane,rubber],["Ribbedeksel",coverBody,black],["Skruer",screws,chrome],["Dusjfjær",buttonSpring,steel],["Dusjknapp",button,plastic],
  ["Munnstykke",mouth,black],["Strips",strap,plastic],["Bryter",knob,{color:"#8b969d",roughness:.55}],["Låseskive",washer,chrome],["O-ring bryter",knobRing,black],["Kam",cam,{color:"#d5dde2",metalness:.6,roughness:.35}],
  ["Ventilhus",housing,{color:"#9aa9b3",metalness:.75,roughness:.34}],["O-ring stor",bigRing,black],["O-ring slangeende",faceRing,black],
  ["Filter",filter,{color:"#8a7a55",metalness:.4,roughness:.75}],["Ventilinnsats",insert,brass],["Gummihylse",sleeve(.0062),{color:"#a7452f",roughness:.55}],["Gummihylse åpen",sleeve(.0044),{color:"#a7452f",roughness:.55}],
  ["O-ring innsats",insertRing,black],["Mutter",nut,{color:"#c2a262",metalness:.6,roughness:.4}],["Stoppskrue",stopScrew,chrome],["Gummiskive",stopPad,rubber],
  ["Ventilrør",valveTube,chrome],["O-ring rør indre",tubeRing1,black],["O-ring rør ytre",tubeRing2,black],["Servoventil",servo,brass],["Servonål",needle,{color:"#eef3f6",metalness:.85,roughness:.22}],
  ["Slange",hose,dark],["Slangemutter",hoseNut,dark],["O-ring slange",hoseRing1,black],["Sikkerhetsventil",safety,brass],
  ["Luft inn",supply,air],["Trykk i røret",control,air],["Trykk borte",control,low]
]);

/* ---------- tools ---------- */
// Holder for the vice and the pin spanner for the nut of the valve housing.
const holder=join(xx([[.0104,0],[.0180,0],[.0180,.010],[.0104,.010],[.0104,0]],48),at(rbox(.010,.040,.014,.003),{p:[.005,-.035,0]}));
const spanner=join(xx([[.0062,.004],[.0090,.004],[.0090,.020],[.0062,.020],[.0062,.004]],40),[-1,1].map(k=>at(rbox(.0055,.0022,.0022,.0005),{p:[.0024,k*.0076,0]})),
  xx([[0,.019],[.0092,.019],[.0050,.024],[.0046,.060],[0,.060]],24),tube([V(.055,-.022,0),V(.055,.022,0)],.0035,{seg:4,side:12}));
const wrench=(()=>{const s=new THREE.Shape(),outer=.0145,inner=.0072,open=.85;
  s.absarc(0,0,outer,PI/2+open*.7,PI/2-open*.7+TAU,false);s.lineTo(inner*.72,inner*.72);s.absarc(0,0,inner,PI/2-open+TAU,PI/2+open,true);s.closePath();
  return join(slab(s,.0042,.0008,{seg:24}).rotateY(PI/2),at(rbox(.0036,.080,.009,.0016),{p:[0,-.051,0]}))})();
// The fixture that holds the valve on its hose while it is tested.
const fixture=join(xx([[.0166,0],[.0200,0],[.0200,.006],[.0166,.006],[.0166,0]],48),at(rbox(.006,.040,.016,.002),{p:[.003,-.038,0]}),at(rbox(.045,.008,.035,.003),{p:[.003,-.058,0]}));
await D.write(out("jetstream-verktoy"),[
  ["Skrutrekker flat",driver(.005,.06),tool],["Skrutrekker 3,5",driver(.0035,.05),tool],["O-ringkrok",pick(),orange],["Holder",holder,plastic],["Spesialnøkkel",spanner,tool],
  ["Fastnøkkel 13",wrench,tool],["Prøvefeste",fixture,plastic],...column(-.054,-.018,AXIS)
]);
