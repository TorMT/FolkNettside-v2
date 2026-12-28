// The balanced second stage of the G260 guide, one node per part, assembled: the inlet tube lies along x with
// the hose towards -X (a hose from the diver's right) and the adjusting knob towards +X, the cover faces +Z and
// the mouthpiece -Z. Own simplified drawing, no marks. A second file holds the tools.
// node scripts/dive-models/dykking-service-g260.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,disc,spring,thread,bumps,out,spanner} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab,warp}=D;
const tool={color:"#7f8c95",metalness:.7,roughness:.4},orange={color:"#ff9f43",roughness:.5},dark={color:"#2b343b",roughness:.6},
  air={color:"#ffb35c",roughness:.55},plastic={color:"#46525b",roughness:.55},glass={color:"#dff3ff",roughness:.1,opacity:.22},water={color:"#4aa8e0",roughness:.2,opacity:.7};

/* ---------- the inlet tube and what is inside it ---------- */
/** A slice of the tube with two slits, for the two legs of the lever that reach in to the poppet. */
function slit(x0,x1,R,r,a,b){
  const z=(q,y)=>Math.sqrt(Math.max(0,q*q-y*y)),n=14,range=(p,q)=>Array.from({length:n+1},(_,i)=>p+(q-p)*i/n);
  /* In the shape, the first number is z and the second y: it is stood up across the x axis below. */
  const shape=list=>new THREE.Shape(list.map(([y,h])=>new THREE.Vector2(h,y)));
  const side=s=>shape([...range(b,R).map(y=>[s*y,z(R,y)]),...range(R,b).map(y=>[s*y,-z(R,y)]),...range(b,R).map(y=>[s*y,-z(r,y)]),...range(R,b).map(y=>[s*y,z(r,y)])]);
  const middle=k=>shape([...range(-a,a).map(y=>[y,k*z(R,y)]),...range(a,-a).map(y=>[y,k*z(r,y)])]);
  return join([side(1),side(-1),middle(1),middle(-1)].map(s=>slab(s,x1-x0,.00012,{seg:4,steps:1}).rotateY(-PI/2).translate((x0+x1)/2,0,0)));
}
const tubeBody=join(
  turn([[.0076,-.064],[.0092,-.064],[.0092,-.046],[.0102,-.044],[.0102,-.0045],[.0078,-.0045],[.0078,-.030],[.0076,-.031],[.0076,-.064]],[0,0,0],48,.0003),
  slit(-.0045,.0035,.0102,.0078,.0048,.0068),
  turn([[.0078,.0035],[.0102,.0035],[.0102,.042],[.0078,.042],[.0078,.0035]],[0,0,0],48,.0003),
  thread(-.063,-.051,.0092,.0015,.0005));
/* The orifice: screws in from the hose end, with a sharp round edge towards the seat and a slot for the tool. */
const orifice=join(turn([[.003,-.030],[.0071,-.030],[.0071,-.0195],[.0062,-.019],[.0062,-.0175],[.0071,-.017],[.0062,-.0155],[.0044,-.0096],[.0035,-.0096],[.003,-.012],[.003,-.030]],[0,0,0],56,.0002),
  thread(-.029,-.022,.0071,.0012,.00045),[-1,1].map(k=>at(rbox(.0022,.0024,.0075,.0006),{p:[-.0308,k*.0044,0]})));
const seat=turn([[.0012,-.0096],[.0051,-.0096],[.0051,-.0064],[.0012,-.0064],[.0012,-.0096]],[0,0,0],48,.0003);
/* The poppet: head with the seat, two tabs for the lever, a stem that slides in the balance chamber, and a
   channel right through it. */
