// The balanced second stages of the service guides, one node per part, assembled: the valve lies along x
// with the hose towards -X, the front faces +Z and the mouthpiece -Z. Apeks XL4, on this axis from the
// hose end: inlet fitting in its wide shroud, metal seat, the soft seat in the hollow shuttle, the spring
// between the shuttle and the wide head of the spring carrier, the adjuster sleeve and the micro screw,
// all in the spindle body; opposite, the venturi lever. Atomic: the floating orifice on its wave washer,
// the poppet with its soft seat, the spring, the balance chamber, the spring pad and the knob, in the
// inlet tube with the lever; the little depth valve (AFC) behind the mouthpiece. Own simplified drawing, no marks.
// node scripts/dive-models/service-andre-balansert.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,turn,oring,spring,thread,bumps,out,spanner} from "./service-deler.mjs";
import {tool,grip,plastic,dark,air,seatMetal,padRed,white,shellPlastic,onZ,arc,pipe,slotted,box,hexShape,rod,hoseEnd,endNut,hoseRings,protector,
  membrane,disc,mouth,strap,flap,spokes,shell,xx,hexKey,gaugeNodes} from "./service-andre-felles.mjs";
const {THREE,V,join,at,cyl,torus,rbox,tube,slab}=D;

const metal={color:"#8d9aa3",metalness:.6,roughness:.4},bright={color:"#e2e9ee",metalness:.8,roughness:.26},insertPlastic={color:"#3b454d",roughness:.5},
  brassy={color:"#a9a28c",metalness:.7,roughness:.38};
const yz=(r,n,x0,x1,w,turnBy=0)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU+turnBy;return at(rbox(x1-x0,w,w,w*.3,1),{p:[(x0+x1)/2,Math.cos(a)*r,Math.sin(a)*r],r:[a,0,0]})});

/* ---------- front, the same on both ---------- */
/* a wing on each side of the exhaust valve */
const tee=(wide=1)=>{
  const lower=[[-.054,-.040],[-.047,-.051],[-.033,-.0585],[-.015,-.0605],[.015,-.0605],[.033,-.0585],[.047,-.051],[.054,-.040]].map(([x,y])=>[x*wide,y]);
  const upper=Array.from({length:15},(_,i)=>{const x=.040-i*.08/14;return [x,-Math.sqrt(.0405**2-x*x*.7)+.0012]});
  const plate=new THREE.Shape([...lower,...upper].map(p=>new THREE.Vector2(...p)));
  const floor=new THREE.Shape([...lower,...lower.slice().reverse().map(([x,y])=>[x*.95,y+.003])].map(p=>new THREE.Vector2(...p)));
  return join([-.019,.013].map(z=>slab(plate,.003,.0008,{seg:8}).translate(0,0,z)),slab(floor,.033,.0008,{seg:8}).translate(0,0,-.003));
};

/* ---------- Apeks XL4 ---------- */
/* The inlet fitting: male thread for the hose, a shoulder the shroud holds, the seat inside. */
const fitting=join(
  turn([[.0045,-.078],[.0072,-.078],[.0072,-.0665],[.0064,-.066],[.0064,-.0575],[.0092,-.057],[.0092,-.0535],[.0078,-.053],[.0078,-.044],[.0046,-.044],[.0046,-.052],[.0045,-.052],[.0045,-.078]],[0,0,0],48,.0003),
  thread(-.0772,-.0675,.0072,.0014,.00045),thread(-.0505,-.0445,.0078,.0011,.00035));
const fittingRing=oring(-.0522,.0083,.0009);
/* The wide hex ring over it, with the thread that goes into the case. */
const shroud=join(hexShape(.0136,.0096,.0125,-.0536),
  turn([[.0068,-.0605],[.0112,-.0605],[.0112,-.0596],[.0096,-.0596],[.0096,-.0575],[.0068,-.0575],[.0068,-.0605]],[0,0,0],48,.0002),
  turn([[.0096,-.0475],[.0108,-.0475],[.0108,-.040],[.0096,-.040],[.0096,-.0475]],[0,0,0],56,.0003),thread(-.047,-.041,.0108,.0011,.0004));
