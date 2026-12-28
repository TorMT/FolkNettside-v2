// The Poseidon Cyklon second stage: a straight tube along x with the mouthpiece on its -Z side, the low
// pressure valve with a tilting piston in the -X end, the diaphragm house on the +X end, and the bent rod
// through the tube between them. One node per part, assembled. Own simplified drawing, no marks.
// node scripts/dive-models/dykking-service-cyklon.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,spring,thread,bumps,out,spanner} from "./service-deler.mjs";
import {tool,orange,dark,air,plastic,shell,glass,water,holeTube,plate,slot,clip,xx,driver,awl,pick,grip,column,shellOfRevolution,slotted} from "./service-andre-deler.mjs";
const {THREE,V,join,at,aim,lathe,torus,ball,rbox,tube,slab,warp}=D;
const rod_=(x0,x1,r)=>turn([[0,x0],[r,x0],[r,x1],[0,x1]],[0,0,0],32,.0002);
const along=(profile,seg=48,round=.0004)=>turn(profile,[0,0,0],seg,round);

/* ---------- the tube, part 18, with the stub for the mouthpiece ---------- */
const stub=aim(lathe([[.0100,.0138],[.0120,.0138],[.0120,.030],[.0100,.030],[.0100,.0138]],{seg:48,round:.0004}),[0,0,-1],[0,0,0]);
const mainTube=join(holeTube(-.046,.046,.0145,.0129,[{a:-PI/2,x:0,w:.0196,h:.0196}],{nx:56,na:60}),stub,
  thread(-.045,-.0405,.0145,.0013,.00045),thread(.0405,.0455,.0145,.0013,.00045),
  // the key the valve housing lines up against
  at(rbox(.006,.0018,.0022,.0004),{p:[-.043,.0124,0]}));

/* ---------- the low pressure valve, seen from the hose end ---------- */
// Connecting ring: screws on the tube and holds the flange of the valve housing.
const ring4=join(along([[.0110,-.0555],[.0180,-.0555],[.0185,-.0540],[.0185,-.040],[.0149,-.040],[.0149,-.0460],[.0147,-.0505],[.0110,-.0505],[.0110,-.0555]],64),
  bumps(-.048,.0184,20,.010,.0016,.0028));
const housing=join(
  along([[.0062,-.066],[.0080,-.066],[.0080,-.0505],[.0143,-.0505],[.0143,-.046],[.0100,-.046],[.0100,-.0355],[.0062,-.0355],[.0062,-.066]],56,.0002),
  holeTube(-.0356,-.027,.0100,.0062,[{a:PI,x:-.0312,w:.006,h:.008},{a:PI/2,x:-.0312,w:.006,h:.007},{a:-PI/2,x:-.0312,w:.006,h:.007}],{nx:20,na:56}),
  plate(-.0271,-.0250,.0100,.0032),
  thread(-.065,-.056,.0079,.0012,.0004));
const sleeve13=holeTube(-.0395,-.0075,.0116,.0102,[{a:0,x:-.0165,w:.011,h:.009,square:true},{a:PI*.55,x:-.0385,w:.008,h:.0012,square:true},{a:-PI*.55,x:-.0385,w:.008,h:.0012,square:true}],{nx:44,na:56});
// Seat: a slotted plug with a thin sharp edge towards the piston.
const seat5=join(along([[.0028,-.0635],[.0060,-.0635],[.0060,-.0410],[.0040,-.0404],[.0040,-.0396],[.0028,-.0396],[.0028,-.0635]],48,.00025),
  [-1,1].map(k=>at(rbox(.003,.0034,.0094,.0005),{p:[-.0648,k*.0042,0]})),thread(-.056,-.046,.0060,.001,.0003));
const seatEdge=along([[.0029,-.0397],[.0036,-.0382],[.0041,-.0397],[.0029,-.0397]],64,.0001);
const seatRing=oring(-.0435,.0061,.0007);
const rubberPlate=rod_(-.0381,-.0366,.0046);
const piston=join(along([[.0047,-.0374],[.0058,-.0374],[.0058,-.0340],[.0020,-.0326],[.0016,-.0314],[0,-.0314],[0,-.0366],[.0047,-.0366],[.0047,-.0374]],48,.0002),
  ball(.0026,20).translate(-.0303,0,0));
const flat=(()=>{const s=new THREE.Shape();s.moveTo(-.0246,-.0024);s.lineTo(-.0172,-.0024);s.quadraticCurveTo(-.0158,0,-.0172,.0024);s.lineTo(-.0246,.0024);s.closePath();
  const h=new THREE.Path();h.absarc(-.020,0,.0012,0,TAU,true);s.holes.push(h);return slab(s,.0022,.0004,{seg:16})})();