const poppet=join(
  turn([[.0053,-.0078],[.007,-.0078],[.007,-.0036],[.0045,-.0028],[.0045,.0008],[.0012,.0008],[.0012,-.0063],[.0053,-.0063],[.0053,-.0078]],[0,0,0],56,.0002),
  turn([[.0012,.0006],[.0039,.0006],[.0039,.0188],[.0031,.019],[.0031,.0204],[.0039,.0206],[.0039,.0218],[.0031,.022],[.0031,.0234],[.0039,.0236],[.0039,.0245],[.0012,.0245],[.0012,.0006]],[0,0,0],48,.00015),
  [-1,1].map(k=>at(rbox(.0022,.0028,.0062,.0007),{p:[.0017,k*.0052,-.001]})));
const poppetRings=join(oring(.0197,.0036,.0009),oring(.0227,.0036,.0009));
const valveSpring=spring(.0031,.0155,.0055,.0007,6);
const chamber=turn([[.0064,.0126],[.0076,.0126],[.0076,.029],[0,.029],[0,.0272],[.0041,.0272],[.0041,.0166],[.0064,.0166],[.0064,.0126]],[0,0,0],56,.0002);
/* pressure from the first stage: up to the seat, through the poppet and into the chamber behind it */
const rod=(x0,x1,r)=>turn([[0,x0],[r,x0],[r,x1],[0,x1]],[0,0,0],32,.0002);
const airIn=join(rod(-.064,-.031,.0064),rod(-.031,-.0097,.0026),rod(.0248,.0269,.0037));
const airValve=rod(-.0096,.0247,.0009);

/* ---------- the lever, its sleeve and the flow switch ---------- */
const wire=.00095;
const lever=join(
  [-1,1].map(k=>tube([V(-.0004,k*.0058,-.0032),V(-.0004,k*.0058,.004),V(.0006,k*.0058,.0098),V(.0042,k*.0058,.0112),V(-.002,k*.0058,.0128),V(-.014,k*.0052,.0142)],wire,{seg:34,side:8})),
  [-1,1].map(k=>tube([V(.0042,k*.0058,.0112),V(.0062,k*.0058,.0096),V(.0066,k*.0058,.0092)],wire,{seg:10,side:10})),
  at(rbox(.02,.0135,.0015,.0006),{p:[-.0215,0,.0148],r:[0,.05,0]}));
const sleeve=turn([[.0103,.0048],[.0112,.0048],[.0112,.0096],[.0103,.0096],[.0103,.0048]],[0,0,0],56,.0002);
/* a clip round the tube, open towards the lever, its pointed tongue towards the knob and the hole to the mouth */
const flow=(()=>{
  const R=.0119,r=.0103,s=new THREE.Shape(),open=.75;
  s.absarc(0,0,R,open,TAU-open,false);s.absarc(0,0,r,TAU-open,open,true);s.closePath();
  /* shape x is z turned about, so the opening faces +Z */
  const clip=slab(s,.009,.0002,{seg:24}).rotateY(-PI/2).translate(.017,0,0);
  const tip=new THREE.Shape([new THREE.Vector2(.0205,-.0062),new THREE.Vector2(.0325,0),new THREE.Vector2(.0205,.0062)]);
  return join(clip,at(slab(tip,.0012,.0002,{seg:2}),{p:[0,0,-.0113]}),torus(.0017,.0005,{seg:20,side:8}).translate(.0165,0,-.0121));
})();

/* ---------- knob side ---------- */
const knob=join(
  turn([[.0041,.031],[.0075,.031],[.0075,.0352],[.0063,.0354],[.0063,.0376],[.0075,.0378],[.0075,.045],[.013,.046],[.0165,.049],[.0165,.0605],[.0145,.064],[.0064,.064],[.0064,.0575],[.0041,.0572],[.0041,.031]],[0,0,0],48,.0003),
  bumps(.0548,.0166,16,.0115,.0028,.0036),thread(.0385,.0445,.0075,.0012,.00045));