const seat=join(
  turn([[.0029,-.0635],[.0042,-.0635],[.0042,-.0525],[.0036,-.0505],[.0024,-.0505],[.0018,-.057],[.0029,-.058],[.0029,-.0635]],[0,0,0],36,.0002),
  thread(-.062,-.0555,.0042,.0009,.0003));
const seatLip=turn([[.0021,-.0506],[.0035,-.0506],[.0031,-.0497],[.0024,-.0497],[.0021,-.0506]],[0,0,0],48,.00015);
const seatRing=oring(-.0538,.0045,.0007);
/* The soft seat: a ring with a hole, so the air goes on into the shuttle. */
const mpSeat=turn([[.0015,-.0497],[.0045,-.0497],[.0047,-.0493],[.0047,-.0452],[.0015,-.0452],[.0015,-.0497]],[0,0,0],48,.0002);
const shuttle=join(
  turn([[.0048,-.0492],[.0058,-.0492],[.0058,-.028],[.0072,-.028],[.0072,-.026],[.0034,-.026],[.0034,-.042],[.0014,-.042],[.0014,-.0452],[.0048,-.0452],[.0048,-.0492]],[0,0,0],56,.0002));
const shuttleRing=oring(-.0346,.0027,.00072);
const carrier=turn([[0,-.0362],[.0033,-.0362],[.0033,-.0355],[.0024,-.0353],[.0024,-.0339],[.0033,-.0337],[.0033,-.032],[.0017,-.0314],[.0017,-.008],[.0058,-.008],[.0058,-.0048],[0,-.0048]],[0,0,0],40,.0002);
const spr=spring(-.026,-.008,.0046,.00062,7),sprShort=spring(-.024,-.008,.0046,.00062,7);
const sleeve=join(
  turn([[.0037,-.0048],[.0074,-.0048],[.0074,.004],[.0037,.004],[.0037,-.0048]],[0,0,0],48,.0003),
  [-1,1].map(k=>box(-.014,-.0046,k*.0067-.0007,k*.0067+.0007,-.0013,.0013,.0003)));
const screwHex=(()=>{const h=new THREE.Path(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*.00145,Math.sin(a)*.00145)}));
  const s=new THREE.Shape();s.absarc(0,0,.0034,0,TAU,false);s.holes.push(h);return slab(s,.0045,.0002,{seg:24}).rotateY(PI/2).translate(.0042,0,0)})();
const microScrew=join(turn([[0,-.0046],[.0034,-.0046],[.0034,.0022],[0,.0022]],[0,0,0],32,.0002),screwHex,thread(-.0035,.003,.0034,.0008,.00025));
/* The spindle body: the tube the valve sits in, open underneath where the air leaves, with a fin down. */
const spindle=join(
  turn([[.0062,-.0505],[.0098,-.0505],[.0098,-.045],[.0062,-.045],[.0062,-.0505]],[0,0,0],48,.0003),
  slotted(.0075,.0098,-.045,-.034,.75),
  turn([[.0075,-.034],[.0098,-.034],[.0098,.006],[.0075,.006],[.0075,-.034]],[0,0,0],48,.0003),
  box(-.03,-.008,-.0012,.0012,-.012,-.0096,.0004));
const leverX=join(
  [-1,1].map(k=>join(box(-.0296,-.028,k*.0067-.0008,k*.0067+.0008,-.0098,.009,.0004),
    tube([V(-.0288,k*.0067,.008),V(-.028,k*.0066,.0118),V(-.0248,k*.006,.0135),V(-.021,k*.0055,.0139)],.0009,{seg:20,side:10}))),
  box(-.022,.011,-.0066,.0066,.0132,.0147,.0006));
/* The venturi lever opposite the hose: a shaft with its O-ring, a thumb grip outside and a vane inside. */
const venturi=join(turn([[0,.0355],[.0053,.0355],[.0053,.0397],[.0044,.0399],[.0044,.0421],[.0053,.0423],[.0053,.045],[0,.045]],[0,0,0],40,.0002),
  turn([[0,.045],[.0102,.045],[.0108,.0462],[.0108,.0485],[.0095,.0495],[0,.0497]],[0,0,0],48,.0005),
  box(.0455,.0495,-.0036,.0036,-.021,-.008,.0014),
  box(.027,.036,-.0009,.0009,-.0072,.0072,.0004));
