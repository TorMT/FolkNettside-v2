// The unbalanced downstream second stages of the Mares guides, one node per part, assembled: the valve
// lies along x with the hose towards -X, the cover faces +Z and the mouthpiece -Z. On this axis, from
// the hose end: seat, rubber pad, stem with its spring, and inside the case the lever, the washer and
// the locknut. Abyss 22 Navy II: a metal case that holds the valve itself and a bypass tube. Prestige:
// a plastic case with the valve in an insert. Own simplified drawing, no marks.
// node scripts/dive-models/service-andre-mares.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,spring,thread,bumps,out,spanner} from "./service-deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab,warp}=D;

const tool={color:"#7f8c95",metalness:.7,roughness:.4},grip={color:"#56636c",metalness:.6,roughness:.4},nickel={color:"#9aa7af",metalness:.75,roughness:.34},plastic={color:"#46525b",roughness:.55},
  dark={color:"#2b343b",roughness:.6},air={color:"#ffb35c",roughness:.55,opacity:.42},seatMetal={color:"#7d8c96",metalness:.8,roughness:.32},
  padRed={color:"#d92f25",roughness:.5},clear={color:"#cfe8f0",roughness:.2,opacity:.62},white={color:"#e6ecef",roughness:.55},
  glass={color:"#dff3ff",roughness:.1,opacity:.22},water={color:"#4aa8e0",roughness:.2,opacity:.7},steelCase={color:"#b9c4ca",metalness:.8,roughness:.32},
  shellPlastic={color:"#242c33",roughness:.55};

const onZ=(profile,z,seg=48,round=.0008)=>aim(lathe(profile,{seg,round}),[0,0,1],[0,0,z]);
/** Part of a ring in the x–y plane, from angle a to b, from z0 to z1. */
function arc(r0,r1,a,b,z0,z1,bevel=.0006){
  const s=new THREE.Shape();
  s.absarc(0,0,r1,a,b,false);s.absarc(0,0,r0,b,a,true);s.closePath();
  return slab(s,z1-z0,bevel,{seg:48}).translate(0,0,(z0+z1)/2);
}
/** A hose wall along a line: outside, inside and a ring at each end, so a cut through it shows only the wall. */
function pipe(points,R,r,{seg=40,side=20}={}){
  const path=new THREE.CatmullRomCurve3(points,false,"centripetal"),frames=path.computeFrenetFrames(seg,false),position=[],index=[];
  for(const rad of [R,r])for(let i=0;i<=seg;i++){
    const c=path.getPointAt(i/seg);
    for(let j=0;j<side;j++){const a=j/side*TAU,p=c.clone().addScaledVector(frames.normals[i],Math.cos(a)*rad).addScaledVector(frames.binormals[i],Math.sin(a)*rad);position.push(p.x,p.y,p.z)}
  }
  const v=(wall,i,j)=>(wall*(seg+1)+i)*side+j%side,quad=(a,b,c,d)=>index.push(a,b,c,b,d,c);
  for(let j=0;j<side;j++){
    for(let i=0;i<seg;i++){quad(v(0,i,j),v(0,i,j+1),v(0,i+1,j),v(0,i+1,j+1));quad(v(1,i,j),v(1,i+1,j),v(1,i,j+1),v(1,i+1,j+1))}
    quad(v(0,0,j),v(1,0,j),v(0,0,j+1),v(1,0,j+1));quad(v(0,seg,j),v(0,seg,j+1),v(1,seg,j),v(1,seg,j+1));
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return g;
}
/** A length of a round housing along x, open downwards (towards -Z) by `gap` each way. */
const slotted=(r0,r1,x0,x1,gap)=>arc(r0,r1,gap,TAU-gap,x0,x1,.0002).rotateY(PI/2);
const box=(x0,x1,y0,y1,z0,z1,r=.0006)=>at(rbox(x1-x0,y1-y0,z1-z0,r),{p:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]});
const hexShape=(r,hole,thick,x)=>{
  const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r)}));
  if(hole){const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h)}
  return slab(s,thick,.0005,{seg:24}).rotateY(PI/2).translate(x,0,0);
};