const fine=join(turn([[0,.029],[.0028,.029],[.004,.0305],[.004,.048],[.0027,.048],[.0027,.043],[0,.043]],[0,0,0],40,.0002),thread(.0315,.047,.0039,.001,.0003));
const plug=join(turn([[0,.058],[.0061,.058],[.0061,.0645],[.0045,.066],[0,.066]],[0,0,0],40,.0004),at(rbox(.0012,.0075,.0016,.0004),{p:[.0662,0,0]}));
const pin=join(tube([V(.0365,-.0105,.0073),V(.0365,.0105,.0073)],.00085,{seg:6,side:10}),torus(.0022,.0008,{seg:20,side:8}).rotateY(PI/2).translate(.0365,.0128,.0073));

/* ---------- hose end ---------- */
const nut=(()=>{const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*.0142,Math.sin(a)*.0142)}));
  const hole=new THREE.Path();hole.absarc(0,0,.0103,0,TAU,true);s.holes.push(hole);return slab(s,.0068,.0007,{seg:24}).rotateY(PI/2).translate(-.0498,0,0)})();
const adapter=turn([[.0104,-.0462],[.0138,-.0462],[.0138,-.0432],[.012,-.043],[.012,-.0345],[.0104,-.0345],[.0104,-.0462]],[0,0,0],56,.0003);
const hoseEnd=join(
  turn([[.0099,-.070],[.0099,-.058],[.0123,-.058],[.0123,-.0735],[.0096,-.0775],[.0075,-.079],[.0075,-.070],[.0099,-.070]],[0,0,0],48,.0004),
  turn([[.0035,-.079],[.0058,-.079],[.0058,-.056],[.0035,-.056],[.0035,-.079]],[0,0,0],32,.0002),disc(-.0795,-.070,.0076,.0035),
  tube([V(-.079,0,0),V(-.096,0,0),V(-.115,-.008,0),V(-.132,-.03,0),V(-.14,-.06,0)],.0064,{seg:36,side:10}),
  bumps(-.066,.0118,6,.008,.002,.006));
const hoseRings=join(oring(-.0585,.0062,.0009),oring(-.0645,.0062,.0009));

/* ---------- case, front and mouth ---------- */
const front=(profile,z,seg=48)=>aim(lathe(profile,{seg,round:.0012}),[0,0,1],[0,0,z]);
const caseShell=join(front([[0,-.021],[.020,-.021],[.040,-.012],[.046,.004],[.046,.016],[.043,.016],[.043,.005],[.037,-.010],[.019,-.018],[0,-.018]],0),
  turn([[.0122,.0385],[.0148,.0385],[.0148,.044],[.0122,.044],[.0122,.0385]],[0,0,0]),turn([[.0122,-.0445],[.0148,-.0445],[.0148,-.0385],[.0122,-.0385],[.0122,-.0445]]));
const membrane=join(front([[0,0],[.020,0],[.029,.0035],[.036,-.001],[.043,0],[.043,.0022],[.036,.0016],[.029,.006],[.020,.0024],[0,.0024]],.0162),front([[0,0],[.012,0],[.012,.0012],[0,.0012]],.0186));
const cover=join(front([[.0265,0],[.047,0],[.0475,.006],[.041,.013],[.0275,.014],[.0265,.010],[.0265,0]],.019),
  [0,1,2,3,4,5].map(i=>{const a=i/6*TAU+PI/6;return at(rbox(.011,.0048,.0036,.0012),{p:[Math.cos(a)*.035,Math.sin(a)*.035,.0325],r:[0,0,a]})}));
const coverRing=front([[.0478,0],[.0515,0],[.0515,.0052],[.0478,.0052],[.0478,0]],.0192,56);
const coverPin=join(tube([V(0,.0495,.008),V(0,.0495,.026)],.0011,{seg:6,side:10}),at(ball(.0022,12),{p:[0,.0495,.0265]}));
const button=join(front([[0,0],[.0235,0],[.0255,.004],[.019,.0095],[0,.0115]],.0285),
  [0,1,2,3].map(i=>{const a=i/4*TAU+PI/4,x=Math.cos(a)*.0225,y=Math.sin(a)*.0225;return join(at(rbox(.004,.004,.0095,.001),{p:[x,y,.0245]}),at(ball(.0024,10),{p:[x*1.07,y*1.07,.0205]}))}));