const venturiRing=oring(.041,.005,.00082);
const socketX=turn([[.0109,-.050],[.0134,-.050],[.0134,-.036],[.0109,-.036],[.0109,-.050]],[0,0,0],56,.0004);
const caseX=join(shell(.0109),socketX,spokes(-.0405));
const frictionRing=onZ([[.034,0],[.040,0],[.040,.0007],[.034,.0007],[.034,0]],.0187,72,.0002);
const lockRing=join(onZ([[.0368,0],[.0394,0],[.0394,.0028],[.0368,.0028],[.0368,0]],.0196,72,.0003),
  [0,1,2].map(i=>arc(.0322,.037,i/3*TAU+.28,(i+1)/3*TAU-.28,.0196,.0214,.0003)));
const purgeSpring=join(onZ([[.0272,0],[.0312,0],[.0312,.0016],[.0272,.0016],[.0272,0]],.0216,72,.0002),
  [0,1,2].map(i=>{const a=i/3*TAU+PI/2;return tube([V(Math.cos(a)*.029,Math.sin(a)*.029,.0228),V(Math.cos(a)*.018,Math.sin(a)*.018,.027),V(Math.cos(a)*.008,Math.sin(a)*.008,.0282)],.0015,{seg:14,side:8})}),
  onZ([[.006,0],[.0095,0],[.0095,.0018],[.006,.0018],[.006,0]],.0272,32,.0002));
const button=join(onZ([[0,.0072],[.018,.0062],[.0245,.0032],[.0262,0],[.028,0],[.0282,.002],[.0255,.0052],[.018,.0086],[0,.0096],[0,.0072]],.0272,64),
  onZ([[0,0],[.0034,0],[.0034,.006],[0,.006]],.0285,24,.0003));
const clampRing=join(onZ([[.0418,0],[.0438,0],[.0438,.0105],[.0408,.0136],[.0268,.0146],[.0268,.0126],[.0405,.0108],[.0418,.009],[.0418,0]],.0182,80,.0004),
  [0,1,2].map(i=>{const a=i/3*TAU+PI/2;return at(rbox(.012,.0042,.0046,.001),{p:[Math.cos(a)*.0444,Math.sin(a)*.0444,.022],r:[0,0,a+PI/2]})}));
const airIn=join(rod(-.0835,-.066,.0033),rod(-.066,-.0575,.0027),rod(-.0575,-.0497,.0017),rod(-.0497,-.042,.0012));
const airBack=rod(-.042,-.0364,.003);

const hoseNodes=[["Slange",hoseEnd,dark],["Mutter 1. trinn",endNut,chrome],["O-ring slange",hoseRings,black],["Slangebeskytter",protector,rubber]];
const faceNodes=[["Membran",membrane,rubber],["Membranskive",disc,insertPlastic]];
await D.write(out("xl4"),[
  ["Hus",caseX,shellPlastic],["Spindelhus",spindle,insertPlastic],["Kobling",fitting,chrome],["O-ring kobling",fittingRing,black],["Mansjett",shroud,brassy],
  ["Sete",seat,seatMetal],["Setekant",seatLip,chrome],["O-ring sete",seatRing,black],["MP-sete",mpSeat,padRed],["Skyttel",shuttle,metal],["O-ring skyttel",shuttleRing,black],
  ["Fjær",spr,steel],["Fjær trykket",sprShort,steel],["Fjærholder",carrier,chrome],["Justerhylse",sleeve,white],["Mikroskrue",microScrew,brassy],["Arm",leverX,bright],
  ["Venturiarm",venturi,plastic],["O-ring venturi",venturiRing,black],
  ["Friksjonsring",frictionRing,white],["Låsering",lockRing,plastic],["Dusjfjær",purgeSpring,dark],["Dusjknapp",button,insertPlastic],["Klemring",clampRing,shellPlastic],
  ["Eksosventil",flap(-.0427),rubber],["Eksosdeksel",tee(1.1),shellPlastic],...faceNodes,["Munnstykke",mouth,black],["Klips",strap,plastic],...hoseNodes,
  ["Trykkluft",airIn,air],["Balanseluft",airBack,air]
]);