/* ---------- the valve ---------- */
/* Hose connector: a male end for the hose, a 17 mm hex, a spigot with the O-ring. The seat screws in from the hose end. */
const connector=join(
  turn([[.0045,-.078],[.0072,-.078],[.0072,-.0665],[.0062,-.066],[.0054,-.066],[.0054,-.0525],[.0045,-.052],[.0045,-.078]],[0,0,0],48,.0003),
  thread(-.0772,-.0675,.0072,.0014,.00045),
  hexShape(.0099,.0054,.0098,-.0611),
  turn([[.0054,-.0565],[.0084,-.0565],[.0084,-.0548],[.0073,-.0545],[.0073,-.0522],[.0084,-.0519],[.0084,-.050],[.0054,-.050],[.0054,-.0565]],[0,0,0],48,.0002));
const connectorRing=oring(-.0534,.0075,.00105);
/* The seat: hollow, a 5 mm hex inside, a thread outside and a round lip against the pad. */
const seat=join(
  turn([[.003,-.0662],[.0049,-.0662],[.0049,-.0646],[.0039,-.0643],[.0039,-.0622],[.0049,-.0619],[.0049,-.0535],[.0042,-.0525],[.0036,-.0505],[.0024,-.0505],[.0022,-.058],[.003,-.059],[.003,-.0662]],[0,0,0],36,.0002),
  thread(-.0605,-.054,.0048,.001,.0003));
const seatLip=turn([[.0022,-.0506],[.0036,-.0506],[.0032,-.0497],[.0025,-.0497],[.0022,-.0506]],[0,0,0],48,.00015);
const seatRing=oring(-.0633,.0047,.0008);
/* Stem and poppet head. The head holds the pad; the far end carries the thread for the locknut. */
const headProfile=[[.0022,-.0442],[.0049,-.0442],[.0049,-.0468],[.0056,-.0468],[.0056,-.0398],[.0022,-.0398],[.0022,-.0442]];
const head=turn(headProfile,[0,0,0],48,.0003);
const shaft=join(turn([[0,-.0441],[.0021,-.0441],[.0021,-.0092],[.0014,-.0086],[0,-.0086]],[0,0,0],32,.0002),thread(-.0166,-.0094,.0021,.00075,.00025));
const pad=turn([[0,-.0497],[.0045,-.0497],[.0048,-.0493],[.0048,-.0443],[0,-.0443]],[0,0,0],40,.0003);
const spr=spring(-.0392,-.0226,.0043,.00062,7),sprShort=spring(-.0373,-.0226,.0043,.00062,7);
/* The lever: two prongs that straddle the stem, a heel on the end of the valve housing, a paddle under
   the diaphragm. */
const leverAt=up=>join(
  [-1,1].map(k=>join(box(-.018,-.0166,k*.0035-.0009,k*.0035+.0009,-.0098,.009+up,.0004),
    tube([V(-.0173,k*.0035,.008+up),V(-.0164,k*.0035,.0118+up),V(-.0132,k*.0038,.0136+up),V(-.0095,k*.0042,.0139+up)],.0009,{seg:20,side:10}))),
  box(-.0105,.0135,-.0062,.0062,.0132+up,.0147+up,.0006));
const lever=leverAt(0),leverCal=leverAt(.0045);
const washer=turn([[.0024,-.0166],[.0047,-.0166],[.0047,-.0154],[.0024,-.0154],[.0024,-.0166]],[0,0,0],40,.0002);
const nut=join(hexShape(.00318,.0021,.005,-.0129),turn([[.0021,-.0104],[.0029,-.0104],[.0027,-.0098],[.0021,-.0098],[.0021,-.0104]],[0,0,0],32,.0001));
/* pressure from the hose: through the connector and the seat, up to the pad */
const rod=(x0,x1,r)=>turn([[0,x0],[r,x0],[r,x1],[0,x1]],[0,0,0],32,.0002);
const airIn=join(rod(-.0835,-.066,.0033),rod(-.066,-.059,.0028),rod(-.059,-.0499,.0019));

/* ---------- hose end ---------- */
const hoseEnd=join(
  hexShape(.0103,.0075,.0137,-.0737),
  turn([[.0022,-.0815],[.0044,-.0815],[.0044,-.0775],[.0034,-.0772],[.0034,-.069],[.0022,-.069],[.0022,-.0815]],[0,0,0],32,.0002),
  turn([[.0022,-.090],[.0086,-.090],[.0086,-.0805],[.0022,-.0805],[.0022,-.090]],[0,0,0],40,.0004),
  pipe([V(-.0895,0,0),V(-.108,0,0),V(-.126,-.008,0),V(-.142,-.028,0),V(-.151,-.056,0)],.0064,.0032,{seg:36,side:14}));
