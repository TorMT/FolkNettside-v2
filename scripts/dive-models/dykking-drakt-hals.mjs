// The neck: shoulders with the opening, a ring plate, a latex seal that is glued, a neoprene seal that
// folds in, and a silicone seal held by a lock ring. node scripts/dive-models/dykking-drakt-hals.mjs
import * as K from "./dykking-drakt-lib.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,shell,turned,MAT,PI,TAU,lerp,smooth}=K;

/* The neck stands on +Y; the opening of the suit is at y=0, the mat below the shoulders. */
const FLOOR=-.092;
const up=g=>g.rotateZ(PI/2);
const round=(profile,thick,extra={})=>up(turned(profile,thick,{nu:44,nv:72,...extra}));
const ann=(r0,r1,y,thick=.0005,{from=0,to=1}={})=>shell(80,4,(u,v)=>{const a=lerp(from,to,u)*TAU,r=lerp(r0,r1,v);return V(Math.sin(a)*r,y,Math.cos(a)*r)},thick);
const fold=(x,a)=>.0032*Math.sin(a*9+x*30)*smooth(-.006,-.04,x)+.0016*Math.sin(a*17-x*90)*smooth(-.01,-.05,x);
const shoulders=up(turned([[-.088,.205],[-.066,.196],[-.038,.162],[-.018,.128],[-.006,.104],[-.002,.085],[-.002,.069]],.0028,{nu:70,nv:120,wave:fold}));
/* Flattened front to back further out, but the opening stays round. */
{const p=shoulders.attributes.position;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i));p.setZ(i,p.getZ(i)*lerp(1,.72,smooth(.1,.2,r)))}shoulders.computeVertexNormals();}
const neckline=ann(.0685,.071,-.002,.004);
const seams=join([-1,1].map(s=>tube([[.071,.0005,.012],[.1,-.004,.018],[.135,-.02,.022],[.165,-.042,.024],[.195,-.075,.024]].map(([x,y,z])=>V(s*x,y+.0012,z*.72)),.0014,{seg:60,side:6})));
const plate=ann(.046,.092,-.0095,.005);
/* Latex: the flange on the suit and the cone round the neck. [height, radius] */
const latex=[[.0022,.097],[.0022,.083],[.0055,.072],[.024,.064],[.048,.0585],[.072,.056],[.086,.0555]];
const cone=round(latex,.0012);
const cuffTo=round([[.0022,.097],[.0022,.083],[.0055,.072],[.024,.064],[.048,.0585],[.0715,.056]],.0012);
const offcut=round([[.0725,.056],[.079,.0557],[.086,.0555]],.0012);
const rAt=h=>h<.048?lerp(.064,.0585,(h-.024)/.024):lerp(.0585,.0555,(h-.048)/.038);
const hoop=(h,r,thick)=>torus(r,thick,{seg:96,side:6}).rotateX(PI/2).translate(0,h,0);
const rings=join([.06,.072,.079].map(h=>hoop(h,rAt(h)+.0011,.0008)));
const marks=join([0,1,2,3].map(i=>{const a=i*PI/2;return at(tube([V(0,.0042,.082),V(0,.0042,.108)],.0013,{seg:6,side:6}),{r:[0,a,0]})}));
const band=(r0,r1,y)=>ann(r0,r1,y,.0004);
/* Neoprene: folded in (main shape), and straight up before it is folded. */
const folded=[[.002,.096],[.003,.078],[.02,.064],[.045,.0605],[.069,.0598],[.0765,.057],[.07,.0535],[.048,.0525],[.026,.053]];
const straight=[[.002,.096],[.003,.078],[.02,.064],[.045,.0605],[.069,.0598],[.082,.0592],[.095,.0586],[.11,.058],[.122,.0576]];
const neo=extra=>[round(folded,.0042,extra),[round(straight,.0042,extra)]];
const [neoFull,neoFullShapes]=neo({}),[neoCut,neoCutShapes]=neo({from:0,to:.5});
const neckForm=up(turned([[-.085,.001],[-.08,.05],[0,.053],[.055,.051],[.095,.052],[.106,.047],[.108,.001]],.001,{nu:50,nv:60}));
const head=join(ball(.055,32).scale(.92,1.12,1).translate(0,.16,.002),ball(.008,14).scale(.8,1.5,1).translate(0,.155,.053));
/* Silicone on a ring system. */
const holder=round([[-.001,.072],[-.001,.101],[.013,.102],[.013,.094],[.0055,.092],[.0055,.082],[.013,.08],[.013,.073],[-.001,.072]],.0018,{nu:60});
const silicone=round([[.0135,.0825],[.0075,.0845],[.0072,.09],[.0135,.0905],[.0175,.083],[.019,.072],[.038,.061],[.065,.056],[.088,.054]],.0013);
const lockRing=hoop(.0095,.0872,.0027);
const press=(()=>{const tip=at(rbox(.012,.012,.006,.0026),{p:[0,.019,.088]}),shaft=tube([V(0,.023,.089),V(0,.042,.105),V(0,.05,.13)],.0042,{seg:30,side:10}),grip=aim(lathe([[0,0],[.008,.003],[.0105,.035],[.0095,.06],[0,.064]],{seg:24,round:.003}),[0,.22,1],[0,.05,.128]);return {tip:join(tip,shaft),grip}})();

