// The Scubapro S600 second stage (balance chamber loose behind the spring): the air barrel along x with the
// hose towards -X and the breathing knob towards +X, the two part cover towards +Z and the mouthpiece
// towards -Z. One node per part, assembled. Own simplified drawing, no marks.
// node scripts/dive-models/dykking-service-s600.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,disc,spring,thread,bumps,out} from "./service-deler.mjs";
import {tool,orange,dark,air,plastic,shell,driver,cross,pick,column,shellOfRevolution,slotted} from "./service-andre-deler.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab,warp}=D;
const metal={color:"#aab6be",metalness:.7,roughness:.34};
const rod=(x0,x1,r)=>turn([[0,x0],[r,x0],[r,x1],[0,x1]],[0,0,0],32,.0002);

/* ---------- the air barrel and what is inside it ---------- */
/** A slice of the barrel with two slits, where the legs of the lever reach in to the feet of the poppet. */
function slit(x0,x1,R,r,a,b){
  const z=(q,y)=>Math.sqrt(Math.max(0,q*q-y*y)),n=12,range=(p,q)=>Array.from({length:n+1},(_,i)=>p+(q-p)*i/n);
  const shape=list=>new THREE.Shape(list.map(([y,h])=>new THREE.Vector2(h,y)));
  const side=s=>shape([...range(b,R).map(y=>[s*y,z(R,y)]),...range(R,b).map(y=>[s*y,-z(R,y)]),...range(b,R).map(y=>[s*y,-z(r,y)]),...range(R,b).map(y=>[s*y,z(r,y)])]);
  const middle=k=>shape([...range(-a,a).map(y=>[y,k*z(R,y)]),...range(a,-a).map(y=>[y,k*z(r,y)])]);
  return join([side(1),side(-1),middle(1),middle(-1)].map(s=>slab(s,x1-x0,.00012,{seg:4,steps:1}).rotateY(-PI/2).translate((x0+x1)/2,0,0)));
}
const barrel=join(
  turn([[.0071,-.0585],[.0088,-.0585],[.0088,-.043],[.0097,-.041],[.0097,-.0062],[.0074,-.0062],[.0074,-.029],[.0071,-.030],[.0071,-.0585]],[0,0,0],48,.0003),
  slit(-.0062,.0022,.0097,.0074,.0045,.0066),
  turn([[.0074,.0022],[.0097,.0022],[.0097,.037],[.0074,.037],[.0074,.0022]],[0,0,0],48,.0003),
  thread(-.0575,-.047,.0088,.0014,.0005));
const orifice=join(turn([[.0028,-.0285],[.0068,-.0285],[.0068,-.019],[.0058,-.0185],[.0058,-.017],[.0068,-.0165],[.0058,-.015],[.0042,-.0102],[.0033,-.0102],[.0028,-.0125],[.0028,-.0285]],[0,0,0],56,.0002),
  [-1,1].map(k=>at(rbox(.0024,.0022,.007,.0006),{p:[-.0295,k*.0041,0]})));
const seat=turn([[.0012,-.0102],[.0048,-.0102],[.0048,-.0072],[.0012,-.0072],[.0012,-.0102]],[0,0,0],48,.0003);
/* The poppet: the head that holds the seat, two feet for the lever, and the stem into the balance chamber. */
const poppet=join(
  turn([[.005,-.0085],[.0066,-.0085],[.0066,-.0044],[.0042,-.0036],[.0042,0],[.0012,0],[.0012,-.0071],[.005,-.0071],[.005,-.0085]],[0,0,0],56,.0002),
  turn([[.0012,-.0002],[.0035,-.0002],[.0035,.0158],[.0027,.016],[.0027,.0176],[.0035,.0178],[.0035,.0196],[.0012,.0196],[.0012,-.0002]],[0,0,0],48,.00015),
  [-1,1].map(k=>at(rbox(.0024,.0026,.0058,.0007),{p:[.0012,k*.005,-.0016]})));
