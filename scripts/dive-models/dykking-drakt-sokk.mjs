// The lower leg on the bench: the sock, a boot, a knee pad, and what is glued on them.
// The leg lies along +X with the toes up. node scripts/dive-models/dykking-drakt-sokk.mjs
import * as K from "./dykking-drakt-lib.mjs";
import {solid,cone,smin} from "./sdf.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,shell,sleeve,MAT,PI,TAU,lerp,clamp,smooth}=K;

const FLOOR=-.078;
const fold=(x,a)=>smooth(-.03,-.07,x)*(.0058*Math.sin((x+.015*Math.sin(a*2+1))*105)**2*(.55+.45*Math.sin(a*3+x*27))+.0017*Math.sin(a*5+x*70));
/* The knee lies flatter, so the pad has something to sit on. */
const knee=x=>Math.exp(-(((x+.185)/.055)**2));
const legR=(x,a)=>lerp(.05,.066,smooth(-.01,-.28,x))+.006*knee(x)+fold(x,a)*(1-knee(x)*.85*smooth(.2,.8,Math.cos(a)));
const leg=sleeve(-.32,.004,legR,.0026,{nu:110,nv:72});
const foot=(g=0)=>(x,y,z)=>smin(cone([-.004,0,0],[.058,0,0],.05+g,.047+g)(x,y,z),
  smin(cone([.058,0,0],[.07,.052,0],.047+g,.041+g)(x,y,z),cone([.07,.052,0],[.076,.112,0],.041+g,.031+g)(x,y,z),.02),.018);
const reach=g=>(x,a)=>{const f=foot(g);let r=.02;while(r<.12&&f(x,Math.cos(a)*r,Math.sin(a)*r)<0)r+=.0002;return r};
const open=(f,x0)=>(x,y,z)=>Math.max(f(x,y,z),x0-x);
const sock=solid(open(foot(),-.004),[-.02,-.07,-.07],[.13,.16,.07],.004,.0006);
const cuffSeam=torus(.0512,.0019,{seg:96,side:8}).rotateY(PI/2).translate(-.002,0,0);
/* The seam round the sole of the sock. */
const onSock=(p,dir)=>{const f=foot();let q=V(...p),d=V(...dir).normalize(),t=.09;for(;t>0;t-=.0006){const s=q.clone().addScaledVector(d,t);if(f(s.x,s.y,s.z)<0)break}return q.clone().addScaledVector(d,t+.0012)};
const seamPts=Array.from({length:40},(_,i)=>{const a=lerp(-.15,1.1,i/39)*PI;return onSock([.064,lerp(.002,.1,i/39),0],[.15,0,1])});
const sockSeam=tube(seamPts,.0016,{seg:80,side:8});
const bead=tube(seamPts.map(p=>p.clone().add(V(0,0,.001))),.0032,{seg:80,side:8});
/* The boot over the sock, with its sole on the side the foot rests on in the water. */
const bootFoot=solid(open(foot(.0085),.016),[-.01,-.08,-.08],[.14,.17,.08],.0042,.0007);
const collarRing=torus(.0575,.0042,{seg:96,side:10}).rotateY(PI/2).translate(.018,0,0);
const sole=join(at(rbox(.017,.17,.076,.008),{p:[.121,.035,0],r:[0,0,.05]}),Array.from({length:9},(_,i)=>at(rbox(.006,.008,.066,.0024),{p:[.131-.0009*i,-.035+i*.017,0],r:[0,0,.05]})));
const bootR=reach(.0085);
const laces=join([0,1,2].map(i=>tube(Array.from({length:21},(_,k)=>{const a=lerp(-1,1,k/20),x=.026+i*.011+Math.abs(k-10)*.0006,r=bootR(x,a)+.0022;return V(x,Math.cos(a)*r,Math.sin(a)*r)}),.0028,{seg:40,side:8})));
const gap=tube([V(.111,-.035,.034),V(.111,.0,.038),V(.11,.035,.037)],.0026,{seg:30,side:8});
const soleGlue=tube([V(.1125,-.04,.033),V(.1125,.0,.037),V(.1115,.04,.036)],.0034,{seg:30,side:8});
const strap=join([-.012,.062].map(y=>{const pts=Array.from({length:49},(_,i)=>{const a=i/48*TAU;return V(.078+Math.cos(a)*.056,y,Math.sin(a)*.052)});return tube(pts,.0038,{seg:96,side:8})}));

