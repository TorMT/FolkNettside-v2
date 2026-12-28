// The Scubapro MK17 first stage of the service guide, one node per part: balanced diaphragm with a dry
// ambient chamber under a silicone diaphragm, removable orifice, balance chamber with its bushing.
// Simplified own drawing; ports and body are not to scale.
// node scripts/dive-models/dykking-service-mk17.mjs
import * as S from "./service-rega-deler.mjs";
const {D,THREE,V,join,at,turn,disc,ring,spring,thread,oring,lathe,cyl,torus,tube,rbox,slab,aim,chrome,steel,black,rubber,brass,red,orange,blue,white}=S;
const PI=Math.PI,TAU=PI*2;

const b=S.body(S.roundBody([[.0212,-.003],[.022,-.001],[.022,.0075],[.0208,.009],[.0208,.0115],[.022,.013],[.022,.033],[.0195,.036],[.017,.040]]));
const core=S.diaphragmCore(),tool=S.seatTool(.0033);
const socket=(x0,x1,r,flat)=>{
  const shape=new THREE.Shape();shape.absarc(0,0,r,0,TAU,false);
  const R=flat/Math.cos(PI/6);shape.holes.push(new THREE.Path(Array.from({length:7},(_,i)=>new THREE.Vector2(Math.cos(-i/6*TAU)*R,Math.sin(-i/6*TAU)*R))));
  return slab(shape,x1-x0,.0005,{seg:48}).rotateY(PI/2).translate((x0+x1)/2,0,0);
};
/* The dry ambient chamber: a recess for the silicone diaphragm outwards, flats for the 32 mm spanner, and the
   face that clamps the main diaphragm. */
const chamber=join(turn([[.0122,-.0418],[.0222,-.0418],[.0222,-.048],[.0246,-.048],[.0248,-.031],[.0142,-.030],[.0142,-.018],[.0235,-.016],[.0235,-.0046],[.022,-.0046],[.022,-.0062],[.0188,-.0062],[.0188,-.0096],[.0133,-.0096],[.0122,-.012],[.0122,-.0418]],[0,0,0],72,.0003),
  S.hexSleeve(-.030,-.018,.016,.014),thread(-.040,-.030,.012,.0014,.0004));
const retainer=join(ring(-.048,-.0455,.0168,.0219),S.bumps(-.0481,.0193,4,.0012,.003,.003),thread(-.0478,-.0458,.0218,.0012,.0004));
const silicone=turn([[0,-.0436],[.011,-.0436],[.015,-.0452],[.0178,-.044],[.022,-.0443],[.022,-.042],[.0178,-.042],[.015,-.0436],[.011,-.0418],[0,-.0418]],[0,0,0],72,.0003);
/* The DIN end: retainer for the filter, its spring, and the filter with its tip towards the cylinder valve. */
const down=(profile,y,seg=32)=>at(lathe(profile,{seg,round:.0005}),{p:[.018,y,0]});
const filterHolder=down([[.0022,-.0605],[.0064,-.0605],[.0064,-.0558],[.0022,-.0558],[.0022,-.0605]],0);
const filterSpring=spring(-.0555,-.0462,.0054,.0006,4).rotateZ(PI/2).translate(.018,0,0);
const filter=join(down([[0,-.013],[.0045,-.010],[.0062,0],[0,0]],-.037,24),S.ringY(-.0372,.0064,.0007));
const saddle=down([[.0103,-.033],[.019,-.033],[.019,-.031],[.0165,-.030],[.0103,-.030],[.0103,-.033]],0,56);
const protector=down([[0,-.072],[.012,-.072],[.014,-.07],[.014,-.0605],[.0121,-.0605],[.0121,-.0632],[0,-.0632]],0,40);
/* The universal tool: two pins into the retaining ring. */
const universal=join([-1,1].map(k=>aim(cyl(.0014,.007,{seg:12}),[1,0,0],[.0035,k*.0193,0])),
  at(rbox(.006,.046,.009,.0022),{p:[.01,0,0]}),at(rbox(.006,.085,.011,.0025),{p:[.01,-.064,0]}));

await D.write(S.out("mk17"),[
  ["Støtfanger membranside",ring(-.0145,-.0062,.0237,.0278),black],["Støtfanger pluggside",ring(.0355,.0402,.0208,.0258),black],
  ["Låsering",retainer,chrome],["Skive",ring(-.0455,-.0443,.016,.0215),white],["Silikonmembran",silicone,{color:"#8fa3ae",roughness:.5}],
  ["Overføringsstykke",join(disc(-.0418,-.0388,.009),disc(-.0388,-.029,.0031)),black],
  ["Justeringsskrue",join(socket(-.037,-.029,.0116,.0037),thread(-.0366,-.0294,.0115,.0014,.0004)),brass],
  ["Nylonskive",disc(-.029,-.027,.0105),white],["Hovedfjær",spring(-.025,-.0112,.0083,.0018,4),steel],["Tørrkammer",chamber,chrome],
  ["Membranskive",join(disc(-.0092,-.0052,.0125),disc(-.0122,-.0092,.0056)),brass],
  ["Underlagsskiver",join(ring(-.0062,-.0055,.0189,.022),ring(-.00543,-.0047,.0189,.022)),white],
  ["Membran",core.membrane,rubber],["Trykkskive",disc(-.0036,-.0024,.0126),steel],["Innlegg",disc(-.0024,-.001,.0062),brass],["Stift",disc(-.001,.0207,.0016),steel],
  ["Hus",b.shell,chrome],["Plugger",b.plugs,chrome],["O-ring plugger",b.plugRings,black],["Høytrykksluft",b.hp,orange],["Mellomtrykksluft",b.mp,blue],
  ["Dyse",S.seat.body(),brass],["O-ring dyse",S.seat.ring(),black],["HP-ventil",S.poppet.body(),steel],["Ventilflate",S.poppet.face(),rubber],
  ["Føring",ring(.0229,.0243,.0049,.0075),white],["Avstandsring",ring(.0251,.0261,.003,.0062),brass],["Ventilfjær",spring(.0267,.0332,.0047,.0008,4),steel],
  ["Sentreringsskive",ring(.0381,.0391,.003,.0052),brass],["O-ring balanse",S.insideRing(),black],["Bøssing",ring(.0423,.0448,.0029,.0052),white],
  ["Balansekammer",S.balance(),chrome],["O-ring kammer",join(oring(.0368,.0079,.001),oring(.0405,.0105,.0012)),black],
  ["Filterholder",filterHolder,brass],["Filterfjær",filterSpring,steel],["Filter",filter,brass],
  ["DIN-kobling",S.din.connector(),chrome],["DIN-ratt",S.din.wheel(),black],["Sal",saddle,chrome],["O-ring DIN",S.din.outer(),black],["O-ring kobling",S.din.inner(),black],
  ["Beskyttelseshette",protector,black],
  ["Flate dysekant",S.seat.edge(),red],["Flate membrankant",S.rim(),red],
  ["Dyseverktøy",tool.rod,S.toolSteel],["Dyseverktøy spiss",tool.tip,white],["Nøkkel 32",S.flatSpanner(.016),S.toolSteel],["Universalverktøy",universal,S.toolSteel]
]);
