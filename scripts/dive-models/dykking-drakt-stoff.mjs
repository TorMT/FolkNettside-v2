// Holes and seams: a piece of the suit on the mat, seen from the inside, with everything that is done to it,
// and the two kinds of neoprene. node scripts/dive-models/dykking-drakt-stoff.mjs
import * as K from "./dykking-drakt-lib.mjs";
import {placed} from "./dykking-drakt-hender.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,slab,shell,folds,lay,band,MAT,PI,TAU,smooth,lerp,clamp}=K;

/* Where the work is: the hole, and the seam to the right of it. */
const HX=-.035,HZ=.012,SX=.083;
const T=.0028;
const wrinkle=folds([[-.16,-.1,-.075,-.015,.011,.012],[-.15,.035,-.095,.11,.008,.011],[-.03,-.11,.06,-.072,.007,.012],[.11,.02,.155,.1,.009,.012],[.02,.085,.105,.075,.005,.01]]);
const flat=(x,z)=>Math.exp(-(((x-HX)/.065)**4)-(((z-HZ)/.055)**4));
const cloth=(x,z)=>.0035+wrinkle(x,z)*(1-flat(x,z))+.0024*Math.exp(-(((x-SX)/.006)**2));
const sheet=shell(130,100,(u,v)=>{const x=-.16+.32*u,z=-.11+.22*v+.004*Math.sin(u*9);return V(x,cloth(x,z),z)},T);
const top=(x,z)=>cloth(x,z)+T/2;
/* The stitching and the tape over the seam. */
const stitches=join(Array.from({length:30},(_,i)=>{const z=-.098+i*.0067;return join(tube([V(SX-.014,top(SX-.014,z)+.0002,z),V(SX-.014,top(SX-.014,z+.004)+.0002,z+.004)],.0006,{seg:4,side:5}))}));
const seamLine=[[SX,-.108],[SX,-.04],[SX,.04],[SX,.108]];
const seamTape=band(top,seamLine,{width:.02,thick:.0008,lift:.0006});
const looseTape=(lifted)=>shell(90,8,(u,v)=>{
  const z=-.108+.216*u,x=SX+(.5-v)*.02,k=lifted*smooth(.56,.8,z/.216+.5);
  return V(x-.012*k,top(x,z)+.0006+.02*k*k,z);
},.0008);

const oval=(x,z,r,lift,thick,{n=64,squash=1}={})=>shell(14,n,(u,v)=>{const a=v*TAU,k=Math.max(.001,u)*r*(1+.05*Math.sin(a*5));const px=x+Math.cos(a)*k,pz=z-Math.sin(a)*k*squash;return V(px,top(px,pz)+lift,pz)},thick,{closed:true});
const hole=oval(HX,HZ,.0055,.0002,.0005,{squash:.6});
const ring=(x,z,r,thick,lift)=>tube(Array.from({length:49},(_,i)=>{const a=i/48*TAU*.96,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;return V(px,top(px,pz)+lift,pz)}),thick,{seg:96,side:8});
const slash=tube([V(HX-.022,top(HX-.022,HZ-.008)+.0006,HZ-.008),V(HX-.004,top(HX,HZ)+.0006,HZ+.001),V(HX+.022,top(HX+.022,HZ+.006)+.0006,HZ+.006)],.0012,{seg:30,side:6});

/* Glue goes on from the left, so it is drawn on as the brush passes. */
const glueOn=(x,z,w,d,lift)=>lay(top,{x,z,w,d,thick:.0006,lift,round:Math.min(w,d)*.48,nu:40,nv:30});
const PW=.092,PD=.068;
const patchAt=(x,z,lift,h=top)=>lay(h,{x,z,w:PW,d:PD,thick:.0018,lift,round:.022,nu:40,nv:32});
const table=()=>.0006;
const SIDE=[-.095,.176];
const loose=lay(table,{x:SIDE[0],z:SIDE[1]-.02,w:PW,d:PD,thick:.0018,lift:.0016,round:.022});
const looseGlue=lay(table,{x:SIDE[0],z:SIDE[1]-.02,w:PW-.004,d:PD-.004,thick:.0006,lift:.003,round:.02,nu:40,nv:30});
const edgeBead=(x,z,w,d,r,lift,thick)=>{
  const s=new THREE.Shape(),a=w/2,b=d/2;
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const pts=s.getSpacedPoints(90).map(p=>V(x+p.x,top(x+p.x,z+p.y)+lift,z+p.y));
  return tube(pts.slice(0,-1),thick,{seg:180,side:7,closed:true});
};
const seamBead=tube(Array.from({length:30},(_,i)=>{const z=-.09+i*.0062;return V(SX-.0105,top(SX-.0105,z)+.0012,z)}),.0022,{seg:120,side:8});