/* the union at the other end of the hose, for the port on the first stage */
const endNut=join(hexShape(.0081,.0045,.011,0),
  turn([[.0022,.0055],[.0055,.0055],[.0055,.0125],[.0022,.0125],[.0022,.0055]],[0,0,0],32,.0002),thread(.0062,.0122,.0055,.0011,.0004))
  .rotateZ(Math.atan2(-.95,-.31)).translate(-.1532,-.0628,0);
const hoseRings=join(oring(-.0758,.0037,.0008),oring(-.0717,.0037,.0008));
const protector=(()=>{
  const sleeve=turn([[.0088,-.108],[.0098,-.108],[.0118,-.096],[.0118,-.083],[.0096,-.0815],[.0088,-.083],[.0088,-.108]],[0,0,0],40,.0008);
  return join(sleeve,bumps(-.092,.0118,8,.011,.0016,.004));
})();

/* ---------- diaphragm, mouthpiece and exhaust ---------- */
const membrane=onZ([[0,0],[.019,0],[.026,.0032],[.033,-.0006],[.040,0],[.040,.0017],[.033,.0012],[.026,.005],[.019,.0018],[0,.0018]],.0168);
const disc=onZ([[0,0],[.0185,0],[.0185,.0019],[0,.0019]],.0148,48,.0004);
const mouth=join(onZ([[.0125,0],[.0158,0],[.0153,.020],[.0125,.020],[.0125,0]],-.0525,48),
  warp(at(slab((()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0175,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0145,.0085,0,TAU,true);s.holes.push(h);return s})(),.003,.001,{seg:24}),{p:[0,0,-.0535]}),p=>{p.z+=p.x*p.x*6}),
  [-1,1].map(s=>at(rbox(.008,.004,.012,.0018),{p:[s*.017,0,-.0595]})));
/* the plastic strap round the mouthpiece, with its lock */
const strap=join(onZ([[.0157,0],[.0171,0],[.0171,.0042],[.0157,.0042],[.0157,0]],-.0405,48,.0003),box(-.0035,.0035,.0158,.0198,-.0408,-.036,.0008));
const flap=onY=>join(aim(lathe([[0,0],[.0135,0],[.0137,.0009],[.008,.0017],[.0026,.0024],[0,.0024]],{seg:40,round:.0004}),[0,-1,0],[0,onY,-.002]),
  turn([[0,0],[.0016,0],[.0016,.001],[0,.001]]).rotateZ(PI/2).translate(0,onY,-.002),
  tube([V(0,onY,-.002),V(0,onY+.0065,-.002)],.0014,{seg:4,side:10}),at(ball(.0022,12),{p:[0,onY+.0068,-.002]}));
/* seat of the exhaust valve: a rim and three spokes, part of the case */
const spokes=y=>join(torus(.0128,.0012,{seg:40,side:8}).rotateX(PI/2).translate(0,y,-.002),
  [0,1,2].map(i=>at(rbox(.0252,.0014,.0022,.0006),{p:[0,y,-.002],r:[0,i*PI/3,0]})));

/* ---------- case ---------- */
/** The round case: wall with a gap for the inlet and one for the plug, and a back with the mouth opening. */
function shell(neckGap,holes=[]){
  const R=.040,r=.037,g=Math.asin(neckGap/R),p=Math.asin(.0058/R);
  const back=new THREE.Shape();back.absarc(0,0,R-.0012,0,TAU,false);
  for(const [x,rad] of [[0,.0125],...holes]){const h=new THREE.Path();h.absarc(x,0,rad,0,TAU,true);back.holes.push(h)}
  return join(arc(r,R,p,PI-g,-.018,.0168),arc(r,R,PI+g,TAU-p,-.018,.0168),
    [-1,1].map(k=>box(-.0402,-.0368,-neckGap-.0002,neckGap+.0002,k>0?.0105:-.0172,k>0?.0166:-.0105)),
    [-1,1].map(k=>box(.0368,.0402,-.006,.006,k>0?.0088:-.0172,k>0?.0166:-.0088)),
    slab(back,.003,.0008,{seg:48}).translate(0,0,-.0168),
    onZ([[.0125,0],[.0148,0],[.0148,.019],[.0125,.019],[.0125,0]],-.0345,48,.0004),
    /* the boss round the plug hole */
    turn([[.0058,.0372],[.0095,.0372],[.0095,.0442],[.0058,.0442],[.0058,.0372]],[0,0,0],48,.0004));
}
const plugShape=(r,hex)=>{
  const socket=new THREE.Path(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*hex,Math.sin(a)*hex)}));
  const head=new THREE.Shape();head.absarc(0,0,r,0,TAU,false);head.holes.push(socket);
  return join(slab(head,.0055,.0007,{seg:40}).rotateY(PI/2).translate(.047,0,0),
    turn([[0,.0362],[.0051,.0362],[.0052,.0428],[.0058,.043],[.0058,.0445],[0,.0445]],[0,0,0],40,.0003),thread(.0372,.042,.0051,.0011,.00035));
};

