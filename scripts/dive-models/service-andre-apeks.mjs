// What the second stages with a shuttle valve share: Apeks ATX and XTX, and Aqualung Legend LX. The valve lies
// along x with the hose towards -X and the adjusting knob towards +X, the diaphragm faces +Z and the mouth
// -Z. Cases, covers and exhausts belong to each model. Own simplified drawing, no marks. Run as a script it
// writes the tools the guides of the ATX and the Legend share.
// node scripts/dive-models/service-andre-apeks.mjs
import * as D from "./deler.mjs";
import {PI,TAU,turn,oring,disc,spring,thread,bumps,out,spanner} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab,warp}=D;
export const look={
  chrome:{color:"#dbe3e8",metalness:.85,roughness:.28},steel:{color:"#8f9ea8",metalness:.75,roughness:.38},black:{color:"#20272d",roughness:.6},
  rubber:{color:"#272d32",roughness:.48},brass:{color:"#c2a262",metalness:.6,roughness:.38},seat:{color:"#a7452f",roughness:.5},
  shuttle:{color:"#aab6be",metalness:.7,roughness:.34},lever:{color:"#e2e9ee",metalness:.8,roughness:.26},knob:{color:"#39444c",roughness:.5},
  plastic:{color:"#46525b",roughness:.55},orange:{color:"#ff9f43",roughness:.5},white:{color:"#e8eef1",roughness:.6},hose:{color:"#2b343b",roughness:.6},
  air:{color:"#ffb35c",roughness:.55},tool:{color:"#7f8c95",metalness:.7,roughness:.4},glass:{color:"#dff3ff",roughness:.1,opacity:.22},water:{color:"#4aa8e0",roughness:.2,opacity:.7}
};
export const rod=(x0,x1,r)=>turn([[0,x0],[r,x0],[r,x1],[0,x1]],[0,0,0],32,.0002);
/** A solid of revolution round z, from z=`z`. */
export const front=(profile,z,seg=48)=>aim(lathe(profile,{seg,round:.0012}),[0,0,1],[0,0,z]);

/* ---------- the valve body (spindle) and what is inside it ---------- */
/** A slice of the tube with two slits, for the two legs of the lever that reach in to the shuttle. */
function slit(x0,x1,R,r,a,b){
  const z=(q,y)=>Math.sqrt(Math.max(0,q*q-y*y)),n=14,range=(p,q)=>Array.from({length:n+1},(_,i)=>p+(q-p)*i/n);
  const shape=list=>new THREE.Shape(list.map(([y,h])=>new THREE.Vector2(h,y)));
  const side=s=>shape([...range(b,R).map(y=>[s*y,z(R,y)]),...range(R,b).map(y=>[s*y,-z(R,y)]),...range(b,R).map(y=>[s*y,-z(r,y)]),...range(R,b).map(y=>[s*y,z(r,y)])]);
  const middle=k=>shape([...range(-a,a).map(y=>[y,k*z(R,y)]),...range(a,-a).map(y=>[y,k*z(r,y)])]);
  return join([side(1),side(-1),middle(1),middle(-1)].map(s=>slab(s,x1-x0,.00012,{seg:4,steps:1}).rotateY(-PI/2).translate((x0+x1)/2,0,0)));
}
const spindle=join(
  turn([[.0076,-.072],[.0092,-.072],[.0092,-.046],[.0102,-.044],[.0102,-.0045],[.0078,-.0045],[.0078,-.030],[.0076,-.031],[.0076,-.072]],[0,0,0],48,.0003),
  slit(-.0045,.0035,.0102,.0078,.0048,.0068),
  turn([[.0078,.0035],[.0102,.0035],[.0102,.042],[.0078,.042],[.0078,.0035]],[0,0,0],48,.0003),
  thread(-.071,-.061,.0092,.0015,.0005));
/* The crown (the metal seat) goes in from the hose end: a sharp round edge towards the rubber and a slot. */
const crown=join(turn([[.003,-.030],[.0071,-.030],[.0071,-.0195],[.0062,-.019],[.0062,-.0175],[.0071,-.017],[.0062,-.0155],[.0044,-.0096],[.0035,-.0096],[.003,-.012],[.003,-.030]],[0,0,0],56,.0002),
  thread(-.029,-.022,.0071,.0012,.00045),[-1,1].map(k=>at(rbox(.0022,.0024,.0075,.0006),{p:[-.0308,k*.0044,0]})));