/* The three layers of a trilaminate, pulled apart above the corner. */
const layer=(y,style)=>lay(()=>y,{x:-.095,z:-.045,w:.07,d:.052,thick:style,round:.008,nu:24,nv:18});

/* ---------- tools ---------- */
const brushAt=[HX-.012,top(HX,HZ)+.0012,HZ+.004];
const brush=K.brush(),roller=K.roller(),sand=K.sander(),tubeGlue=K.glueTube(),scis=K.scissors(),spirit=K.bottle(.024,.095);
const put=(g,p,r)=>at(g,{p,r});
const rollAt=[HX-.01,top(HX,HZ)+.0022,HZ];
const rollHand=placed("grep",[rollAt[0]+.072,rollAt[1]+.078,rollAt[2]],[0,0,-1],[-.55,-.83,0]);
const tapeStrip=(x,z,w,d,lift)=>lay(table,{x,z,w,d,thick:.0007,lift});

/* ---------- neoprene: two edges of a cut that open and close ---------- */
const N=.0075;
const cutX=z=>-.012+.006*Math.sin(z*60)+.0025*Math.sin(z*170);
const neo=(side,open,{lift=0,thick=N,from=0,to=1,bumpy=0}={})=>shell(50,60,(u,v)=>{
  const z=-.085+.17*v,c=cutX(z),gap=open*.016*Math.sin(PI*clamp((z+.075)/.15))**.7;
  const k=lerp(from,to,u),x=side<0?lerp(-.14,c-gap,k):lerp(c+gap,.13,k);
  const near=side<0?k:1-k,y=N/2+.001+open*.009*near**6*Math.sin(PI*v)
    +bumpy*(.0019*Math.sin(x*190+3*Math.sin(z*90))*Math.sin(z*220+2*Math.sin(x*130))+.0012*Math.sin((x+z)*410)*Math.sin((x-z)*330));
  return V(x,y+lift,z);
},thick);
/* The glue sits on the two cut faces, which open towards each other. */
const face=(side,open)=>shell(60,8,(u,v)=>{
  const z=-.074+.148*u,c=cutX(z),gap=open*.016*Math.sin(PI*clamp((z+.075)/.15))**.7,y=.001+N*v+open*.009*Math.sin(PI*(-.085+.17*0+z+.085)/.17);
  return V(c+side*(gap+.0006),y+.0002,z);
},.0012);
const jersey=(side,open)=>neo(side,open,{lift:N/2+.0004,thick:.0008,from:0,to:1});
const neoTop=()=>.0085;
const neoPatch=lay(neoTop,{x:-.012,z:0,w:.078,d:.14,thick:.0022,lift:.0018,round:.036});
const neoGlue=lay(neoTop,{x:-.012,z:0,w:.09,d:.152,thick:.0005,lift:.0005,round:.042,nu:40,nv:40});