/* ---------- Abyss: metal case, valve housing, bypass tube ---------- */
/* the valve housing, with the port to the bypass tube in its underside */
const neck=join(
  turn([[.0086,-.056],[.0108,-.056],[.0114,-.053],[.0108,-.050],[.0108,-.0375],[.0068,-.0375],[.0068,-.0495],[.0086,-.0495],[.0086,-.056]],[0,0,0],44,.0003),
  slotted(.0068,.0108,-.0375,-.029,.62),
  turn([[.0068,-.029],[.0108,-.029],[.0108,-.018],[.0027,-.018],[.0027,-.022],[.0068,-.022],[.0068,-.029]],[0,0,0],44,.0003));
const abyssCase=join(shell(.0072,[[-.0285,.0047]]),neck,spokes(-.0405),
  torus(.0405,.0009,{seg:64,side:8}).translate(0,0,-.0115));
const bypassPath=[V(-.0335,0,-.0092),V(-.0295,0,-.0165),V(-.0265,0,-.0235),V(-.020,0,-.028),V(-.0138,0,-.0285)];
const bypassShell=pipe(bypassPath,.0046,.0032,{seg:48,side:20});
const bypassAir=tube([V(-.0335,0,-.0045),...bypassPath],.0022,{seg:36,side:10});
/* Cover in a keyhole shape: a window ring over the diaphragm and a hood over the hose neck. */
const abyssCover=join(
  onZ([[.0235,0],[.0413,0],[.0413,.003],[.036,.0095],[.0265,.0112],[.0235,.008],[.0235,0]],.019,72),
  box(-.057,-.0452,-.0118,.0118,.0142,.0196,.0016),box(-.057,-.038,-.0118,.0118,.0113,.0147,.0012),
  box(-.048,-.0395,-.0072,.0072,.018,.0208,.0009),
  [0,1,2,3,4,5].map(i=>{const a=i/6*TAU+PI/6;return at(rbox(.010,.0036,.0018,.0008),{p:[Math.cos(a)*.0318,Math.sin(a)*.0318,.0293],r:[0,0,a+PI/2]})}),
  at(cyl(.0017,.0026,{seg:14}),{p:[-.0525,0,.021],r:[PI/2,0,0]}));
const abyssButton=join(onZ([[0,.0072],[.018,.006],[.021,.0025],[.021,0],[.0225,0],[.0228,.0035],[.0185,.0075],[0,.009],[0,.0072]],.0238,56),onZ([[0,0],[.0035,0],[.0035,.0125],[0,.0125]],.0188,24));
/* The split ring that holds the cover, open at the top where its screw sits. */
const clampRing=join(arc(.0416,.0436,PI/2+.14,PI/2-.14+TAU,.0149,.0222,.0007),
  [-1,1].map(k=>box(k*.0068-.0022,k*.0068+.0022,.0418,.0498,.0152,.0219,.0009)));
const clampScrew=join(turn([[0,-.0125],[.0031,-.0125],[.0031,-.0092],[0,-.0092]],[0,0,0],24,.0004),turn([[0,-.0095],[.0014,-.0095],[.0014,.0085],[0,.0085]],[0,0,0],16,.0002),
  thread(-.004,.008,.0014,.0009,.0003),box(-.0128,-.0121,-.0026,.0026,-.0005,.0005,.0002)).translate(0,.046,.0186);
/* the exhaust tee under the case, open to both sides */
const tee=(()=>{
  /* a wing on each side: the plates follow the case above and sweep up to the two openings below */
  const lower=[[-.054,-.040],[-.047,-.051],[-.033,-.0585],[-.015,-.0605],[.015,-.0605],[.033,-.0585],[.047,-.051],[.054,-.040]];
  const upper=Array.from({length:15},(_,i)=>{const x=.040-i*.08/14;return [x,-Math.sqrt(.0405**2-x*x*.7)+.0012]});
  const plate=new THREE.Shape([...lower,...upper].map(p=>new THREE.Vector2(...p)));
  const floor=new THREE.Shape([...lower,...lower.slice().reverse().map(([x,y])=>[x*.95,y+.003])].map(p=>new THREE.Vector2(...p)));
  return join([-.019,.013].map(z=>slab(plate,.003,.0008,{seg:8}).translate(0,0,z)),slab(floor,.033,.0008,{seg:8}).translate(0,0,-.003));
})();