const softSeat=turn([[.0012,-.0096],[.0051,-.0096],[.0051,-.0064],[.0012,-.0064],[.0012,-.0096]],[0,0,0],48,.0003);
/* The shuttle: head with the rubber seat, two feet for the lever, a stem in the balance chamber, and a
   channel right through it. */
const shuttle=join(
  turn([[.0053,-.0078],[.007,-.0078],[.007,-.0036],[.0045,-.0028],[.0045,.0008],[.0012,.0008],[.0012,-.0063],[.0053,-.0063],[.0053,-.0078]],[0,0,0],56,.0002),
  turn([[.0012,.0006],[.0039,.0006],[.0039,.0188],[.0031,.019],[.0031,.0204],[.0039,.0206],[.0039,.0245],[.0012,.0245],[.0012,.0006]],[0,0,0],48,.00015),
  [-1,1].map(k=>at(rbox(.0022,.0028,.0062,.0007),{p:[.0017,k*.0052,-.001]})));
const valveSpring=spring(.0031,.0155,.0055,.0007,6);
const chamber=turn([[.0064,.0126],[.0076,.0126],[.0076,.029],[0,.029],[0,.0272],[.0041,.0272],[.0041,.0166],[.0064,.0166],[.0064,.0126]],[0,0,0],56,.0002);
const wire=.00095;
export const lever=join(
  [-1,1].map(k=>tube([V(-.0004,k*.0058,-.0032),V(-.0004,k*.0058,.004),V(.0006,k*.0058,.0098),V(.0042,k*.0058,.0112),V(-.002,k*.0058,.0128),V(-.014,k*.0052,.0142)],wire,{seg:34,side:8})),
  [-1,1].map(k=>tube([V(.0042,k*.0058,.0112),V(.0062,k*.0058,.0096),V(.0066,k*.0058,.0092)],wire,{seg:10,side:10})),
  at(rbox(.02,.0135,.0015,.0006),{p:[-.0215,0,.0148],r:[0,.05,0]}));
/* Pressure from the first stage: up to the seat, through the shuttle and into the chamber behind it. */
export const airIn=join(rod(-.072,-.031,.0064),rod(-.031,-.0097,.0026),rod(.0248,.0269,.0037));
export const airShuttle=rod(-.0096,.0247,.0009);
/* The pin that holds the knob, on the side away from the lever. */
const pin=join(tube([V(.0365,-.0098,-.0073),V(.0365,.0098,-.0073)],.00085,{seg:6,side:10}),torus(.0022,.0008,{seg:20,side:8}).rotateY(PI/2).translate(.0365,.0121,-.0073));
export const valve={spindle,crown,softSeat,shuttle,valveSpring,chamber,lever,pin};

/** The knob: a sleeve with a bore right through, a groove for the pin and a thread into the spindle. */
export const knobBody=(grip=true)=>join(
  turn([[.0041,.031],[.0075,.031],[.0075,.0352],[.0063,.0354],[.0063,.0376],[.0075,.0378],[.0075,.045],[.013,.046],[.0165,.049],[.0165,.0605],[.0145,.064],[.0064,.064],[.0064,.0575],[.0041,.0572],[.0041,.031]],[0,0,0],48,.0003),
  grip?bumps(.0548,.0166,16,.0115,.0028,.0036):[],thread(.0385,.0445,.0075,.0012,.00045));

/* ---------- hose end ---------- */
const hexShape=(r,hole)=>{const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r)}));
  const p=new THREE.Path();p.absarc(0,0,hole,0,TAU,true);s.holes.push(p);return s};