const poppetRing=oring(.0168,.0033,.0008);
const valveSpring=spring(.003,.0098,.0036,.00065,5);
/* The balance chamber: a slotted hex nut open towards the spring. */
const hex=(x0,x1,R,r)=>{const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*R,Math.sin(a)*R)}));
  const h=new THREE.Path();h.absarc(0,0,r,0,TAU,true);s.holes.push(h);return slab(s,x1-x0,.0004,{seg:24}).rotateY(PI/2).translate((x0+x1)/2,0,0)};
const chamber=join(hex(.0101,.0215,.0071,.0037),turn([[0,.0214],[.0058,.0214],[.0058,.0244],[0,.0244]],[0,0,0],40,.0003),at(rbox(.0022,.012,.0016,.0004),{p:[.0246,0,0]}));
const chamberRing=oring(.0118,.0044,.0007);
const airIn=join(rod(-.0585,-.0298,.0058),rod(-.0298,-.0103,.0024),rod(.0198,.021,.0033));
const airValve=rod(-.0102,.0197,.0009);

/* ---------- the lever ---------- */
const lever=join(
  [-1,1].map(k=>tube([V(-.0008,k*.0056,-.0038),V(-.0008,k*.0056,.0036),V(.0004,k*.0056,.0092),V(.0038,k*.0056,.0108),V(-.0024,k*.0056,.0122),V(-.015,k*.005,.0136)],.0009,{seg:34,side:8})),
  tube([V(-.015,.005,.0136),V(-.0175,0,.0137),V(-.015,-.005,.0136)],.0009,{seg:16,side:8}),
  at(rbox(.016,.0125,.0013,.0005),{p:[-.024,0,.0139],r:[0,.05,0]}));

/* ---------- the knob end: the end piece on the barrel, the balance screw in it, the knob and its cover screw ---------- */
const endPiece=join(turn([[.0046,.033],[.0105,.033],[.0105,.043],[.0082,.044],[.0082,.052],[.0046,.052],[.0046,.033]],[0,0,0],48,.0003),thread(.0335,.0365,.0097,.0006,.0003));
const balance=join(turn([[0,.0248],[.0026,.0248],[.0026,.035],[.0044,.0356],[.0044,.0468],[.0024,.0468],[.0024,.0436],[0,.0436]],[0,0,0],40,.0002),thread(.037,.046,.0043,.001,.0003));
const knob=join(turn([[.0084,.0445],[.0145,.0455],[.0182,.049],[.0182,.0585],[.0158,.063],[.0058,.063],[.0058,.0535],[.0084,.0525],[.0084,.0445]],[0,0,0],48,.0004),bumps(.054,.0183,12,.0095,.0032,.0042));
const screw=join(turn([[0,.0545],[.0024,.0545],[.0024,.0612],[.0052,.0618],[.0052,.0636],[0,.0642]],[0,0,0],32,.0003),at(rbox(.0012,.0058,.0014,.0004),{p:[.0643,0,0]}),at(rbox(.0012,.0014,.0058,.0004),{p:[.0643,0,0]}));
/* The stop clip that holds the knob unit in the case. */
const stopClip=join(tube([V(.0378,-.0115,.006),V(.0378,.0115,.006)],.0009,{seg:6,side:10}),tube([V(.0378,.0115,.006),V(.0378,.0128,0),V(.0378,.0108,-.006)],.0009,{seg:14,side:8}),
  tube([V(.0378,-.0115,.006),V(.0378,-.0128,0),V(.0378,-.0108,-.006)],.0009,{seg:14,side:8}));

/* ---------- hose end ---------- */
const jamNut=hex(-.0508,-.0445,.0136,.0098);
const hoseEnd=join(
  turn([[.0095,-.066],[.0095,-.0545],[.012,-.0545],[.012,-.069],[.0093,-.0728],[.0072,-.0742],[.0072,-.066],[.0095,-.066]],[0,0,0],48,.0004),
  turn([[.0033,-.0745],[.0056,-.0745],[.0056,-.052],[.0033,-.052],[.0033,-.0745]],[0,0,0],32,.0002),disc(-.0748,-.066,.0073,.0033),
  tube([V(-.0745,0,0),V(-.091,0,0),V(-.11,-.008,0),V(-.127,-.03,0),V(-.135,-.06,0)],.0063,{seg:36,side:10}),bumps(-.062,.0115,6,.0076,.002,.0058));