/* ---------- Prestige: plastic case, valve insert, spacer ring ---------- */
const socket=turn([[.0103,-.050],[.0128,-.050],[.0128,-.036],[.0103,-.036],[.0103,-.050]],[0,0,0],56,.0004);
const duct=join(box(-.026,.026,-.052,-.039,-.022,-.019,.0012),box(-.026,.026,-.052,-.039,.011,.014,.0012),
  [-1,1].map(s=>box(s*.0245-.0016,s*.0245+.0016,-.052,-.037,-.020,.012,.001)));
const prestigeCase=join(shell(.0103),socket,spokes(-.0405),duct);
const insert=join(
  turn([[.0068,-.0495],[.0101,-.0495],[.0101,-.040],[.0092,-.039],[.0092,-.035],[.0068,-.035],[.0068,-.0495]],[0,0,0],44,.0003),
  slotted(.0068,.0092,-.035,-.029,.62),
  turn([[.0068,-.029],[.0101,-.029],[.0101,-.018],[.0027,-.018],[.0027,-.022],[.0068,-.022],[.0068,-.029]],[0,0,0],44,.0003));
const spacer=join(turn([[.0085,-.0563],[.0128,-.0563],[.0134,-.053],[.0128,-.0498],[.0085,-.0498],[.0085,-.0563]],[0,0,0],56,.0004));
const spacerRing=oring(-.0508,.0093,.0009),plugRing=oring(.0438,.0058,.0009);
const ventilkopp=head;
/* The metal stem of this one carries a flat button inside the plastic cup. */
const stemP=join(shaft,turn([[0,-.0442],[.0038,-.0442],[.0038,-.0428],[0,-.0428]],[0,0,0],32,.0003));
const stemA=join(shaft,head);
const threadRing=join(onZ([[.031,0],[.0428,0],[.043,.006],[.040,.0105],[.0335,.0112],[.031,.008],[.031,0]],.017,72),
  join(Array.from({length:30},(_,i)=>{const a=i/30*TAU;return at(rbox(.0034,.0018,.0075,.0005,1),{p:[0,Math.cos(a)*.0428,Math.sin(a)*.0428],r:[a,0,0]})})).rotateY(-PI/2).translate(0,0,.0215),
  [0,1,2,3].map(i=>{const a=i/4*TAU+PI/4;return at(rbox(.005,.0036,.002,.0007),{p:[Math.cos(a)*.0372,Math.sin(a)*.0372,.0285],r:[0,0,a+PI/2]})}));
const diaRing=join(onZ([[.0335,0],[.0405,0],[.0405,.0022],[.0335,.0022],[.0335,0]],.0187,72,.0003),
  Array.from({length:24},(_,i)=>{const a=i/24*TAU;return at(rbox(.0022,.0026,.0024,.0004,1),{p:[Math.cos(a)*.0352,Math.sin(a)*.0352,.0217],r:[0,0,a]})}));
const prestigeButton=join(onZ([[0,.0092],[.022,.0078],[.0262,.003],[.0265,0],[.028,0],[.0292,.0035],[.022,.0095],[0,.0112],[0,.0092]],.0258,56),onZ([[0,0],[.0035,0],[.0035,.0165],[0,.0165]],.0188,24),
  [-1,0,1].map(i=>box(-.014,.014,i*.007-.0012,i*.007+.0012,.035,.0374,.0008)));
const pinCover=join(box(-.0048,.0048,.0422,.0462,.0195,.0262,.0012),tube([V(0,.0432,.022),V(0,.0372,.022)],.0012,{seg:6,side:10}));
const luke=join(box(-.0228,.0228,-.0548,-.0518,-.0215,.0135,.0012),
  [-1,1].map(s=>box(s*.0215-.0012,s*.0215+.0012,-.053,-.047,-.009,.001,.0006)));
const lukePin=join(tube([V(-.031,-.0495,-.004),V(.029,-.0495,-.004)],.001,{seg:6,side:10}),at(ball(.0022,12),{p:[.0298,-.0495,-.004]}));