const buttonSpring=(()=>{const pts=[];for(let i=0;i<=120;i++){const k=i/120,a=k*4*TAU,r=.0085+k*.003;pts.push(V(Math.cos(a)*r,Math.sin(a)*r,.0203+k*.0082))}return tube(pts,.0008,{seg:90,side:7})})();
const exhaust=aim(lathe([[0,0],[.015,0],[.0152,.0012],[.008,.002],[.0025,.003],[.0025,.007],[0,.007]],{seg:40,round:.0006}),[0,-1,0],[0,-.0415,-.004]);
const tee=join(at(rbox(.11,.020,.026,.009),{p:[0,-.055,-.006]}),[-1,1].map(s=>at(rbox(.022,.026,.030,.01),{p:[s*.055,-.055,-.006]})));
const teePin=join(tube([V(-.011,-.0665,-.006),V(.011,-.0665,-.006)],.0011,{seg:6,side:10}),at(ball(.0022,12),{p:[.0122,-.0665,-.006]}));
const mouth=join(front([[.0125,0],[.0158,0],[.0153,.020],[.0125,.020],[.0125,0]],-.042,48),
  warp(at(slab((()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0175,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0145,.0085,0,TAU,true);s.holes.push(h);return s})(),.003,.001,{seg:24}),{p:[0,0,-.043]}),p=>{p.z+=p.x*p.x*6}),
  [-1,1].map(s=>at(rbox(.008,.004,.012,.0018),{p:[s*.017,0,-.049]})));
/* the flap in the mouthpiece neck, with its arrow towards the case */
const vane=join(at(rbox(.02,.0016,.012,.0006),{p:[0,0,-.0285]}),
  at(slab(new THREE.Shape([new THREE.Vector2(-.004,-.001),new THREE.Vector2(.004,-.001),new THREE.Vector2(0,.0055)]),.0008,.0002,{seg:2}),{r:[PI/2,0,0],p:[0,.0012,-.029]}),
  torus(.0112,.0008,{seg:48,side:8}).translate(0,0,-.0335));
const vaneRing=torus(.0113,.0011,{seg:48,side:8}).translate(0,0,-.0238);

await D.write(out("g260"),[
  ["Hus",caseShell,black],["Membran",membrane,rubber],["Frontdeksel",cover,black],["Dekselring",coverRing,plastic],["Dekselpinne",coverPin,chrome],
  ["Dusjfjær",buttonSpring,steel],["Dusjknapp",button,plastic],["Eksosventil",exhaust,rubber],["Eksosdeksel",tee,black],["Eksospinne",teePin,chrome],
  ["Strømningsvinge",vane,orange],["O-ring vinge",vaneRing,black],["Munnstykke",mouth,black],
  ["Innløpsrør",tubeBody,chrome],["Dyse",orifice,brass],["Sete",seat,{color:"#a7452f",roughness:.5}],["Ventil",poppet,{color:"#aab6be",metalness:.7,roughness:.34}],
  ["Fjær",valveSpring,steel],["Balansekammer",chamber,brass],["Arm",lever,{color:"#e2e9ee",metalness:.8,roughness:.26}],["Hylse",sleeve,plastic],["Strømbryter",flow,orange],
  ["Justerratt",knob,{color:"#39444c",roughness:.5}],["Finskrue",fine,brass],["Plugg",plug,plastic],["Låsepinne",pin,chrome],
  ["Mutter",nut,brass],["Adapter",adapter,plastic],["Slange",hoseEnd,dark],
  ["O-ring slange",hoseRings,black],["O-ring gjenge",oring(-.0553,.0103,.0012),black],["O-ring rør",join(oring(-.0385,.0111,.001),oring(.0335,.0111,.001)),black],
  ["O-ring adapter",oring(-.0405,.0129,.001),black],["O-ring dyse",oring(-.0183,.0071,.0009),black],["O-ring ventil",poppetRings,black],
  ["O-ring ratt",oring(.0447,.0082,.001),black],["O-ring finskrue",oring(.0452,.0041,.0008),black],
  ["Trykkluft",airIn,air],["Trykkluft ventil",airValve,air]
]);

