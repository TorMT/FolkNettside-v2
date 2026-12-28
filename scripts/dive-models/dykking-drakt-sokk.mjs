// The lower leg on the bench: the sock, a boot, a knee pad, and what is glued on them.
// The leg lies along +X with the toes up. node scripts/dive-models/dykking-drakt-sokk.mjs
import * as K from "./dykking-drakt-lib.mjs";
import {solid,cone,smin} from "./sdf.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,shell,sleeve,clean,MAT,PI,TAU,lerp,clamp,smooth}=K;

const FLOOR=-.078;
const fold=(x,a)=>smooth(-.03,-.07,x)*(.0058*Math.sin((x+.015*Math.sin(a*2+1))*105)**2*(.55+.45*Math.sin(a*3+x*27))+.0017*Math.sin(a*5+x*70));
/* The knee lies flatter, so the pad has something to sit on. */
const knee=x=>Math.exp(-(((x+.185)/.055)**2));
const under=(x,a)=>(1-smooth(.064,.092,Math.abs(x+.185)))*(1-smooth(1.0,1.35,Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))));
const legR=(x,a)=>lerp(.05,.066,smooth(-.01,-.28,x))+.006*knee(x)+fold(x,a)*(1-under(x,a));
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
/* A dry suit boot over the sock: shaft, heel, instep and a round toe box, on a sole that follows the
   foot. The toes point +Y and the sole faces +X. */
const SOLE=.118,THICK=.011,MID=.058;
const footline=(y,z)=>smin(cone([0,-.022,0],[0,.04,0],.043,.035)(0,y,z),smin(cone([0,.04,0],[0,.108,0],.035,.049)(0,y,z),cone([0,.108,0],[0,.136,0],.049,.035)(0,y,z),.012),.012);
const upper=(x,y,z)=>{
  let d=cone([0,0,0],[.07,0,0],.0585,.057)(x,y,z);
  d=smin(d,cone([.076,-.012,0],[.098,-.016,0],.047,.043)(x,y,z),.018);
  d=smin(d,cone([.07,.012,0],[.084,.082,0],.049,.041)(x,y,z),.02);
  d=smin(d,cone([.09,.082,0],[.094,.133,0],.043,.033)(x,y,z),.018);
  d=smin(d,Math.max(footline(y,z)+.003,.098-x,x-SOLE),.014);
  return Math.max(d,x-SOLE,-.004-x);
};
const bootFoot=solid(upper,[-.012,-.09,-.08],[.135,.19,.08],.003,.00014);
const foxing=solid((x,y,z)=>Math.max(upper(x,y,z)-.0022,.101-x,x-SOLE-.001),[.09,-.09,-.08],[.135,.19,.08],.0024,.00014);
/* A bead along the upper edge of the rubber band hides where it is cut. */
const beadEdge=tube(Array.from({length:145},(_,i)=>{const a=i/144*TAU,c=Math.cos(a),q=Math.sin(a);let r=.12;while(r>.005&&upper(.102,.04+c*r,q*r)>.0022)r-=.0002;return V(.102,.04+c*r,q*r)}),.0021,{seg:288,side:8});
const collarRing=torus(.0592,.0042,{seg:96,side:10}).rotateY(PI/2).translate(-.001,0,0);
/* The rim of the sole seen from below, as points (y,z), and its half width at y. */
const rim=(grow,n=120)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);let r=0;while(r<.14&&footline(MID+c*r,s*r)<grow)r+=.0003;return [MID+c*r,s*r]});
const widthAt=(y,grow=0)=>{let z=0;while(z<.08&&footline(y,z)<grow)z+=.0003;return z};
/* Extruded along +X from x0. */
const flat=(pts,x0,depth,bevel)=>{const shape=new THREE.Shape(pts.map(([y,z])=>new THREE.Vector2(y,z)));
  const g=K.slab(shape,depth,bevel,{seg:3}).applyMatrix4(new THREE.Matrix4().makeBasis(V(0,1,0),V(0,0,1),V(1,0,0)));
  g.computeBoundingBox();return g.translate(x0-g.boundingBox.min.x,0,0)};
const plate=flat(rim(.0035),SOLE,THICK,.0022);
const lugs=[[-.04,1],[-.022,1],[-.004,1],[.07,0],[.088,0],[.106,0],[.124,0],[.14,0]].map(([y,heel])=>{const w=widthAt(y)-.006;
  return at(rbox(heel?.0065:.0045,.0085,w*2,.002),{p:[SOLE+THICK+(heel?.0022:.0012),y,0]})});
const sole=join(plate,lugs);
/* Where the glue has let go: the sole bends away from the boot along the inner side of the ball. */
const bump=y=>Math.exp(-(((y-.075)/.04)**2));
const pried=g=>{const c=g.clone(),p=c.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.0085*bump(p.getY(i))*smooth(.008,.045,p.getZ(i)));c.computeVertexNormals();return c};
const along=(y0,y1,dx,r,seg=60)=>tube(Array.from({length:30},(_,i)=>{const y=lerp(y0,y1,i/29);return V(SOLE+dx(y),y,widthAt(y,.0028))}),r,{seg,side:8});
const gap=along(.03,.12,y=>.0005+.0028*bump(y),.0016);
const soleGlue=along(.012,.138,()=>0,.0026);
/* Elastic bands round boot and sole. */
const strap=join([.02,.098].map(y=>{const f=(x,z)=>Math.min(upper(x,y,z),Math.max(SOLE-x,x-SOLE-THICK-.002,footline(y,z)-.0035));
  const pts=Array.from({length:73},(_,i)=>{const a=i/72*TAU,c=Math.cos(a),s=Math.sin(a);let r=.12;while(r>.005&&f(.085+c*r,s*r)>0)r-=.0004;return V(.085+c*(r+.0034),y,s*(r+.0034))});
  return tube(pts,.0036,{seg:144,side:8})}));