const valveNodes=[
  ["Kobling",connector,chrome],["O-ring kobling",connectorRing,black],["Sete",seat,seatMetal],["Setekant",seatLip,chrome],["O-ring sete",seatRing,black],
  ["Gummipute",pad,padRed],["Fjær",spr,steel],["Fjær trykket",sprShort,steel],["Arm",lever,{color:"#e2e9ee",metalness:.8,roughness:.26}],
  ["Skive",washer,nickel],["Låsemutter",nut,{color:"#c3cdd3",metalness:.8,roughness:.3}]
];
const hoseNodes=[["Slange",hoseEnd,dark],["Mutter 1. trinn",endNut,chrome],["O-ring slange",hoseRings,black],["Slangebeskytter",protector,rubber]];
const mouthNodes=[["Munnstykke",mouth,black],["Strips",strap,plastic],["Membran",membrane,rubber],["Membranskive",disc,chrome]];
const airNodes=[["Trykkluft",airIn,air]];

await D.write(out("abyss"),[
  ["Hus",abyssCase,steelCase],["Bypassrør",bypassShell,steelCase],["Luft bypass",bypassAir,air],["Stamme",stemA,chrome],...valveNodes,
  ["Plugg",plugShape(.0082,.0023),chrome],["O-ring plugg",plugRing,black],
  ["Deksel",abyssCover,shellPlastic],["Dusjknapp",abyssButton,plastic],["Klemring",clampRing,chrome],["Klemskrue",clampScrew,steel],
  ["Eksosventil",flap(-.0427),clear],["Eksosdeksel",tee,shellPlastic],...hoseNodes,...mouthNodes,...airNodes
]);
await D.write(out("prestige"),[
  ["Hus",prestigeCase,shellPlastic],["Innsats",insert,{color:"#3b454d",roughness:.5}],["Stamme",stemP,chrome],["Ventilkopp",ventilkopp,{color:"#59646d",roughness:.5}],...valveNodes,
  ["Avstandsring",spacer,{color:"#8d9aa3",roughness:.45}],["O-ring ring",spacerRing,black],["Plugg",plugShape(.0088,.0035),plastic],["O-ring plugg",plugRing,black],
  ["Gjengering",threadRing,shellPlastic],["Membranring",diaRing,white],["Dusjknapp",prestigeButton,plastic],["Pinnedeksel",pinCover,white],
  ["Eksosventil",flap(-.0427),rubber],["Luke",luke,plastic],["Lukepinne",lukePin,chrome],...hoseNodes,...mouthNodes,...airNodes
]);

/* ---------- Calypso / Titan: a square poppet, a venturi knob opposite the hose, a taller front ---------- */
/* The crown holder: like the connector, with a 19 mm hex. */
const holderCal=join(
  turn([[.0045,-.078],[.0072,-.078],[.0072,-.0665],[.0062,-.066],[.0054,-.066],[.0054,-.0525],[.0045,-.052],[.0045,-.078]],[0,0,0],48,.0003),
  thread(-.0772,-.0675,.0072,.0014,.00045),
  hexShape(.011,.0054,.0098,-.0611),
  turn([[.0054,-.0565],[.0084,-.0565],[.0084,-.0548],[.0073,-.0545],[.0073,-.0522],[.0084,-.0519],[.0084,-.050],[.0054,-.050],[.0054,-.0565]],[0,0,0],48,.0002));
const square=(half,hole,x0,x1)=>{
  const s=new THREE.Shape([[-half,-half],[half,-half],[half,half],[-half,half]].map(p=>new THREE.Vector2(...p)));
  if(hole){const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h)}
  return slab(s,x1-x0,.0004,{seg:32}).rotateY(PI/2).translate((x0+x1)/2,0,0);
};
/* The square poppet and its stem are one part. */
const poppetCal=join(shaft,square(.0056,0,-.0442,-.0398),
  square(.0056,.0049,-.0468,-.044));
const caseCal=join(shell(.0103),socket,spokes(-.0405));
const knob=join(turn([[0,.0372],[.0054,.0372],[.0054,.0399],[.0046,.04],[.0046,.0422],[.0054,.0423],[.0054,.045],[0,.045]],[0,0,0],40,.0002),
  turn([[0,.046],[.0105,.046],[.0112,.0475],[.0112,.0535],[.0095,.055],[0,.0553]],[0,0,0],48,.0006),
  bumps(.0505,.0112,14,.0065,.0016,.002),
  box(.046,.054,-.0022,.0022,.0105,.0175,.0012),
  turn([[0,.0448],[.0044,.0448],[.0044,.0462],[0,.0462]],[0,0,0],24,.0001));