/* ---------- Atomic ---------- */
/* The inlet tube: a male end for the hose, open underneath where the air leaves, square at the knob end. */
const square=(half,hole,x0,x1)=>{
  const s=new THREE.Shape([[-half,-half],[half,-half],[half,half],[-half,half]].map(p=>new THREE.Vector2(...p)));
  if(hole){const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h)}
  return slab(s,x1-x0,.0004,{seg:32}).rotateY(PI/2).translate((x0+x1)/2,0,0);
};
const inletTube=join(
  turn([[.0046,-.078],[.0072,-.078],[.0072,-.0665],[.0064,-.066],[.0064,-.046],[.0098,-.0455],[.0098,-.045],[.0046,-.045],[.0046,-.078]],[0,0,0],48,.0002),
  thread(-.0772,-.0675,.0072,.0014,.00045),thread(-.059,-.048,.0064,.001,.0003),
  slotted(.0076,.0098,-.045,-.034,.75),
  turn([[.0076,-.034],[.0098,-.034],[.0098,.024],[.0076,.024],[.0076,-.034]],[0,0,0],48,.0003),
  square(.0085,.0076,.024,.036));
const jamNut=join(hexShape(.0112,.0068,.0058,-.0505));
const orifice=join(turn([[.0018,-.0602],[.0036,-.0602],[.0036,-.0562],[.003,-.056],[.003,-.0546],[.0036,-.0544],[.0036,-.0515],[.0031,-.0497],[.0022,-.0497],[.0018,-.052],[.0018,-.0602]],[0,0,0],48,.0002));
const orificeRing=oring(-.0553,.0038,.00068);
/* a thin washer pressed into three waves */
const waveWasher=D.warp(turn([[.0026,-.0614],[.0043,-.0614],[.0043,-.0608],[.0026,-.0608],[.0026,-.0614]],[0,0,0],60,.0001),p=>{p.x+=.0005*Math.sin(3*Math.atan2(p.z,p.y))});
const orificeSleeve=join(turn([[.0024,-.0652],[.0043,-.0652],[.0043,-.0622],[.0024,-.0622],[.0024,-.0652]],[0,0,0],36,.0002),thread(-.065,-.0624,.0043,.0008,.00025));
const poppet=turn([[.0048,-.0492],[.0058,-.0492],[.0058,-.042],[.0044,-.0415],[.0044,-.028],[.0072,-.028],[.0072,-.026],[.0033,-.026],[.0033,-.0182],[.0022,-.018],[.0022,-.0162],[.0033,-.016],[.0033,-.0125],[.0012,-.0125],[.0012,-.0452],[.0048,-.0452],[.0048,-.0492]],[0,0,0],56,.0002);
const softSeat=turn([[.0014,-.0497],[.0045,-.0497],[.0047,-.0493],[.0047,-.0452],[.0014,-.0452],[.0014,-.0497]],[0,0,0],48,.0002);
const poppetRing=oring(-.0171,.0027,.0007);
const atomSpring=spring(-.026,-.012,.0055,.00062,6),atomShort=spring(-.024,-.012,.0055,.00062,6);
const chamber=join(
  turn([[.0035,-.0205],[.0046,-.0205],[.0046,-.012],[.0072,-.012],[.0072,-.0095],[.006,-.0095],[.006,.0018],[0,.0018],[0,-.004],[.0035,-.0045],[.0035,-.0205]],[0,0,0],56,.0002));
/* the sleeve the lever turns on */
const leverSleeve=tube([V(-.0288,-.0082,-.0104),V(-.0288,.0082,-.0104)],.0019,{seg:4,side:14});
const hexHole=(r,out,x0,x1)=>{const h=new THREE.Path(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r)}));
  const s=new THREE.Shape();s.absarc(0,0,out,0,TAU,false);s.holes.push(h);return slab(s,x1-x0,.0002,{seg:24}).rotateY(PI/2).translate((x0+x1)/2,0,0)};
