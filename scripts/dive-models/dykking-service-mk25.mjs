// A balanced piston first stage (Scubapro MK25 layout, simplified, own drawing), one node per part,
// assembled and at rest, so the piston is open. The axis lies along x: swivel cap to the left, the seat
// retainer and black end cap to the right, the DIN end downwards from the high pressure chamber.
// Profiles of revolution are [radius, x] and run anticlockwise, so the section view paints only the cuts.
// node scripts/dive-models/dykking-service-mk25.mjs
import * as D from "./deler.mjs";
import {PI,TAU,chrome,steel,black,rubber,brass,turn,oring,disc,spring,thread,red,out,spanner} from "./service-deler.mjs";
import {NodeIO} from "@gltf-transform/core";
import {EXTMeshoptCompression,KHRMeshQuantization} from "@gltf-transform/extensions";
import {MeshoptDecoder,MeshoptEncoder} from "meshoptimizer";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab}=D;
const R=(p,round=.0004,seg=56)=>turn([...p,p[0]],[0,0,0],seg,round);

/* ---------- the body ---------- */
/** A piece of a tube round the x axis, from angle a0 to a1; 90 degrees is up, 0 is towards the back. */
function sector(x0,x1,inner,outer,a0,a1){
  const s=new THREE.Shape();
  s.absarc(0,0,outer,a0*PI/180,a1*PI/180,false);s.absarc(0,0,inner,a1*PI/180,a0*PI/180,true);s.closePath();
  return slab(s,x1-x0,.0004,{seg:40}).rotateY(PI/2).translate((x0+x1)/2,0,0);
}
const HPDIR=[0,.5,-.866];
const body=join(
  R([[.0135,-.006],[.0195,-.006],[.0195,.001],[.022,.001],[.022,.0012],[.0135,.0012]]),
  // Two pillars front and back; the windows above and below let the water in to the spring.
  sector(.001,.0112,.0135,.022,-48,48),sector(.001,.0112,.0135,.022,132,228),
  R([[.0052,.011],[.022,.011],[.022,.0222],[.0068,.0222],[.0068,.014],[.0052,.014]]),
  // Open below, where the air comes in from the DIN end.
  sector(.022,.032,.0075,.022,-74,254),
  R([[.0072,.0318],[.022,.0318],[.022,.047],[.019,.050],[.0118,.050],[.0118,.040],[.0072,.040]]),
  at(lathe([[.0055,-.0318],[.0112,-.0318],[.0112,-.019],[.0055,-.019],[.0055,-.0318]],{seg:48,round:.0006}),{p:[.027,0,0]}),
  aim(lathe([[.0042,0],[.0085,0],[.0085,.0055],[.0042,.0055],[.0042,0]],{seg:32,round:.0006}),HPDIR,[.027,HPDIR[1]*.0195,HPDIR[2]*.0195]),
  thread(-.0055,.0005,.0196,.0016,.0007),
  // The ledge the seat spring stands on.
  R([[.0046,.0316],[.0073,.0316],[.0073,.0324],[.0046,.0324]],.0001,48)
);

/* ---------- cap, swivel and its retainer ---------- */
const cap=join(R([[.0055,-.0545],[.0095,-.0545],[.0095,-.038],[.0205,-.038],[.0225,-.036],[.0225,.002],[.0207,.002],[.0207,-.006],[.019,-.006],[.019,-.032],[.0055,-.032]]),
  [-.030,-.0275,-.025].map(x=>oring(x,.0225,.0005)));
const PORTS=[[0,1,0],[0,-1,0],[0,0,-1],[0,.7,-.714],[0,-.7,-.714]];
const port=(profile,dir,k)=>aim(lathe(profile,{seg:24,round:.0006}),dir,[-.047,dir[1]*k,dir[2]*k]);
const swivel=join(R([[.0097,-.0543],[.025,-.0543],[.027,-.0525],[.027,-.0413],[.025,-.0395],[.0097,-.0395],[.0097,-.044],[.013,-.0445],[.013,-.049],[.0097,-.0495]]),
  PORTS.map(d=>port([[.0036,0],[.0068,0],[.0068,.0048],[.0036,.0048],[.0036,0]],d,.0262)));
const plugOf=d=>port([[0,0],[.0034,0],[.0034,.006],[.0062,.0062],[.0062,.0092],[.0048,.0102],[0,.0102]],d,.025);
// The top plug is a node of its own: the gauge goes into that port.
const topPlug=plugOf(PORTS[0]),plugs=join(PORTS.slice(1).map(plugOf));
const plugRings=join(PORTS.map(d=>aim(torus(.0045,.0009,{seg:24,side:8}).rotateX(PI/2),d,[-.047,d[1]*.0313,d[2]*.0313])));
const swivelRings=join(oring(-.0518,.0097,.0009),oring(-.0418,.0097,.0009));
const swivelWasher=disc(-.0558,-.0545,.0125,.0057);
const retainer=join(R([[.0032,-.0604],[.0112,-.0604],[.012,-.0594],[.012,-.0558],[.0053,-.0558],[.0053,-.040],[.002,-.040],[.002,-.052],[0,-.052],[0,-.0572],[.0032,-.0572]],.0003,40),
  thread(-.047,-.0405,.0053,.0012,.0003));