const knobRing=oring(.041,.0051,.00085);
const clip=arc(.0046,.009,PI/2+.55,PI/2-.55+TAU,-.00045,.00045,.0001).rotateY(PI/2).translate(.0455,0,0);
const coverCal=join(
  onZ([[.0235,0],[.0413,0],[.0413,.003],[.036,.0085],[.0265,.0102],[.0235,.007],[.0235,0]],.024,72),
  onZ([[.0402,0],[.0418,0],[.0418,.0078],[.0402,.0078],[.0402,0]],.0165,72,.0002),
  [0,1,2].map(i=>{const a=i/3*TAU+PI/2;return at(rbox(.011,.0042,.002,.0008),{p:[Math.cos(a)*.0312,Math.sin(a)*.0312,.0336],r:[0,0,a]})}));
const buttonCal=join(onZ([[0,.0078],[.019,.0064],[.0222,.0025],[.0222,0],[.0235,0],[.0238,.004],[.019,.0082],[0,.0096],[0,.0078]],.0278,56),onZ([[0,0],[.0035,0],[.0035,.0122],[0,.0122]],.0238,24));
const membraneCal=membrane.clone().translate(0,0,.005),discCal=disc.clone().translate(0,0,.005);
const washerCal=onZ([[.0345,0],[.040,0],[.040,.0013],[.0345,.0013],[.0345,0]],.0237,72,.0002);
/* the cam strap round the mouthpiece */
const camStrap=join(strap,box(-.0058,.0058,.0188,.0232,-.0412,-.0352,.0012));

/* ---------- tools ---------- */
/* Working end in the origin, shaft along +X, handle towards -Y. */
const xx=(profile,seg=40)=>aim(lathe(profile,{seg,round:.0006}),[1,0,0],[0,0,0]);
const hexKey=(r,short,long)=>tube([V(0,0,0),V(short*.5,0,0),V(short-r*3,0,0),V(short,-r*3,0),V(short,-long*.5,0),V(short,-long,0)],r,{seg:60,side:6});
const wrench=spanner(.0093,.018,.0062,.085);
/* the maker's tool 125727: a driver for the crown at one end, a wedge for the lever height */
const crownDriver=join(turn([[.0024,-.001],[.0038,-.001],[.0038,.012],[0,.012]],[0,0,0],24,.0002),
  xx([[0,.01],[.0028,.01],[.0028,.052],[.0078,.056],[.0078,.09],[0,.093]]),bumps(.073,.0078,10,.028,.002,.002));
/* the wedge lies across the rim; its underside is 2.5 mm above it */
const wedge=join(box(-.0065,.0065,-.046,.046,0,.0032,.0008),[-1,1].map(k=>box(-.0065,.0065,k*.0416-.0016,k*.0416+.0016,-.0025,.0005,.0004)),
  box(-.0035,.0035,.046,.07,.0004,.0028,.0008));
const pusher=xx([[0,0],[.0021,0],[.0021,.018],[.006,.022],[.006,.06],[0,.062]]);
/* a thin nut driver that reaches the locknut through the plug hole */
const socketDriver=join(turn([[.0032,-.0025],[.0047,-.0025],[.0047,.052],[.0032,.052],[.0032,-.0025]],[0,0,0],32,.0003),
  xx([[0,.05],[.0047,.05],[.0047,.062],[.0085,.066],[.0085,.098],[.006,.102],[0,.103]]),bumps(.082,.0085,10,.028,.002,.002));
/* holds the stem from the inlet side: a thin pin with a cup for the poppet head, on a handle */
const holder=join(xx([[0,0],[.0046,0],[.0046,.006],[.0034,.008],[.0034,.046],[.009,.05],[.009,.084],[.006,.088],[0,.09]]),bumps(.067,.009,12,.026,.002,.002));
const screwdriver=join(at(rbox(.01,.0036,.0007,.0002),{p:[.004,0,0]}),xx([[0,.008],[.0018,.008],[.0018,.058],[.0068,.062],[.0068,.094],[0,.097]]));
const cutter=join([-1,1].map(k=>join(tube([V(0,k*.001,0),V(.018,k*.0045,0),V(.03,0,0),V(.05,-k*.008,0),V(.085,-k*.013,0)],.0028,{seg:30,side:8}),
  tube([V(.05,-k*.008,0),V(.085,-k*.013,0)],.0042,{seg:8,side:10}))),at(cyl(.0042,.008,{seg:16}),{p:[.03,0,0],r:[PI/2,0,0]}));
