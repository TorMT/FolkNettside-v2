// The Aqualung Legend first stage of the service guide, one node per part: overbalanced diaphragm with a dry
// chamber, removable crown, high pressure seat with a blue face, anti-extrusion washer in the plug.
// Simplified own drawing; ports and body are not to scale.
// node scripts/dive-models/dykking-service-legend.mjs
import * as S from "./service-rega-deler.mjs";
const {D,THREE,join,at,turn,disc,ring,spring,thread,oring,tube,V,rbox,slab,chrome,steel,black,rubber,brass,red,orange,blue,white}=S;
const PI=Math.PI,TAU=PI*2;

const b=S.body(S.flatBody(.0205,.0068));
const core=S.diaphragmCore(),tool=S.seatTool(.0033);
/** A round sleeve with a six-sided hole, `flat` from the middle to each face of the hole. */
const socket=(x0,x1,r,flat)=>{
  const shape=new THREE.Shape();shape.absarc(0,0,r,0,TAU,false);
  const R=flat/Math.cos(PI/6),hole=new THREE.Path(Array.from({length:7},(_,i)=>new THREE.Vector2(Math.cos(-i/6*TAU)*R,Math.sin(-i/6*TAU)*R)));
  shape.holes.push(hole);
  return slab(shape,x1-x0,.0006,{seg:48}).rotateY(PI/2).translate((x0+x1)/2,0,0);
};

/* The dry chamber: flats for the 32 mm spanner, a thread inside for the adjusting screw and one outside for the cap. */
const chamber=join(turn([[.0118,-.040],[.0142,-.040],[.0142,-.022],[.0216,-.022],[.0216,-.0142],[.0235,-.014],[.0235,-.0046],[.022,-.0046],[.022,-.0058],[.0188,-.0058],[.0188,-.0096],[.0133,-.0096],[.0118,-.012],[.0118,-.040]],[0,0,0],72,.0003),
  S.hexSleeve(-.040,-.022,.016,.014),thread(-.0215,-.0146,.0217,.0015,.0005),thread(-.039,-.030,.0116,.0014,.0004));
/* The cap: a skirt, three spokes that let the water in, and the 8 mm socket in the middle. */
const cap=join(turn([[.0221,-.0145],[.0262,-.0145],[.0262,-.050],[.024,-.053],[.019,-.053],[.019,-.0497],[.0221,-.0485],[.0221,-.0145]],[0,0,0],72,.0007),
  socket(-.053,-.0495,.009,.0048),[0,1,2].map(i=>{const a=i/3*TAU;return at(rbox(.0032,.011,.004,.001),{p:[-.0512,Math.cos(a)*.0138,Math.sin(a)*.0138],r:[a,0,0]})}),
  S.bumps(-.033,.0262,16,.02,.0016,.0032));
/* Washer 21: hollow towards the O-ring. */
const backup=turn([[.0029,.0403],[.0032,.0414],[.0036,.0422],[.0041,.0425],[.0046,.0422],[.005,.0414],[.0053,.0403],[.0053,.0444],[.0029,.0444],[.0029,.0403]],[0,0,0],48,.00008);
const ribbed=join(ring(-.0422,-.0403,.0122,.0212),[.0145,.0172,.0198].map(r=>oring(-.0423,r,.0005)));

await D.write(S.out("legend"),[
  ["Hette",cap,chrome],["Sekundærmembran",turn([[0,-.048],[.012,-.0482],[.016,-.0464],[.0214,-.0464],[.0214,-.0426],[.0196,-.0426],[.0196,-.0444],[.015,-.0444],[.012,-.0462],[0,-.046]],[0,0,0],72,.0004),rubber],
  ["Stempel",join(disc(-.046,-.0433,.0105),disc(-.0433,-.029,.0036)),white],["Ribbeskive",ribbed,black],
  ["Avstandsring",socket(-.040,-.0222,.0212,.0163),black],["Justeringsskrue",join(socket(-.040,-.029,.0112,.0047),thread(-.0395,-.0295,.0111,.0014,.0004)),brass],
  ["Fjærskive",disc(-.029,-.0268,.0102),steel],["Hovedfjær",spring(-.025,-.0112,.0083,.0018,4),steel],
  ["Fjærpute",join(disc(-.0092,-.0052,.0125),disc(-.0122,-.0092,.0056)),brass],["Tørrkammer",chamber,chrome],["Underlagsskive",ring(-.0058,-.0047,.0189,.022),white],
  ["Membran",core.membrane,rubber],["Pinnestøtte",disc(-.0036,-.0012,.0062),steel],["Stift",disc(-.0012,.0207,.0016),steel],
  ["Hus",b.shell,chrome],["Plugger",b.plugs,chrome],["O-ring plugger",b.plugRings,black],["Høytrykksluft",b.hp,orange],["Mellomtrykksluft",b.mp,blue],
  ["Gummihus",ring(.0362,.0402,.0198,.0255),black],
  ["Sete",S.seat.body(),brass],["O-ring sete",S.seat.ring(),black],["HP-sete",S.poppet.body(),brass],["Blå flate",S.poppet.face(),{color:"#2f8fe0",roughness:.4}],
  ["Ventilfjær",S.poppet.spring(),steel],["Plugg",S.balance(),chrome],["Stoppskive",backup,white],["O-ring i plugg",S.insideRing(),black],["O-ring plugg",oring(.0368,.0079,.001),black],
  ["DIN-kobling",S.din.connector(),chrome],["DIN-ratt",S.din.wheel(),black],["O-ring DIN",S.din.outer(),black],["O-ring kobling",S.din.inner(),black],["Filter",core.filter,brass],
  ["Flate setekant",S.seat.edge(),red],["Flate membrankant",S.rim(),red],
  ["Seteverktøy",tool.rod,S.toolSteel],["Seteverktøy spiss",tool.tip,white],["Nøkkel 32",S.flatSpanner(.016),S.toolSteel]
]);