const springPad=join(turn([[0,.0018],[.0064,.0018],[.0064,.0042],[0,.0042]],[0,0,0],40,.0002),hexHole(.0016,.0064,.004,.0085),thread(.0022,.0078,.0064,.0009,.00028));
const knobStem=join(turn([[0,.0095],[.0028,.0095],[.0028,.0365],[.0048,.037],[.0048,.0455],[.0032,.046],[.0032,.056],[0,.056]],[0,0,0],36,.0002));
const knobRetainer=join(turn([[.005,.0362],[.0092,.0362],[.0092,.0442],[.007,.0448],[.005,.0448],[.005,.0362]],[0,0,0],48,.0003),thread(.0368,.0436,.0092,.001,.0003));
const atomKnob=join(turn([[.0034,.046],[.0112,.046],[.0128,.048],[.0128,.0575],[.011,.0595],[0,.06],[0,.0565],[.0034,.0562],[.0034,.046]],[0,0,0],64,.0006),bumps(.053,.0128,18,.009,.0018,.0022));
/* the depth valve behind the mouthpiece: a cover, a small diaphragm and its plunger */
const AFC=.0275;
const afcCover=join(onZ([[.0062,0],[.0105,0],[.0105,.0045],[.009,.0062],[.0062,.0062],[.0062,.0045],[.0075,.0038],[.0075,.001],[.0062,0]],-.0232,48,.0004)).translate(AFC,0,0);
const afcSkin=onZ([[0,0],[.0072,0],[.0072,.0009],[0,.0009]],-.0194,40,.0002).translate(AFC,0,0);
const plunger=join(onZ([[0,0],[.0019,0],[.0019,.0105],[.0034,.011],[.0034,.0125],[0,.0128]],-.0185,28,.0002)).translate(AFC,0,0);
const caseA=join(shell(.0109,[[AFC,.0036]]),socketX,spokes(-.0405));
/* front: the retaining ring, the thrust washer under it, the cover with the purge and the ring round it */
const holdRing=join(onZ([[.0352,0],[.0396,0],[.0396,.0042],[.0352,.0042],[.0352,0]],.0194,72,.0003),thread(0,.0001,.001,.001,0));
const thrust=onZ([[.0345,0],[.0398,0],[.0398,.0007],[.0345,.0007],[.0345,0]],.0186,72,.0002);
const frontCover=join(onZ([[0,.0118],[.012,.0112],[.0165,.0078],[.02,.008],[.033,.0062],[.0404,.0014],[.0404,0],[.042,0],[.042,.0024],[.034,.0082],[.02,.01],[.015,.0128],[0,.014],[0,.0118]],.0226,72,.0004),
  [-1,0,1].map(i=>box(-.014,.014,i*.006-.0011,i*.006+.0011,.0358,.0377,.0007)));
const coverRing=join(onZ([[.0422,0],[.0448,0],[.0448,.0062],[.043,.0082],[.041,.0082],[.041,.0064],[.0422,.0055],[.0422,0]],.0196,80,.0004));
await D.write(out("atomic"),[
  ["Hus",caseA,shellPlastic],["Innløpsrør",inletTube,{color:"#c3cdd3",metalness:.8,roughness:.3}],["Kontramutter",jamNut,brassy],
  ["Dysehylse",orificeSleeve,brassy],["Bølgeskive",waveWasher,bright],["Dyse",orifice,seatMetal],["O-ring dyse",orificeRing,black],
  ["Poppetsete",softSeat,padRed],["Poppet",poppet,metal],["O-ring poppet",poppetRing,black],["Fjær",atomSpring,steel],["Fjær trykket",atomShort,steel],
  ["Balansekammer",chamber,white],["Arm",leverX,bright],["Armhylse",leverSleeve,plastic],
  ["Fjærpute",springPad,brassy],["Rattstamme",knobStem,chrome],["Rattholder",knobRetainer,plastic],["Justerratt",atomKnob,plastic],
  ["AFC deksel",afcCover,plastic],["AFC membran",afcSkin,rubber],["Stempel",plunger,chrome],
  ...faceNodes,["Trykkskive",thrust,white],["Holdering",holdRing,plastic],["Frontdeksel",frontCover,insertPlastic],["Pyntering",coverRing,shellPlastic],
  ["Eksosventil",flap(-.0427),rubber],["Eksosdeksel",tee(1.05),shellPlastic],["Munnstykke",mouth,black],["Strips",strap,plastic],...hoseNodes,
  ["Trykkluft",join(rod(-.0835,-.066,.0033),rod(-.066,-.052,.0016),rod(-.052,-.012,.001)),air],["Balanseluft",rod(-.0125,-.0045,.0031),air]
]);