export const hexNut=(x,r,hole,long)=>slab(hexShape(r,hole),long,.0007,{seg:24}).rotateY(PI/2).translate(x,0,0);
/** A heat exchanger screwed on the spindle: a hexagon for the spanner and fins towards the case. */
export const exchanger=join(hexNut(-.055,.0142,.0095,.0085),turn([[.0095,-.0515],[.0124,-.0515],[.0124,-.0445],[.0108,-.0445],[.0108,-.0415],[.0095,-.0415],[.0095,-.0515]],[0,0,0],48,.0002),
  [-.0502,-.0474,-.0446].map(x=>turn([[.012,x-.0007],[.0172,x-.0007],[.0172,x+.0007],[.012,x+.0007],[.012,x-.0007]],[0,0,0],56,.0003)));
export const hoseEnd=join(
  turn([[.0099,-.075],[.0099,-.061],[.0123,-.061],[.0123,-.0785],[.0096,-.0825],[.0075,-.084],[.0075,-.075],[.0099,-.075]],[0,0,0],48,.0004),
  turn([[.0035,-.084],[.0058,-.084],[.0058,-.062],[.0035,-.062],[.0035,-.084]],[0,0,0],32,.0002),disc(-.0845,-.075,.0076,.0035),
  tube([V(-.084,0,0),V(-.101,0,0),V(-.12,-.008,0),V(-.137,-.03,0),V(-.145,-.06,0)],.0064,{seg:36,side:10}),
  bumps(-.07,.0118,6,.008,.002,.006));
export const hoseRings=join(oring(-.0625,.0062,.0009),oring(-.069,.0062,.0009));

/* ---------- membrane, mouthpiece, tie ---------- */
export const membrane=join(front([[0,0],[.020,0],[.029,.0035],[.036,-.001],[.043,0],[.043,.0022],[.036,.0016],[.029,.006],[.020,.0024],[0,.0024]],.0162),front([[0,0],[.012,0],[.012,.0012],[0,.0012]],.0186));
export const mouth=join(front([[.0125,0],[.0158,0],[.0153,.020],[.0125,.020],[.0125,0]],-.042,48),
  warp(at(slab((()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0175,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0145,.0085,0,TAU,true);s.holes.push(h);return s})(),.003,.001,{seg:24}),{p:[0,0,-.043]}),p=>{p.z+=p.x*p.x*6}),
  [-1,1].map(s=>at(rbox(.008,.004,.012,.0018),{p:[s*.017,0,-.049]})));
export const tie=join(torus(.0165,.0017,{seg:48,side:8}).scale(1.04,1,1).translate(0,0,-.027),at(rbox(.007,.007,.0065,.001),{p:[.0195,0,-.027]}));
export const exhaustValve=join(aim(lathe([[0,0],[.015,0],[.0152,.0012],[.008,.002],[.0025,.003],[.0025,.007],[0,.007]],{seg:40,round:.0006}),[0,-1,0],[0,-.0415,-.004]),
  tube([V(0,-.042,-.004),V(0,-.034,-.004)],.0017,{seg:4,side:12}));

/* ---------- tools: working end in the origin, shaft along +X, handle towards -Y ---------- */
const xx=(profile,seg=40)=>aim(lathe(profile,{seg,round:.0006}),[1,0,0],[0,0,0]);
const bar=(x,half,r)=>join(tube([V(x,half,0),V(x,-half,0)],r,{seg:4,side:14}),at(ball(r*1.05,12),{p:[x,half,0]}),at(ball(r*1.05,12),{p:[x,-half,0]}));
const flatDriver=(w,shaft=.075)=>join(at(rbox(.012,w,.0009,.0003),{p:[.005,0,0]}),xx([[0,.01],[.0016,.01],[.0016,shaft],[.0068,shaft+.004],[.0068,shaft+.036],[0,shaft+.039]]));
const hexKey=(r,short,long)=>tube([V(0,0,0),V(short*.5,0,0),V(short-r*3,0,0),V(short,-r*3,0),V(short,-long*.5,0),V(short,-long,0)],r,{seg:60,side:6});
/* Two pins that reach into the slots of a front cover, on a bar with a handle. */
const pinSpanner=(radius,handle)=>join([-1,1].map(k=>rod(-.0015,.009,.0032).translate(0,0,k*radius)),at(rbox(.007,.016,radius*2+.012,.003),{p:[.0125,0,0]}),
  at(rbox(.007,handle,.016,.0035),{p:[.0125,-handle/2,0]}));