const stem=join(along([[.0019,-.0322],[.0032,-.0322],[.0032,-.0276],[.0021,-.0272],[.0021,-.0240],[0,-.0240],[0,-.0270],[.0027,-.0290],[.0019,-.0322]],40,.0002),flat);
const valveSpring=spring(-.0336,-.0272,.0043,.0006,4);
// The small U clip through the hole of the piston and the eye of the rod.
const pin=tube([V(-.020,0,-.0030),V(-.020,0,.0030),V(-.020,.0006,.0042),V(-.020,.0030,.0040),V(-.020,.0040,.0024),V(-.020,.0040,-.0026)],.00068,{seg:40,side:8});
// The rod: eye on the pin, up, slanting down across the tube, and up again into the guide of the diaphragm.
const rodPath=[V(-.020,0,.0024),V(-.0172,0,.0022),V(-.0060,.0104,0),V(.0054,0,0),V(.0462,0,0)];
const straight=(a,b,r)=>aim(lathe([[0,0],[r,0],[r,a.distanceTo(b)],[0,a.distanceTo(b)]],{seg:12,round:.0001}),b.clone().sub(a).toArray(),a.toArray());
const operating=join(rodPath.slice(1).map((p,i)=>straight(rodPath[i],p,.0011)),rodPath.slice(1,-1).map(p=>ball(.00115,10).translate(p.x,p.y,p.z)),ball(.0012,10).translate(.0462,0,0),
  torus(.0019,.0008,{seg:24,side:8}).translate(-.020,0,.0024),torus(.0020,.0010,{seg:24,side:8}).translate(-.0060,.0104,0),
  at(rbox(.0024,.0044,.0016,.0004),{p:[.022,-.0026,0]}));
/* ---------- the diaphragm house on the +X end ---------- */
const O_TUBE1=oring(-.0428,.0147,.0009),O_TUBE2=oring(.0428,.0147,.0009);
const lockSmall=clip(.0418,.0182,.0009,.55,PI/2);
// Exhalation cover: a wide cup round the neck side of the house, slotted, with ribs on the outside.
const backSlots=slotted(8,.5,.14),skirtSlots=slotted(12,.3,.1);
const exhaustCover=join(
  shellOfRevolution([[.0180,.0441],[.0230,.0438],[.0300,.0441],[.0350,.0450],[.0374,.0466],[.0379,.0480]],.0015,(r,a)=>r>.0215&&r<.0338&&backSlots(a),{na:104}),
  holeTube(.0478,.0575,.0386,.0372,Array.from({length:12},(_,i)=>({a:i/12*TAU+.26,x:.0522,w:.0062,h:.008,square:true})),{nx:10,na:96}),
  along([[.0172,.0432],[.0194,.0432],[.0194,.0454],[.0172,.0454],[.0172,.0432]],64,.0003),
  Array.from({length:12},(_,i)=>{const a=i/12*TAU;return at(rbox(.0128,.0018,.0016,.0005),{p:[.0513,Math.cos(a)*.0391,Math.sin(a)*.0391],r:[a,0,0]})}));
const exhaustDisc=along([[.0180,.0487],[.0318,.0487],[.0318,.0499],[.0180,.0499],[.0180,.0487]],72,.0003);
const house=join(
  along([[.0147,.0300],[.0172,.0300],[.0172,.0500],[.0147,.0500],[.0147,.0300]],64,.0003),
  plate(.0500,.0530,.0362,.0147,{ring:.0252,count:8,size:.0046}),
  along([[.0336,.0525],[.0366,.0525],[.0366,.0700],[.0352,.0712],[.0352,.0640],[.0336,.0628],[.0336,.0525]],80,.0004));
const membrane=join(along([[0,.0626],[.0110,.0626],[.0125,.0636],[.0220,.0636],[.0255,.0622],[.0290,.0636],[.0325,.0632],[.0332,.0610],[.0350,.0610],[.0350,.0656],[.0290,.0652],[.0255,.0638],[.0220,.0652],[0,.0652]],80,.0003),
  along([[.0016,.0405],[.0028,.0405],[.0030,.0560],[.0052,.0628],[.0016,.0628],[.0016,.0405]],32,.0003));
// Front cover: a shallow dome with four long slots and the purge button in the middle.
const longSlots=slotted(4,1.15,.2);
const front=join(
  shellOfRevolution([[.0123,.0764],[.0175,.0757],[.0240,.0737],[.0290,.0712],[.0314,.0688],[.0320,.0660]],.0017,(r,a)=>r>.0165&&r<.0278&&longSlots(a),{na:104,per:6}),
  along([[.0122,.0752],[.0138,.0752],[.0138,.0773],[.0122,.0773],[.0122,.0752]],56,.0003));
const lockBig=clip(.0665,.0340,.0009,.4,-PI/2);
// The button stands in the opening of the dome; its collar under the dome holds it there.
const button=join(along([[0,.0760],[.0108,.0760],[.0112,.0778],[.0094,.0796],[.0060,.0806],[0,.0810]],56,.0006),
  along([[.0016,.0652],[.0030,.0652],[.0030,.0762],[0,.0762],[0,.0668],[.0016,.0668],[.0016,.0652]],32,.0002),
  along([[.0028,.0726],[.0134,.0726],[.0134,.0744],[.0028,.0744],[.0028,.0726]],48,.0003));