const m=K.mat(.5,.4,FLOOR,0,0),brush=K.brush(),roller=K.roller(.026),sand=K.sander(),scis=K.scissors(),clock=K.clock(.03),rag=K.rag(),jar=K.bottle(.022,.08),gt=K.glueTube();
const put=(g,p,r)=>at(g,{p,r});
const brushAt=[0,.004,.09],rollAt=[0,.0032,.09],sandAt=[0,.0006,.088],scisAt=[0,.072,.0575],watch=[.17,FLOOR+.031,.12];

await K.write(K.out("hals"),[
  ["Matte",m.base,MAT.mat],["Rutenett",m.lines,MAT.matLine],
  ["Skuldre",shoulders,MAT.fabric],["Halslinning",neckline,MAT.seam],["Skuldersømmer",seams,MAT.seam],["Plate",plate,MAT.wood],
  ["Mansjett",cone,MAT.latexNew],["Merker",marks,MAT.chalk],["Riller",rings,{color:"#8d96a3",roughness:.25}],["Trimmet mansjett",cuffTo,MAT.latexNew],["Avklipp",offcut,MAT.latexNew],
  ["Matt felt",band(.0705,.099,.0007),{color:"#aab4ba",roughness:.66}],["Lim krage",band(.072,.098,.0012),MAT.glue],["Lim mansjett",band(.072,.097,.001),MAT.glue],["Herdet kant",hoop(.0032,.0975,.0016),MAT.seal],
  ["Pensel bust",put(brush.bristles,brushAt),MAT.bristle],["Pensel holk",put(brush.ferrule,brushAt),MAT.metal],["Pensel skaft",put(brush.handle,brushAt),MAT.wood],
  ["Rull hjul",put(roller.wheel,rollAt),MAT.plasticLight],["Rull gaffel",put(roller.fork,rollAt),MAT.metal],["Rull skaft",put(roller.handle,rollAt),MAT.wood],
  ["Sandpapir",put(sand.paper,sandAt),MAT.paper],["Slipekloss",put(sand.block,sandAt),MAT.wood],
  ["Saks blad",put(scis.steel,scisAt,[0,0,.12]),MAT.metal],["Saks grep",put(scis.grip,scisAt,[0,0,.12]),MAT.orange],
  ["Ur",put(clock.face,watch),MAT.white],["Urmerker",put(clock.marks,watch),MAT.plastic],["Viser",put(clock.hand,watch),MAT.red],
  ["Klut",put(rag,[0,-.001,.085]),MAT.cloth],["Flaske",put(jar.body,[-.19,FLOOR,.14]),MAT.liquid],["Flaskekork",put(jar.cap,[-.19,FLOOR,.14]),MAT.white],
  ["Tube",put(gt.body,[.1,FLOOR+.017,.17],[0,-.3,0]),MAT.white],["Tut",put(gt.nozzle,[.1,FLOOR+.017,.17],[0,-.3,0]),MAT.orange],
  ["Neopren",neoFull,MAT.neoprene,neoFullShapes],["Neopren snitt",neoCut,MAT.neoprene,neoCutShapes],
  ["Halsform",neckForm,{color:"#b98a72",roughness:.62}],["Hode",head,{color:"#b98a72",roughness:.62}],
  ["Halsring",holder,MAT.plasticLight],["Silikonmansjett",silicone,MAT.silicone],["Låsering",lockRing,MAT.orange],["Verktøy",press.tip,MAT.plastic],["Verktøy grep",press.grip,MAT.orange]
]);