const hoseRing=oring(-.0552,.0059,.0009);

/* ---------- case, diaphragm, cover, mouth and exhaust ---------- */
const front=(profile,z,seg=56)=>aim(lathe(profile,{seg,round:.001}),[0,0,1],[0,0,z]);
const caseShell=join(front([[0,-.020],[.018,-.020],[.036,-.013],[.0428,.001],[.0435,.0158],[.0408,.0158],[.0405,.002],[.0338,-.0105],[.017,-.017],[0,-.017]],0),
  turn([[.0118,.0358],[.0146,.0358],[.0146,.0418],[.0118,.0418],[.0118,.0358]],[0,0,0]),turn([[.0118,-.0432],[.0146,-.0432],[.0146,-.037],[.0118,-.037],[.0118,-.0432]]));
const membrane=join(front([[0,0],[.018,0],[.027,.0032],[.034,-.0008],[.0412,0],[.0412,.002],[.034,.0014],[.027,.0054],[.018,.0022],[0,.0022]],.016),front([[0,0],[.013,0],[.013,.0012],[0,.0012]],.0182));
const washers=join(front([[.0362,0],[.041,0],[.041,.0007],[.0362,.0007],[.0362,0]],.0184,64),front([[.0362,0],[.041,0],[.041,.0007],[.0362,.0007],[.0362,0]],.0196,64));
/* The cover is in two parts: the rim with its spokes, and the soft face in the middle that is pressed to purge. */
const slots=slotted(5,TAU/5-.34,.2);
const coverRim=join(shellOfRevolution([[.047,.0205],[.0468,.026],[.041,.0322],[.030,.0348],[.0262,.0346]],.0019,(r,a)=>r>.0305&&r<.0436&&slots(a),{na:100,per:5}).rotateY(-PI/2),
  front([[.0428,0],[.0475,0],[.0475,.0022],[.0428,.0022],[.0428,0]],.0188,72));
const coverFace=join(front([[0,0],[.0255,0],[.0272,.0022],[.024,.0052],[.012,.0072],[0,.0076]],.0322),front([[0,0],[.0045,0],[.0045,.012],[0,.012]],.0212,24));
const coverPin=join(tube([V(0,.0488,.0122),V(0,.0488,.028)],.001,{seg:6,side:10}),at(ball(.0021,12),{p:[0,.0488,.0285]}));
const exhaust=aim(lathe([[0,0],[.014,0],[.0142,.0011],[.0076,.0019],[.0022,.0028],[.0022,.0066],[0,.0066]],{seg:40,round:.0006}),[0,-1,0],[0,-.0392,-.0035]);
const tee=join(at(rbox(.094,.019,.024,.0085),{p:[0,-.0525,-.0055]}),[-1,1].map(s=>at(rbox(.02,.024,.028,.01),{p:[s*.047,-.0525,-.0055]})));
const teeCentre=at(rbox(.026,.0045,.02,.0018),{p:[0,-.0636,-.0055]});
const teePin=join(tube([V(-.010,-.067,-.0055),V(.010,-.067,-.0055)],.001,{seg:6,side:10}),at(ball(.002,12),{p:[.0112,-.067,-.0055]}));
const mouth=join(front([[.0122,0],[.0155,0],[.015,.020],[.0122,.020],[.0122,0]],-.041,48),
  warp(at(slab((()=>{const s=new THREE.Shape();s.absellipse(0,0,.0295,.017,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0142,.0083,0,TAU,true);s.holes.push(h);return s})(),.003,.001,{seg:24}),{p:[0,0,-.042]}),p=>{p.z+=p.x*p.x*6}),
  [-1,1].map(s=>at(rbox(.008,.004,.012,.0018),{p:[s*.0166,0,-.048]})));