/* ---------- tools ---------- */
/* Working end in the origin, shaft along +X, handle towards -Y. */
const handle=(x,r=.0085)=>join(xx([[0,x],[r,x+.003],[r,x+.033],[r*.7,x+.036],[0,x+.037]]),bumps(x+.018,r,10,.026,.002,.002));
/* a disc with three pegs and a grip, for the slotted locking ring */
const ringTool=join(xx([[0,.006],[.040,.006],[.040,.011],[0,.011]],64),
  [0,1,2].map(i=>{const a=i/3*TAU+PI/3;return at(rbox(.0075,.0062,.0062,.0016),{p:[.0032,Math.cos(a)*.0345,Math.sin(a)*.0345]})}),at(rbox(.01,.048,.016,.004),{p:[.0085,-.062,0]}));
const flatPusher=join(at(rbox(.02,.0022,.009,.0008),{p:[.01,0,0]}),xx([[0,.018],[.003,.018],[.003,.045],[0,.045]]),handle(.043));
const spindleTool=join(xx([[0,-.004],[.00125,-.004],[.00125,0],[.0046,0],[.0046,.055],[0,.055]],24),handle(.054,.009));
/* the inline hex: sits between the hose and the fitting and reaches the seat */
const inline=join(tube([V(0,0,0),V(.018,0,0)],.0019,{seg:4,side:6}),xx([[0,.016],[.0095,.017],[.0095,.05],[.006,.052],[0,.052]]),
  xx([[0,.05],[.0155,.05],[.0155,.058],[0,.058]]),bumps(.054,.0155,18,.0075,.0022,.0022),tube([V(.034,0,0),V(.034,-.022,0),V(.04,-.034,0),V(.056,-.046,0)],.0055,{seg:24,side:12}));
/* a bar across the rim with a step in the middle that reaches down to the lever; underside at z=0 */
const leverGauge=join(box(-.0065,.0065,-.047,.047,0,.0032,.0008),box(-.0065,.0065,-.009,.009,-.0021,.0004,.0004),box(-.0035,.0035,.047,.072,.0004,.0028,.0008));
await D.write(out("balansert-verktoy"),[
  ["Nøkkel 13/16",spanner(.0108,.0208,.007,.095),tool],["Nøkkel 11/16",spanner(.0092,.0178,.0062,.085),tool],
  ["Ringverktøy",ringTool,grip],["Venturiverktøy",flatPusher,grip],["Spindelverktøy",spindleTool,grip],
  ["Unbrako 5",hexKey(.0027,.045,.062),tool],["Unbrako 2,5",hexKey(.00135,.035,.05),tool],["Sekskant i linje",inline,grip],["Armmåler",leverGauge,grip],
  ["AFC-nøkkel",join(xx([[0,.006],[.012,.006],[.012,.016],[0,.016]]),[-1,1].map(k=>at(rbox(.0075,.002,.002,.0006),{p:[.003,k*.0086,0]})),handle(.015)),grip],
  ["Frontklemme",join(arc(.0455,.05,.5,TAU-.5,-.004,.004,.0015),box(.028,.075,.018,.026,-.004,.004,.0015),box(.028,.075,-.026,-.018,-.004,.004,.0015)),grip],
  ["T-verktøy",join(tube([V(0,0,0),V(.06,0,0)],.0024,{seg:4,side:10}),tube([V(.06,-.02,0),V(.06,.02,0)],.0045,{seg:4,side:14})),grip],
  ["Blyant",join(xx([[0,0],[.0008,.0005],[.0028,.011],[.0028,.085],[0,.086]],6)),{color:"#c9963f",roughness:.7}],
  ["Unbrako 1/8",hexKey(.00155,.04,.05),tool],
  ["Sidekutter",join([-1,1].map(k=>join(tube([V(0,k*.001,0),V(.018,k*.0045,0),V(.03,0,0),V(.05,-k*.008,0),V(.085,-k*.013,0)],.0028,{seg:30,side:8}),
    tube([V(.05,-k*.008,0),V(.085,-k*.013,0)],.0042,{seg:8,side:10}))),at(cyl(.0042,.008,{seg:16}),{p:[.03,0,0],r:[PI/2,0,0]})),tool],
  ...gaugeNodes
]);
const centre=g=>new THREE.Box3().setFromBufferAttribute(g.getAttribute("position")).getCenter(V()).toArray().map(v=>v.toFixed(4)).join(" ");
console.log("Arm, midt:",centre(leverX));