/* ---------- piston ---------- */
const piston=R([[.0026,-.022],[.0168,-.022],[.0186,-.0214],[.0186,-.0207],[.0166,-.0205],[.0166,-.0185],[.0186,-.0183],
  [.0186,-.0138],[.0174,-.013],[.0042,-.013],[.0042,.0282],[.0033,.030],[.0029,.030],[.0026,.0288]],.0002);
const headRing=oring(-.0195,.0177,.0012);
/* On the stem side of the head, outwards from it: the second O-ring, the black conical bushing, the small light sleeve. */
const stemSideRing=oring(-.012,.0053,.001);
const bushing=R([[.0043,-.011],[.0067,-.011],[.0054,-.0078],[.0043,-.0078]],.0003,40);
const sleeve=R([[.0043,-.0078],[.0052,-.0078],[.0052,-.0058],[.0043,-.0058]],.0002,40);
const mainSpring=spring(-.0113,.0093,.0107,.0016,5);
const water=R([[.0068,-.0096],[.0132,-.0096],[.0132,.0108],[.0068,.0108]],.0004,48);

/* ---------- the stem O-ring stack ---------- */
const washer=R([[.0044,.0141],[.0066,.0141],[.0066,.0155],[.0044,.0155]],.0002,40);
const stemRing=oring(.01715,.0054,.0013);
const ledge=R([[.0044,.0188],[.0066,.0188],[.0066,.022],[.0058,.022],[.0058,.0207],[.0044,.0207]],.0002,40);

/* ---------- seat side ---------- */
const seat=R([[0,.033],[.0038,.033],[.0038,.0353],[.0063,.0353],[.0063,.036],[.005,.0362],[.005,.0375],[.0063,.0377],[.0063,.0425],[0,.0425]],.0003,48);
const seatRing=oring(.03685,.0057,.0009);
const seatSpring=spring(.0329,.0347,.0052,.0008,2.5);
const spacer=join(disc(.0427,.0436,.0069,.0022),disc(.044,.0449,.0069,.0022));
const screw=join(R([[0,.045],[.0062,.045],[.0062,.0532],[.0029,.0532],[.0029,.0488],[0,.0488]],.0003,40),thread(.0455,.0528,.0063,.0014,.0005));
const seatRetainer=join(R([[.0073,.040],[.011,.040],[.011,.050],[.012,.0505],[.012,.0572],[.011,.058],[.0045,.058],[.0045,.0545],[.0073,.0545]],.0003,56),thread(.0405,.049,.011,.0016,.0006));
const endCap=R([[.0125,.0505],[.0165,.0505],[.0165,.0615],[.0145,.064],[0,.064],[0,.0602],[.0125,.0602]],.0008,56);

/* ---------- DIN end, pointing down ---------- */
const down=(profile,seg=48,round=.0005)=>at(lathe([...profile,profile[0]],{seg,round}),{p:[.027,0,0]});
const ringY=(y,r,t)=>torus(r,t,{seg:48,side:10}).rotateX(PI/2).translate(.027,y,0);
const saddle=down([[.0114,-.0352],[.018,-.0352],[.0192,-.033],[.018,-.0318],[.0114,-.0318]]);
const connector=join(down([[.0068,-.0635],[.0105,-.0635],[.0105,-.049],[.0095,-.048],[.0105,-.047],[.0105,-.0352],[.0054,-.0352],[.0054,-.024],[.0028,-.024],[.0028,-.037],[.0068,-.037]]),
  thread(-.063,-.0535,.0105,.0018,.0006).rotateZ(PI/2).translate(.027,0,0));
const wheel=join(down([[.0112,-.052],[.021,-.052],[.022,-.049],[.022,-.0395],[.0195,-.0362],[.0112,-.0362]]),
  Array.from({length:18},(_,i)=>{const a=i/18*TAU;return at(rbox(.0035,.012,.003,.001),{p:[.027+Math.sin(a)*.022,-.044,Math.cos(a)*.022],r:[0,a,0]})}));
const filter=down([[0,-.0505],[.0057,-.0505],[.0057,-.049],[.0047,-.049],[.0032,-.041],[0,-.0392]],32,.0004);
const filterSpring=tube(Array.from({length:97},(_,i)=>{const k=i/96,a=k*4*TAU;return V(.027+Math.cos(a)*.0049,-.0566+k*.0053,Math.sin(a)*.0049)}),.0006,{seg:130,side:8});
const filterRetainer=down([[.0026,-.0632],[.0067,-.0632],[.0067,-.0576],[.0026,-.0576]],32,.0004);
const dinRing=ringY(-.0642,.0086,.0012);
const bodyRing=ringY(-.0336,.0084,.0011);