/* The boot steps stand it on its sole: toes towards +X, the leg of the suit going up. */
const STAND=new THREE.Matrix4().makeBasis(V(0,-1,0),V(1,0,0),V(0,0,1)).setPosition(0,FLOOR+SOLE+THICK+.0055,0);
const stand=g=>clean(g).clone().applyMatrix4(STAND);
const shaft=sleeve(-.15,.006,(x,a)=>lerp(.0545,.064,smooth(-.02,-.15,x))+fold(x,a),.0026,{nu:56,nv:64});

/* A patch that follows a surface of revolution round the X axis: centre x, angle a (0 is up). */
const patch=(xc,w,ac,span,lift,thick,{round=3,edge=0,radius=legR,nu=40,nv=36}={})=>shell(nu,nv,(u,v)=>{
  const s=u*2-1,t=v*2-1,k=1/Math.pow(Math.pow(Math.abs(s),round*2)+Math.pow(Math.abs(t),round*2)||1,1/(round*2)),m=Math.max(Math.abs(s),Math.abs(t)),f=m?k*m/Math.hypot(s,t)*Math.hypot(s,t)/Math.max(m,1e-6):1;
  const x=xc+s*Math.min(1,f)*w/2,a=ac+t*Math.min(1,f)*span/2,r=radius(x,a)+lift+edge*smooth(.1,1,s)*smooth(-.2,1,-t);
  return V(x,Math.cos(a)*r,Math.sin(a)*r)},thick);
const plainR=(x,a)=>lerp(.05,.066,smooth(-.01,-.28,x))+.006*knee(x);
const PAD={radius:plainR,round:2.4};
const pad=patch(-.185,.105,0,1.75,.0036,.0042,PAD),padUp=patch(-.185,.105,0,1.75,.0036,.0042,{...PAD,edge:.03});
const padRidge=join([-1,0,1].map(i=>patch(-.185+i*.024,.011,0,1.3,.007,.003,{...PAD,round:4,nu:12})));
const padRidgeUp=join([-1,0,1].map(i=>patch(-.185+i*.024,.011,0,1.3,.007,.003,{radius:(x,a)=>plainR(x,a)+.03*smooth(.1,1,(x+.185)/.0525)*smooth(-.2,1,-a/.875),round:4,nu:12})));
const kneeGlue=patch(-.162,.048,0,1.6,.0021,.0005,PAD);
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
  ["Skaft",stand(shaft),MAT.fabric],["Støvel",stand(bootFoot),{color:"#3b4a57",roughness:.62}],["Støvelkant",stand(collarRing),MAT.tape],["Såle",stand(sole),MAT.tape,[stand(pried(sole))]],["Gummikant",stand(join(foxing,beadEdge)),MAT.tape],["Glipe",stand(gap),MAT.wet],["Sålelim",stand(soleGlue),MAT.glue],["Strikk",stand(strap),MAT.orange],
  ["Knebeskytter",pad,MAT.tape,[padUp]],["Knerifler",padRidge,MAT.plasticLight,[padRidgeUp]],["Knelim",kneeGlue,MAT.glue],["Omriss",outline,MAT.chalk],["Vekt",weight,MAT.steel],
  ["Pensel bust",put(brush.bristles,brushAt),MAT.bristle],["Pensel holk",put(brush.ferrule,brushAt),MAT.metal],["Pensel skaft",put(brush.handle,brushAt),MAT.wood],
  ["Rull hjul",put(roller.wheel,rollAt),MAT.plasticLight],["Rull gaffel",put(roller.fork,rollAt),MAT.metal],["Rull skaft",put(roller.handle,rollAt),MAT.wood],
  ["Sandpapir",put(sand.paper,sandAt),MAT.paper],["Slipekloss",put(sand.block,sandAt),MAT.wood],["Klut",put(rag,[HX,top-.008,0]),MAT.cloth],
  ["Flaske",put(jar.body,[-.1,FLOOR,.11]),MAT.liquid],["Flaskekork",put(jar.cap,[-.1,FLOOR,.11]),MAT.white],
  ["Tube",put(gt.body,[.03,FLOOR+.017,.11],[0,-.2,0]),MAT.white],["Tut",put(gt.nozzle,[.03,FLOOR+.017,.11],[0,-.2,0]),MAT.orange],
  ["Ur",put(clock.face,[.14,FLOOR+.031,.09]),MAT.white],["Urmerker",put(clock.marks,[.14,FLOOR+.031,.09]),MAT.plastic],["Viser",put(clock.hand,[.14,FLOOR+.031,.09]),MAT.red]
]);