/* A patch that follows a surface of revolution round the X axis: centre x, angle a (0 is up). */
const patch=(xc,w,ac,span,lift,thick,{round=3,edge=0,radius=legR,nu=40,nv=36}={})=>shell(nu,nv,(u,v)=>{
  const s=u*2-1,t=v*2-1,k=1/Math.pow(Math.pow(Math.abs(s),round*2)+Math.pow(Math.abs(t),round*2)||1,1/(round*2)),m=Math.max(Math.abs(s),Math.abs(t)),f=m?k*m/Math.hypot(s,t)*Math.hypot(s,t)/Math.max(m,1e-6):1;
  const x=xc+s*Math.min(1,f)*w/2,a=ac+t*Math.min(1,f)*span/2,r=radius(x,a)+lift+edge*smooth(.1,1,s);
  return V(x,Math.cos(a)*r,Math.sin(a)*r)},thick);
const plainR=(x,a)=>lerp(.05,.066,smooth(-.01,-.28,x))+.006*knee(x);
const PAD={radius:plainR,round:2.4};
const pad=patch(-.185,.105,0,1.75,.0058,.0042,PAD),padUp=patch(-.185,.105,0,1.75,.0058,.0042,{...PAD,edge:.026});
const padRidge=join([-1,0,1].map(i=>patch(-.185+i*.024,.011,0,1.3,.0092,.003,{...PAD,round:4,nu:12})));
const padRidgeUp=join([-1,0,1].map(i=>patch(-.185+i*.024,.011,0,1.3,.0092,.003,{radius:(x,a)=>plainR(x,a)+.026*smooth(.1,1,(x+.185)/.0525),round:4,nu:12})));
const kneeGlue=patch(-.162,.048,0,1.6,.0033,.0006,PAD);
const outline=join([-1,1].flatMap(s=>[tube(Array.from({length:20},(_,i)=>{const x=lerp(-.242,-.128,i/19),a=s*.98,r=plainR(x,a)+.0034;return V(x,Math.cos(a)*r,Math.sin(a)*r)}),.001,{seg:40,side:5}),
  tube(Array.from({length:20},(_,i)=>{const x=-.185+s*.058,a=lerp(-.98,.98,i/19),r=plainR(x,a)+.0034;return V(x,Math.cos(a)*r,Math.sin(a)*r)}),.001,{seg:40,side:5})]));

/* The hole on top of the ankle and its patch. */
const HX=.015,sockR=reach(0);
const hole=torus(.0045,.0012,{seg:28,side:6}).rotateX(PI/2).translate(HX,sockR(HX,0)+.0008,0);
const sockMatt=patch(HX,.034,0,.84,.0016,.0004,{radius:sockR,round:1.4});
const sockGlue=patch(HX,.031,0,.76,.0021,.0006,{radius:sockR,round:1.4});
const sockPatch=patch(HX,.028,0,.68,.0034,.0016,{radius:sockR,round:1.2});
const drop=(x,y,z,s)=>lathe([[0,-.006],[.0046,-.004],[.0058,0],[.0028,.0055],[0,.012]],{seg:20,round:.002}).scale(s,s,s).translate(x,y,z);
const drops=join(drop(HX,.066,0,1),drop(HX+.008,.082,.004,.8),drop(HX-.006,.096,-.003,.65));
const water=join([.0,.03,.06].map(x=>join(tube([V(-.07+x*0-.0,.13,0),V(-.035,.1,0),V(-.012,.052,0)].map(p=>p.clone().add(V(x*.25,0,(x-.03)*.6))),.0028,{seg:30,side:8}))));