/* ---------- tools ---------- */
/* Working end in the origin, shaft along +X, handle towards -Y. */
const xx=(profile,seg=40)=>aim(lathe(profile,{seg,round:.0006}),[1,0,0],[0,0,0]);
const hexKey=(r,short,long)=>tube([V(0,0,0),V(short*.5,0,0),V(short-r*3,0,0),V(short,-r*3,0),V(short,-long*.5,0),V(short,-long,0)],r,{seg:60,side:6});
const coverTool=join(torus(.0362,.004,{seg:64,side:10}).rotateY(PI/2).translate(.0075,0,0),
  [0,1,2,3,4,5].map(i=>{const a=i/6*TAU+PI/6;return at(rbox(.008,.0048,.0048,.0012),{p:[.001,Math.sin(a)*.0352,Math.cos(a)*.0352]})}),
  at(rbox(.008,.075,.016,.0035),{p:[.0075,-.075,0]}));
const nutTool=spanner(.0128,.0225,.0062,.082);
const orificeTool=join([-1,1].map(k=>at(rbox(.006,.0022,.0026,.0006),{p:[.001,0,0]})),xx([[0,.003],[.0058,.003],[.0058,.07],[.0038,.074],[0,.075]]),
  tube([V(.068,.022,0),V(.068,-.022,0)],.004,{seg:4,side:14}),at(ball(.0042,12),{p:[.068,.022,0]}),at(ball(.0042,12),{p:[.068,-.022,0]}));
const flat=join(at(rbox(.012,.0008,.0026,.0003),{p:[.005,0,0]}),xx([[0,.01],[.0014,.01],[.0014,.075],[.0065,.078],[.0065,.11],[0,.113]]));
/* The adjusting tool sits between the hose and the tube; its blade reaches into the slot of the orifice. */
const adjuster=join(turn([[.0098,-.064],[.0122,-.064],[.0122,-.072],[.0155,-.0735],[.0155,-.083],[.0122,-.0845],[.0122,-.092],[.0062,-.092],[.0062,-.0645],[.0098,-.064]],[0,0,0],56,.0004));
const adjRing=bumps(-.0782,.0156,18,.0095,.0022,.0032);
const blade=join(rod(-.075,-.033,.0021),at(rbox(.0045,.0062,.0018,.0005),{p:[-.0318,0,0]}),rod(-.0795,-.075,.0058));
/* a water column that shows how hard you must suck before air comes */
const uPath=[V(0,0,-.062),V(0,-.004,-.084),V(.012,-.02,-.092),V(.022,-.052,-.092),V(.034,-.066,-.092),V(.046,-.052,-.092),V(.046,.005,-.092),V(.046,.03,-.092)];
const column=tube(uPath,.0042,{seg:90,side:12});
const inside=join(tube([V(.021,-.048,-.092),V(.026,-.06,-.092),V(.034,-.066,-.092),V(.043,-.06,-.092),V(.046,-.048,-.092),V(.046,-.02,-.092)],.0031,{seg:48,side:10}));
const scale=join(at(rbox(.018,.075,.003,.001),{p:[.062,-.025,-.094]}),Array.from({length:8},(_,i)=>at(rbox(i%2?.006:.01,.0009,.001,.0003),{p:[.058,-.056+i*.0088,-.092]})));
await D.write(out("g260-verktoy"),[
  ["Dekselverktøy",coverTool,orange],["Universalverktøy",nutTool,tool],["Dysenøkkel",orificeTool,tool],["Unbrako 4",hexKey(.0022,.04,.06),tool],["Skrutrekker liten",flat,tool],
  ["Justeringsverktøy",adjuster,orange],["Justeringsring",adjRing,tool],["Justeringsblad",blade,tool],
  ["Sugemåler rør",column,glass],["Sugemåler vann",inside,water],["Sugemåler skala",scale,plastic]
]);