/* ---------- mouthpiece and hose ---------- */
const lips=(()=>{const s=new THREE.Shape();s.absellipse(0,0,.030,.0165,0,TAU);const h=new THREE.Path();h.absellipse(0,0,.0125,.0072,0,TAU,true);s.holes.push(h);return slab(s,.003,.001,{seg:28})})();
const mouth=join(aim(lathe([[.0121,.0225],[.0142,.0225],[.0138,.0410],[.0121,.0410],[.0121,.0225]],{seg:48,round:.0004}),[0,0,-1],[0,0,0]),
  warp(at(lips,{p:[0,0,-.0420]}),p=>{p.z+=p.x*p.x*6}),[-1,1].map(s=>at(rbox(.008,.0036,.012,.0016),{p:[s*.0165,0,-.048]})));
const strap=join(torus(.0143,.0011,{seg:56,side:8}).translate(0,0,-.0265),at(rbox(.005,.0038,.0042,.001),{p:[.0143,0,-.0265]}));
const hexNut=(x0,x1,R,hole)=>{const s=new THREE.Shape(Array.from({length:6},(_,i)=>{const a=i/6*TAU;return new THREE.Vector2(Math.cos(a)*R,Math.sin(a)*R)}));
  const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h);return slab(s,x1-x0,.0006,{seg:24}).rotateY(PI/2).translate((x0+x1)/2,0,0)};
const nut=hexNut(-.0765,-.0665,.0112,.0082);
const hose=join(
  along([[.0028,-.0810],[.0090,-.0810],[.0096,-.0760],[.0082,-.0755],[.0082,-.0720],[.0048,-.0720],[.0048,-.0640],[.0028,-.0640],[.0028,-.0810]],40,.0003),
  tube([V(-.081,0,0),V(-.096,0,0),V(-.113,-.007,0),V(-.128,-.028,0),V(-.136,-.056,0)],.0064,{seg:36,side:10}),bumps(-.079,.009,6,.007,.0018,.0055));
const hoseRing=oring(-.0668,.0051,.00075);
const airIn=join(rod_(-.0805,-.0398,.0022));

await D.write(out("cyklon"),[
  ["Rør",mainTube,chrome],["Koblingsring",ring4,{color:"#8f9ea8",metalness:.7,roughness:.36}],["Ventilhus",housing,{color:"#9aa9b3",metalness:.75,roughness:.34}],
  ["Ejektorhylse",sleeve13,brass],["Ventilsete",seat5,brass],["Setekant",seatEdge,{color:"#e2e9ee",metalness:.8,roughness:.24}],["O-ring sete",seatRing,black],
  ["Gummiplate",rubberPlate,{color:"#a7452f",roughness:.55}],["Stempel",piston,{color:"#dbe3e8",metalness:.8,roughness:.3}],["Stempelstang",stem,{color:"#c3ced5",metalness:.8,roughness:.32}],
  ["Fjær",valveSpring,steel],["Låsepinne",pin,orange],["Stang",operating,{color:"#e8eef0",metalness:.85,roughness:.22}],
  ["Låsering liten",lockSmall,chrome],["Eksosdeksel",exhaustCover,black],["Eksosmembran",exhaustDisc,rubber],["Membranhus",house,shell],
  ["Membran",membrane,{color:"#3a4249",roughness:.55}],["Frontdeksel",front,black],["Låsering stor",lockBig,chrome],["Dusjknapp",button,plastic],
  ["Munnstykke",mouth,black],["Strips",strap,plastic],["Slange",hose,dark],["Slangemutter",nut,dark],
  ["O-ring slange",hoseRing,black],["O-ring rør inn",O_TUBE1,black],["O-ring rør ut",O_TUBE2,black],
  ["Trykkluft",airIn,air]
]);

/* ---------- tools ---------- */
const spring35=driver(.0035,.075),small=driver(.0028,.045),wide=driver(.0085,.05);
// Drift in a block: it stands against the piston while the housing is pushed down over the spring.
const drift=xx([[0,0],[.0040,.0004],[.0040,.030],[0,.030]],24);
const block=at(rbox(.014,.040,.040,.004),{p:[.037,0,0]});
// The tool that presses the big locking ring home: a ring as large as the lock, and a handle.
const press=join(xx([[.0318,0],[.0344,0],[.0344,.018],[.0318,.018],[.0318,0]],72),at(rbox(.006,.070,.012,.002),{p:[.021,0,0]}),grip(.023,.010,.045));
await D.write(out("cyklon-verktoy"),[
  ["Fastnøkkel 17",spanner(.0099,.0185,.0046,.085),tool],["Skrutrekker liten",small,tool],["Skrutrekker 8,5",wide,tool],["Skrutrekker 3,5",spring35,tool],
  ["Syl",awl(.05),tool],["O-ringkrok",pick(),orange],["Dor",drift,tool],["Dorkloss",block,plastic],["Presseverktøy",press,tool],...column(-.054)
]);