const ringSpanner=join(torus(.0335,.0032,{seg:64,side:10}).rotateY(PI/2).translate(.0075,0,0),
  [0,1,2,3].map(i=>{const a=i/4*TAU;return at(rbox(.009,.0045,.0045,.001),{p:[.0015,Math.sin(a)*.0335,Math.cos(a)*.0335]})}),
  at(rbox(.008,.075,.016,.0035),{p:[.0075,-.07,0]}));
/* Outside circlip pliers: two jaws that grip round the crown. */
const puller=join([-1,1].map(k=>join(tube([V(-.001,k*.0075,0),V(.014,k*.0075,0),V(.03,k*.003,0),V(.05,k*.004,0),V(.105,k*.016,0)],.0018,{seg:30,side:8}),
  tube([V(.06,k*.0055,0),V(.105,k*.016,0)],.0036,{seg:8,side:10}))),ball(.0032,12).translate(.034,0,0));
const dowel=rod(-.001,.092,.0022);
const pinStick=join(rod(0,.06,.0007),xx([[0,.06],[.0035,.061],[.0035,.085],[0,.086]]));
const nipper=join([-1,1].map(k=>join(at(rbox(.02,.0035,.004,.0012),{p:[.008,k*.0035,0],r:[0,0,-k*.18]}),tube([V(.02,k*.002,0),V(.04,-k*.006,0),V(.09,-k*.014,0)],.0035,{seg:20,side:8}))),ball(.0045,12).translate(.022,0,0));
const inline=join(turn([[.0098,-.072],[.0122,-.072],[.0122,-.079],[.0155,-.0805],[.0155,-.09],[.0122,-.0915],[.0122,-.099],[.0062,-.099],[.0062,-.0725],[.0098,-.072]],[0,0,0],56,.0004));
const inlineRing=bumps(-.0852,.0156,18,.0095,.0022,.0032);
const blade=join(rod(-.082,-.033,.0021),at(rbox(.0045,.0062,.0018,.0005),{p:[-.0318,0,0]}),rod(-.0865,-.082,.0058));
/* A water column that shows how hard you must suck before air comes. */
const uPath=[V(0,0,-.062),V(0,-.004,-.084),V(.012,-.02,-.092),V(.022,-.052,-.092),V(.034,-.066,-.092),V(.046,-.052,-.092),V(.046,.005,-.092),V(.046,.03,-.092)];
const column=tube(uPath,.0042,{seg:90,side:12});
const inside=tube([V(.021,-.048,-.092),V(.026,-.06,-.092),V(.034,-.066,-.092),V(.043,-.06,-.092),V(.046,-.048,-.092),V(.046,-.02,-.092)],.0031,{seg:48,side:10});
const scale=join(at(rbox(.018,.075,.003,.001),{p:[.062,-.025,-.094]}),Array.from({length:8},(_,i)=>at(rbox(i%2?.006:.01,.0009,.001,.0003),{p:[.058,-.056+i*.0088,-.092]})));

export const toolSet=()=>D.write(out("apeks-verktoy"),[
  ["Tappnøkkel",pinSpanner(.0355,.085),look.orange],["Fjærjusteringsverktøy",flatDriver(.0055,.055),look.orange],["Flat skrutrekker",flatDriver(.0085),look.tool],
  ["Nøkkel 11/16",spanner(.0126,.0222,.0062,.082),look.tool],["Holdenøkkel",spanner(.0128,.0225,.0062,.082),look.tool],["Uttrekker",puller,look.tool],
  ["Pinne av tre",dowel,{color:"#c99a63",roughness:.7}],["Tynn pinne",pinStick,{color:"#c99a63",roughness:.7}],["Sidebiter",nipper,look.tool],
  ["Ringverktøy",ringSpanner,look.orange],["Unbrako 4",hexKey(.0022,.04,.06),look.tool],
  ["Justeringsverktøy",inline,look.orange],["Justeringsring",inlineRing,look.tool],["Justeringsblad",blade,look.tool],
  ["Sugemåler rør",column,look.glass],["Sugemåler vann",inside,look.water],["Sugemåler skala",scale,look.plastic]
]);
if(import.meta.url===`file://${process.argv[1]}`)await toolSet();