/* a ring with four lugs for the threaded ring of the Prestige */
const ringKey=join(torus(.0372,.0042,{seg:72,side:10}).rotateY(PI/2).translate(.009,0,0),
  [0,1,2,3].map(i=>{const a=i/4*TAU+PI/4;return at(rbox(.009,.0042,.0042,.001),{p:[.0028,Math.sin(a)*.0372,Math.cos(a)*.0372]})}),
  at(rbox(.009,.082,.017,.0038),{p:[.009,-.08,0]}));
const pick=join(tube([V(0,0,0),V(.006,.0005,0),V(.012,0,0),V(.02,0,0)],.0009,{seg:20,side:8}),xx([[0,.018],[.0042,.018],[.0042,.085],[0,.088]]));

const uPath=[V(0,0,-.064),V(0,-.004,-.086),V(.012,-.02,-.094),V(.022,-.052,-.094),V(.034,-.066,-.094),V(.046,-.052,-.094),V(.046,.005,-.094),V(.046,.03,-.094)];
const column=tube(uPath,.0042,{seg:90,side:12});
const inside=tube([V(.021,-.048,-.094),V(.026,-.06,-.094),V(.034,-.066,-.094),V(.043,-.06,-.094),V(.046,-.048,-.094),V(.046,-.02,-.094)],.0031,{seg:48,side:10});
const scale=join(at(rbox(.018,.075,.003,.001),{p:[.062,-.025,-.096]}),Array.from({length:8},(_,i)=>at(rbox(i%2?.006:.01,.0009,.001,.0003),{p:[.058,-.056+i*.0088,-.094]})));
await D.write(out("calypso"),[
  ["Hus",caseCal,shellPlastic],["Innsats",insert,{color:"#3b454d",roughness:.5}],["Stamme",poppetCal,{color:"#8d9aa3",metalness:.55,roughness:.4}],
  ["Kobling",holderCal,chrome],...valveNodes.filter(node=>!["Kobling","Arm"].includes(node[0])),["Arm",leverCal,{color:"#e2e9ee",metalness:.8,roughness:.26}],
  ["Venturiknott",knob,plastic],["O-ring knott",knobRing,black],["Klips",clip,chrome],
  ["Deksel",coverCal,shellPlastic],["Dusjknapp",buttonCal,plastic],["Membranring",washerCal,white],["Membran",membraneCal,rubber],["Membranskive",discCal,chrome],
  ["Eksosventil",flap(-.0427),rubber],["Eksosdeksel",tee,shellPlastic],...hoseNodes,["Munnstykke",mouth,black],["Klemme",camStrap,plastic],...airNodes
]);
await D.write(out("mares-verktoy"),[
  ["Nøkkel 5,5",spanner(.0031,.0062,.0028,.05),grip],["Nøkkel 17",wrench,tool],["Nøkkel 17 til",wrench,tool],["Nøkkel 14",spanner(.0072,.0145,.0058,.08),tool],["Nøkkel 19",spanner(.0101,.0196,.0066,.092),tool],["Nøkkel 11/16",spanner(.0092,.0178,.0062,.085),tool],
  ["Seteverktøy",crownDriver,grip],["Armkile",wedge,grip],["Utskyver",pusher,grip],["Unbrako 5",hexKey(.0027,.045,.062),tool],["Unbrako 4 mm",hexKey(.0022,.04,.058),tool],["Unbrako 6",hexKey(.0033,.045,.065),tool],
  ["Pipe 5,5",socketDriver,grip],["Fjærverktøy",holder,grip],["Skrutrekker liten",screwdriver,tool],["Sidekutter",cutter,tool],["Ringnøkkel",ringKey,grip],
  ["Plastverktøy",pick,{color:"#e8e2c8",roughness:.6}],
  ["Sugemåler rør",column,glass],["Sugemåler vann",inside,water],["Sugemåler skala",scale,plastic]
]);
const lb=new THREE.Box3().setFromBufferAttribute(lever.getAttribute("position"));
console.log("Arm, midt:",lb.getCenter(V()).toArray().map(v=>v.toFixed(4)).join(" "));
console.log("Arm (Calypso), midt:",new THREE.Box3().setFromBufferAttribute(leverCal.getAttribute("position")).getCenter(V()).toArray().map(v=>v.toFixed(4)).join(" "));