/* ---------- HP plug ---------- */
const hpPlug=aim(lathe([[0,0],[.004,0],[.004,.0055],[.007,.0057],[.007,.0085],[0,.0095]],{seg:28,round:.0006}),HPDIR,[.027,HPDIR[1]*.0195,HPDIR[2]*.0195]);

/* ---------- tools that are only for this stage ---------- */
/* The insertion tool, in the body: spigot for the washers and the O-ring, a shoulder behind the ledged washer. */
const insertion=R([[0,.0136],[.0036,.0136],[.004,.0145],[.004,.0207],[.0056,.0208],[.0056,.056],[.0075,.058],[.0075,.084],[.006,.086],[0,.086]],.0004,40);
/* The same tool turned round: a thin pin that goes into the hollow stem; its shoulder stays well behind the edge. */
const guide=R([[0,.000],[.0012,.0003],[.0022,.004],[.0022,.036],[.0056,.038],[.0056,.058],[.0075,.060],[.0075,.085],[.006,.087],[0,.087]],.0004,40);
/* Blunt brass pick and the universal tool: working end in the origin, shaft along +x. */
const pick=join(turn([[0,0],[.0011,.0002],[.0015,.0015],[.0015,.05],[0,.05]],[0,0,0],20,.0006),turn([[0,.048],[.0045,.052],[.0045,.095],[.003,.099],[0,.1]],[0,0,0],24,.001));
const universal=spanner(.0231,.0305,.008,.095);

const orange={color:"#ff9f43",roughness:.5},tool={color:"#7f8c95",metalness:.7,roughness:.4},plastic={color:"#272f35",roughness:.55},
  white={color:"#dfe6e9",roughness:.45},seatLook={color:"#b0683c",roughness:.45},greyRing={color:"#3b444b",roughness:.45};
const file=out("mk25");
await D.write(file,[
  ["Hus",body,chrome],["Kappe",cap,chrome],["Svivel",swivel,chrome],["O-ring svivel",swivelRings,greyRing],["Skive svivel",swivelWasher,brass],["Svivelholder",retainer,steel],
  ["Plugger",plugs,chrome],["Plugg topp",topPlug,chrome],["O-ring plugger",plugRings,black],["HP-plugg",hpPlug,chrome],
  ["Stempel",piston,{color:"#c9d3da",metalness:.9,roughness:.22}],["O-ring stempel",headRing,greyRing],["O-ring fôring",stemSideRing,greyRing],["Stammefôring",bushing,black],["Hylse",sleeve,white],["Hovedfjær",mainSpring,steel],
  ["Skive",washer,brass],["O-ring stamme",stemRing,greyRing],["Skive med kant",ledge,white],
  ["Høytrykkssete",seat,seatLook],["O-ring HP-sete",seatRing,greyRing],["Setefjær",seatSpring,steel],["Avstandsskive",spacer,brass],["Justeringsskrue",screw,brass],["Seteholder",seatRetainer,chrome],
  ["Endedeksel",endCap,plastic],
  ["O-ring hus",bodyRing,black],["Sal",saddle,plastic],["DIN-kobling",connector,chrome],["DIN-ratt",wheel,black],["Filter",filter,brass],["Filterfjær",filterSpring,steel],["Filterholder",filterRetainer,steel],["O-ring DIN",dinRing,black],
  ["Vann",water,{color:"#4aa8e0",roughness:.15,opacity:.3}],
  ["Monteringsverktøy",insertion,orange],["Styreverktøy",guide,orange],["Messingpirk",pick,brass],["Universalverktøy",universal,tool],
  /* the faces where a scratch ruins the part */
  ["Knivegg",oring(.02995,.0031,.00048),red],
  ["Flate stempelboring",join(oring(-.0224,.019,.0004),oring(-.0118,.019,.0004)),red],
  ["Flate seteboring",oring(.0388,.0072,.0005),red]
]);

/* The main spring is squeezed when the piston closes: one more shape, the end against the head moved
   the 3 mm the piston travels. Added after writing, as a function of x only, so the vertex order is free. */
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({"meshopt.decoder":MeshoptDecoder,"meshopt.encoder":MeshoptEncoder});
const doc=await io.read(file);
const primitive=doc.getRoot().listNodes().find(node=>node.getName()==="Hovedfjær").getMesh().listPrimitives()[0];
const position=primitive.getAttribute("POSITION"),delta=new Float32Array(position.getCount()*3),p=[];
for(let i=0;i<position.getCount();i++){position.getElement(i,p);delta[i*3]=.003*Math.max(0,Math.min(1,(.0093-p[0])/(.0093+.0113)))}
// Keep the same packing as D.write used.
for(const extension of doc.getRoot().listExtensionsUsed())if(extension.extensionName===EXTMeshoptCompression.EXTENSION_NAME)extension.setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
primitive.addTarget(doc.createPrimitiveTarget().setAttribute("POSITION",doc.createAccessor().setType("VEC3").setArray(delta).setBuffer(doc.getRoot().listBuffers()[0])));
await io.write(file,doc);
const {statSync}=await import("node:fs");
console.log("med fjærform",(statSync(file).size/1024).toFixed(0)+" kB");