const m=K.mat(.46,.38,0,0,.025);
const mark=(x,z)=>top(x,z);
const parts=[
  ["Matte",m.base,MAT.mat],["Rutenett",m.lines,MAT.matLine],
  ["Stoff",sheet,MAT.inside],["Sting",stitches,MAT.seam],["Sømteip",seamTape,MAT.tape],["Løs teip",looseTape(0),MAT.tape,[looseTape(1)]],
  ["Hull",hole,MAT.wet],["Rift",slash,MAT.wet],["Merke",ring(HX,HZ,.019,.0012,.0016),MAT.chalk],
  ["Lag ytter",layer(.012,.003),MAT.fabric],["Lag membran",layer(.038,.0012),MAT.film],["Lag fôr",layer(.064,.003),MAT.inside],
  ["Matt felt",oval(HX,HZ,.056,.00015,.0002,{squash:.8}),{color:"#b9bfc2",roughness:.68}],
  ["Sprit",put(spirit.body,[-.19,0,-.05]),MAT.liquid],["Spritkork",put(spirit.cap,[-.19,0,-.05]),MAT.white],["Spritetikett",put(spirit.label,[-.19,0,-.05]),MAT.plasticLight],
  ["Klut",put(K.rag(),[HX+.012,top(HX,HZ)+.001,HZ]),MAT.cloth],
  ["Sandpapir",put(sand.paper,[HX-.004,top(HX,HZ),HZ]),MAT.paper],["Slipekloss",put(sand.block,[HX-.004,top(HX,HZ),HZ]),MAT.wood],
  ["Baktape",tapeStrip(HX,HZ,.07,.036,.0007),MAT.paper],
  ["Fyllim",oval(HX,HZ,.015,.0012,.0016,{squash:.75}),MAT.glue],
  ["Limfelt",glueOn(HX,HZ,PW+.012,PD+.012,.0006),MAT.glue],
  ["Lapp løs",loose,MAT.fabric],["Lim på lapp",looseGlue,MAT.glue],
  ["Lapp",patchAt(HX,HZ,.0022),MAT.fabric],["Kantlim",edgeBead(HX,HZ,PW+.003,PD+.003,.023,.0022,.0026),MAT.seal],
  ["Sømlim",seamBead,MAT.seal],
  ["Pensel bust",put(brush.bristles,brushAt),MAT.bristle],["Pensel holk",put(brush.ferrule,brushAt),MAT.metal],["Pensel skaft",put(brush.handle,brushAt),MAT.wood],
  ["Rull hjul",put(roller.wheel,rollAt),MAT.plasticLight],["Rull gaffel",put(roller.fork,rollAt),MAT.metal],["Rull skaft",put(roller.handle,rollAt),MAT.wood],
  ["Hånd",rollHand,MAT.glove],
  ["Saks blad",put(scis.steel,[SIDE[0]+PW/2+.004,.007,SIDE[1]-.02]),MAT.metal],["Saks grep",put(scis.grip,[SIDE[0]+PW/2+.004,.007,SIDE[1]-.02]),MAT.orange],
  ["Tube",put(tubeGlue.body,[.11,.017,.14],[0,-.45,0]),MAT.white],["Tut",put(tubeGlue.nozzle,[.11,.017,.14],[0,-.45,0]),MAT.orange],
  ["Nødlapp",patchAt(HX,HZ,.0016),{color:"#7ed0e0",roughness:.25,opacity:.72}],["Dekkpapir",patchAt(HX,HZ,.003),MAT.white],
  ["Bobler",K.foam([[HX,top(HX,HZ),HZ]],{n:26,spread:.012,size:.0046}),MAT.soap],
  ["Vekt",join(at(rbox(.085,.026,.06,.006),{p:[HX,top(HX,HZ)+.022,HZ]}),at(rbox(.078,.022,.055,.006),{p:[HX,top(HX,HZ)+.047,HZ],r:[0,.12,0]})),MAT.plasticLight],
  ["Bakepapir",lay(top,{x:HX,z:HZ,w:PW+.03,d:PD+.024,thick:.0005,lift:.0052,round:.006}),{color:"#e8d9b4",roughness:.4,opacity:.55}],
  ["Ok",K.tick([HX+.07,top(HX+.07,HZ)+.004,HZ],.016),MAT.green],

  ["Neopren V",neo(-1,0),MAT.neoprene,[neo(-1,1)]],["Neopren H",neo(1,0),MAT.neoprene,[neo(1,1)]],
  ["Trikot V",jersey(-1,0),MAT.jersey,[jersey(-1,1)]],["Trikot H",jersey(1,0),MAT.jersey,[jersey(1,1)]],
  ["Kuttlim V",face(-1,0),MAT.glue,[face(-1,1)]],["Kuttlim H",face(1,0),MAT.glue,[face(1,1)]],
  ["Skjøt",tube(Array.from({length:40},(_,i)=>{const z=-.076+i*.0039;return V(cutX(z),N+.0022,z)}),.0009,{seg:120,side:6}),MAT.wet],
  ["Neoprenlim",neoGlue,MAT.glue],["Neoprenlapp",neoPatch,MAT.fabric],
  ["Crushed V",neo(-1,0,{bumpy:1,thick:.0045}),MAT.crushed,[neo(-1,1,{bumpy:1,thick:.0045})]],
  ["Crushed H",neo(1,0,{bumpy:1,thick:.0045}),MAT.crushed,[neo(1,1,{bumpy:1,thick:.0045})]],
  ["Neopenpensel bust",put(brush.bristles,[-.02,.012,.02]),MAT.bristle],["Neopenpensel holk",put(brush.ferrule,[-.02,.012,.02]),MAT.metal],["Neopenpensel skaft",put(brush.handle,[-.02,.012,.02]),MAT.wood],
  ["Fingre V",placed("flat",[-.082,.012,.034],[0,0,-1],[1,-.1,.1],{local:[0,.012,.155],left:true,scale:.78}),MAT.glove],
  ["Fingre H",placed("flat",[.06,.012,.034],[0,0,-1],[-1,-.1,.1],{local:[0,.012,.155],scale:.78}),MAT.glove],
  ["Neorull hjul",put(roller.wheel,[-.012,.0125,.01]),MAT.plasticLight],["Neorull gaffel",put(roller.fork,[-.012,.0125,.01]),MAT.metal],["Neorull skaft",put(roller.handle,[-.012,.0125,.01]),MAT.wood]
];
await K.write(K.out("stoff"),parts);