const m=K.mat(.6,.3,FLOOR,-.09,0),brush=K.brush(),roller=K.roller(.03),sand=K.sander(),gt=K.glueTube(),rag=K.rag(),jar=K.bottle(.022,.08),clock=K.clock(.03);
const put=(g,p,r)=>at(g,{p,r});
const top=sockR(HX,0)+.004,kneeTop=plainR(-.185,0)+.0035;
const brushAt=[HX,top,0],rollAt=[HX,top+.001,0],sandAt=[HX,top-.001,0];
const rest=x=>join(at(rbox(.022,.024,.09,.009),{p:[x,FLOOR+.012,0]}),[-1,1].map(s=>at(rbox(.02,.022,.018,.008),{p:[x,FLOOR+.03,s*.037]})));
const weight=join(at(rbox(.075,.028,.055,.006),{p:[-.162,kneeTop+.02,0]}),at(torus(.014,.004,{seg:36}),{p:[-.162,kneeTop+.036,0]}));

await K.write(K.out("sokk"),[
  ["Matte",m.base,MAT.mat],["Rutenett",m.lines,MAT.matLine],["Støtte",[rest(-.29),rest(-.06)],MAT.plasticLight],
  ["Bein",leg,MAT.fabric],["Sokk",sock,MAT.neoprene],["Sokkekant",cuffSeam,MAT.seam],["Sokkesøm",sockSeam,MAT.seam],["Sømlim",bead,MAT.glue],
  ["Hull",hole,MAT.red],["Dråper",drops,MAT.blue],["Vann",water,MAT.water],["Matt felt",sockMatt,{color:"#aab4ba",roughness:.66}],["Lim",sockGlue,MAT.glue],["Lapp",sockPatch,MAT.fabricDark],
  ["Støvel",bootFoot,MAT.fabricDark],["Støvelkant",collarRing,MAT.tape],["Såle",sole,MAT.tape],["Lisser",laces,MAT.cloth],["Glipe",gap,MAT.wet],["Sålelim",soleGlue,MAT.glue],["Strikk",strap,MAT.orange],
  ["Knebeskytter",pad,MAT.tape,[padUp]],["Knerifler",padRidge,MAT.plasticLight,[padRidgeUp]],["Knelim",kneeGlue,MAT.glue],["Omriss",outline,MAT.chalk],["Vekt",weight,MAT.steel],
  ["Pensel bust",put(brush.bristles,brushAt),MAT.bristle],["Pensel holk",put(brush.ferrule,brushAt),MAT.metal],["Pensel skaft",put(brush.handle,brushAt),MAT.wood],
  ["Rull hjul",put(roller.wheel,rollAt),MAT.plasticLight],["Rull gaffel",put(roller.fork,rollAt),MAT.metal],["Rull skaft",put(roller.handle,rollAt),MAT.wood],
  ["Sandpapir",put(sand.paper,sandAt),MAT.paper],["Slipekloss",put(sand.block,sandAt),MAT.wood],["Klut",put(rag,[HX,top-.008,0]),MAT.cloth],
  ["Flaske",put(jar.body,[-.1,FLOOR,.11]),MAT.liquid],["Flaskekork",put(jar.cap,[-.1,FLOOR,.11]),MAT.white],
  ["Tube",put(gt.body,[.03,FLOOR+.017,.11],[0,-.2,0]),MAT.white],["Tut",put(gt.nozzle,[.03,FLOOR+.017,.11],[0,-.2,0]),MAT.orange],
  ["Ur",put(clock.face,[.14,FLOOR+.031,.09]),MAT.white],["Urmerker",put(clock.marks,[.14,FLOOR+.031,.09]),MAT.plastic],["Viser",put(clock.hand,[.14,FLOOR+.031,.09]),MAT.red]
]);