/* The vane in the neck of the case, with its crescent notch towards the back of the diaphragm. */
const vane=join(at(rbox(.019,.0015,.011,.0006),{p:[0,0,-.0278]}),torus(.0109,.0008,{seg:40,side:8,arc:TAU-1.3}).rotateZ(PI/2+.65).translate(0,0,-.0325),
  torus(.0108,.001,{seg:40,side:8}).translate(0,0,-.023));

await D.write(out("s600"),[
  ["Hus",caseShell,shell],["Membran",membrane,rubber],["Glideskiver",washers,{color:"#dfe6ea",roughness:.45}],["Deksel ytre",coverRim,black],["Deksel midtfelt",coverFace,plastic],["Dekselpinne",coverPin,chrome],
  ["Eksosventil",exhaust,rubber],["Eksosdeksel",tee,black],["Midtstykke",teeCentre,plastic],["Eksospinne",teePin,chrome],["Vinge",vane,orange],["Munnstykke",mouth,black],
  ["Luftrør",barrel,chrome],["Dyse",orifice,brass],["Sete",seat,{color:"#a7452f",roughness:.5}],["Ventil",poppet,metal],["Fjær",valveSpring,steel],["Balansekammer",chamber,brass],
  ["Arm",lever,{color:"#e2e9ee",metalness:.8,roughness:.26}],["Endestykke",endPiece,{color:"#8f9ea8",metalness:.7,roughness:.36}],["Balanseskrue",balance,brass],["Pustratt",knob,{color:"#39444c",roughness:.5}],
  ["Dekkskrue",screw,chrome],["Stoppklips",stopClip,orange],
  ["Motmutter",jamNut,brass],["Slange",hoseEnd,dark],
  ["O-ring slange",hoseRing,black],["O-ring mutter",oring(-.0436,.0104,.001),black],["O-ring rør",oring(-.037,.0105,.001),black],["O-ring rør 2",oring(.031,.0105,.001),black],
  ["O-ring dyse",oring(-.0178,.0068,.0008),black],["O-ring ventil",poppetRing,black],["O-ring kammer",chamberRing,black],["O-ring skrue",oring(.0602,.0036,.0008),black],
  ["Trykkluft",airIn,air],["Trykkluft ventil",airValve,air]
]);

/* ---------- tools ---------- */
/* Working end in the origin, shaft along +X. */
const xx=(profile,seg=40)=>aim(lathe(profile,{seg,round:.0006}),[1,0,0],[0,0,0]);
/* Universal tool: two pins at one end, a hex socket at the other. */
const universal=join([-1,1].map(k=>at(rbox(.0058,.002,.0024,.0005),{p:[.0012,k*.0041,0]})),xx([[0,.0035],[.0055,.0035],[.0055,.066],[.0036,.07],[0,.071]]),
  tube([V(.064,.021,0),V(.064,-.021,0)],.0038,{seg:4,side:14}),at(ball(.004,12),{p:[.064,.021,0]}),at(ball(.004,12),{p:[.064,-.021,0]}));
const socket=hex(.001,.011,.0172,.0138);
const nutKey=join(socket,at(rbox(.009,.072,.012,.003),{p:[.006,-.052,0]}));
/* The adjusting tool sits between the hose and the barrel; its blade reaches the orifice. */
const adjuster=join(turn([[.0094,-.0585],[.0118,-.0585],[.0118,-.067],[.015,-.0685],[.015,-.078],[.0118,-.0795],[.0118,-.087],[.006,-.087],[.006,-.059],[.0094,-.059]],[0,0,0],56,.0004));
const adjRing=bumps(-.0732,.0151,16,.0095,.0022,.0032);
const blade=join(rod(-.07,-.0312,.002),at(rbox(.0044,.006,.0018,.0005),{p:[-.0304,0,0]}),rod(-.0745,-.07,.0056));
await D.write(out("s600-verktoy"),[
  ["O-ringkrok",pick(),brass],["Universalverktøy",universal,tool],["Mutternøkkel",nutKey,tool],["Skrutrekker 3 mm",driver(.003,.075),orange],["Stjerneskrutrekker",cross(),tool],
  ["Justeringsverktøy",adjuster,orange],["Justeringsring",adjRing,tool],["Justeringsblad",blade,tool],...column(-.052)
]);
