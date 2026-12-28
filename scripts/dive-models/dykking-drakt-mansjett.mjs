// The wrist: a sleeve over a former, the old latex cuff, the new one that folds back and down again,
// glue, tools, and the ring system with a silicone cuff. node scripts/dive-models/dykking-drakt-mansjett.mjs
import * as K from "./dykking-drakt-lib.mjs";
import {placed} from "./dykking-drakt-hender.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,shell,sleeve,turned,collar,MAT,PI,TAU,smooth,lerp,clamp}=K;

/* The axis lies along +X; the mat is below. The sleeve ends at x=0, the glue reaches 2.6 cm in on it. */
const former=x=>.047-.085*Math.max(0,x)-.004*smooth(.1,.165,x);
const FLOOR=-.078;
const wrinkle=(x,a)=>smooth(-.035,-.075,x)*(.0065*Math.sin((x+.012*Math.sin(a*2))*150)**2*(.55+.45*Math.sin(a*3+x*40))+.002*Math.sin(a*5+x*90));
const fabricR=(x,a)=>former(x)+.0018+wrinkle(x,a)+smooth(-.09,-.2,x)*.006;
const arm=sleeve(-.19,.0,fabricR,.0024,{nu:90,nv:60});
const end=torus(.0486,.0019,{seg:96}).rotateY(PI/2);
const seam=tube(Array.from({length:60},(_,i)=>{const x=-.188+i*.0031,a=-.55;const r=fabricR(x,a*1)+.002;return V(x,Math.cos(a)*r,Math.sin(a)*r)}),.0011,{seg:120,side:6});
const cone=turned([[-.215,.012],[-.2,.038],[-.1,.0455],[0,.0465],[.06,.042],[.12,.034],[.165,.027],[.182,.018],[.185,.002]],.001,{nu:64,nv:52});
const tapeWrap=sleeve(-.012,.085,x=>former(x)+.0007,.0005,{nu:36,nv:52});
/* A latex cuff as a profile [x, radius]: the flange that is glued and the tube out to the wrist. */
const over=x=>former(Math.max(x,0))+.0042;
const laid=[[-.026,over(0)+.0018],[-.014,over(0)+.0018],[0,over(0)+.0018],[.01,former(.01)+.0028],[.028,former(.028)+.0016],[.05,former(.05)+.0014],[.075,former(.075)+.0014],[.098,former(.098)+.0014]];
/* Folded back: the flange turned over itself, glued side out. */
const back=[[.036,former(.036)+.0064],[.022,former(.022)+.0068],[.009,former(.009)+.0064],[.004,former(.004)+.0034],[.012,former(.012)+.0016],[.04,former(.04)+.0014],[.07,former(.07)+.0014],[.098,former(.098)+.0014]];
const half=[[.008,over(0)+.006],[-.004,over(0)+.003],[-.006,over(0)+.0004],[.006,former(.006)+.003],[.026,former(.026)+.0016],[.05,former(.05)+.0014],[.074,former(.074)+.0014],[.098,former(.098)+.0014]];
const cuff=(profile,extra={})=>turned(profile,.0011,{nu:56,nv:56,...extra});
const crinkle=(u,a)=>.0011*Math.sin(u*46+a*3)*smooth(.3,.55,u)*(1-smooth(.85,1,u))*Math.sin(a*5+u*9);
const oldWhole=cuff(laid,{wave:crinkle});
const oldRest=cuff([[-.026,over(0)],[-.012,over(0)],[0,over(0)],[.009,former(.009)+.003],[.017,former(.017)+.002]]);
const oldFront=cuff([[.0175,former(.0175)+.002],[.028,former(.028)+.0016],[.05,former(.05)+.0014],[.075,former(.075)+.0014],[.098,former(.098)+.0014]],{wave:(u,a)=>crinkle(.35+u*.65,a)});
const cracks=join([[.035,.2],[.05,.75],[.062,-.3],[.028,-.8]].map(([x0,a0],k)=>tube(Array.from({length:9},(_,i)=>{const x=x0+i*.0032,a=a0+.09*Math.sin(i*2.3+k),r=former(x)+.0026;return V(x,Math.cos(a)*r,Math.sin(a)*r)}),.00065,{seg:24,side:5})));
const around=(x,r,thick,a0=0,a1=1,tilt=0)=>tube(Array.from({length:73},(_,i)=>{const a=lerp(a0,a1,i/72)*TAU;return V(x+tilt*Math.sin(a),Math.cos(a)*r,Math.sin(a)*r)}),thick,{seg:84,side:6});
const dashed=join(Array.from({length:30},(_,i)=>around(.0175,former(.0175)+.004,.0009,i/30,(i+.55)/30)));
const marks=join([0,.25,.5,.75].map(a=>{const x=0,r=over(0)+.0016,t=a*TAU;return tube([V(x-.008,Math.cos(t)*r,Math.sin(t)*r),V(x+.012,Math.cos(t)*r,Math.sin(t)*r)],.001,{seg:4,side:6})}));
const overlap=sleeve(-.026,0,x=>over(0)+.0031,.0004,{nu:20,nv:72});

/* ---------- tools, each at the place where it works ---------- */
const top=x=>former(Math.max(0,x))+.0045;
const brush=K.brush(),roller=K.roller(),sand=K.sander(),scis=K.scissors(),gun=K.heatGun(),clock=K.clock(.03),rag=K.rag(),jar=K.bottle(.024,.085),gt=K.glueTube();
const put=(g,p,r)=>at(g,{p,r});
const brushAt=[-.013,top(-.013)+.001,0],rollAt=[-.012,over(0)+.0012,0],sandAt=[-.012,top(-.012)-.002,0],scisAt=[.0175,top(.0175),.002],gunAt=[.045,.07,.018],watch=[.13,FLOOR+.033,.07];
const rollHand=placed("grep",[rollAt[0]+.072,rollAt[1]+.076,rollAt[2]],[0,0,-1],[-.55,-.83,0]);
const handOn=(x,side,left)=>{const a=side*.62,t=side*1.05,r=former(x)+.007;
  return placed("flat",[x,Math.cos(a)*r,Math.sin(a)*r],[1,0,0],[0,Math.sin(Math.abs(t)),-side*Math.cos(t)],{local:[0,.014,.15],left,scale:.72})};
const foam=K.foam([[.002,.046,.008],[-.004,.04,.026],[-.02,.05,-.004]],{n:26,spread:.01,size:.004});
const fold=tube([V(-.028,over(0)+.0018,-.006),V(-.012,over(0)+.0062,-.002),V(.004,over(0)+.0018,.002)],.0036,{seg:30,side:10});
const drop=at(lathe([[0,-.005],[.0038,-.0033],[.0048,0],[.0022,.0046],[0,.0095]],{seg:16,round:.002}),{p:[-.033,over(0)+.006,-.007],r:[0,0,-1.2]});
const rings=join([.058,.072,.085].map(x=>around(x,former(x)+.0026,.0009)));
const offcut=cuff([[.0855,former(.0855)+.0016],[.092,former(.092)+.0016],[.098,former(.098)+.0016]]);
const trimmed=cuff(laid.slice(0,-1).concat([[.0852,former(.0852)+.0014]]));
const band=around(.055,former(.055)+.0036,.0026);

/* ---------- the ring system: a soft ring in the sleeve, a stiff ring with the silicone cuff ---------- */
const ringSoft=turned([[-.006,.0495],[-.006,.0575],[.004,.06],[.016,.0585],[.017,.054],[.008,.053],[.006,.0495],[-.006,.0495]],.0016,{nu:44,nv:56});
const ringHard=turned([[.0085,.044],[.0085,.0522],[.013,.0526],[.018,.0522],[.02,.056],[.026,.0555],[.027,.046],[.022,.043],[.0085,.044]],.0014,{nu:44,nv:56});
/* Shape 0: pulled through the stiff ring and folded 1.5 cm back over it. Shape 1: before folding. */
const sil=[[.015,.0548],[.022,.0572],[.029,.0555],[.027,.0438],[.02,.0412],[.035,.0405],[.065,.0375],[.11,.033]];
const silOpen=[[-.012,.041],[-.002,.0408],[.008,.0408],[.014,.0408],[.02,.0408],[.035,.0405],[.065,.0375],[.11,.033]];
const silicone=turned(sil,.0013,{nu:56,nv:56});
const wrist=turned([[-.1,.001],[-.095,.026],[-.02,.0365],[.06,.033],[.115,.027],[.135,.03],[.15,.031],[.158,.022],[.16,.001]],.001,{nu:60,nv:48});
const pull=placed("ok",[.106,.036,.006],[0,0,-1],[-.45,-.85,-.25],{local:[.028,.03,.13],scale:.85});

const m=K.mat(.52,.3,FLOOR,-.01,0);
/* The former stands on two cradles. */
const cradle=x=>join(at(rbox(.02,.028,.085,.008),{p:[x,FLOOR+.014,0]}),[-1,1].map(s=>at(rbox(.018,.026,.018,.007),{p:[x,FLOOR+.033,s*.031]})));
await K.write(K.out("mansjett"),[
  ["Matte",m.base,MAT.mat],["Rutenett",m.lines,MAT.matLine],["Krakk",[cradle(-.19),cradle(.168)],MAT.plasticLight],
  ["Erme",arm,MAT.fabric],["Ermekant",end,MAT.seam],["Ermesøm",seam,MAT.seam],
  ["Kon",cone,MAT.wood],["Kon teip",tapeWrap,{color:"#c99a55",roughness:.18}],
  ["Gammel mansjett",[oldWhole],MAT.latexOld],["Sprekker",cracks,MAT.wet],["Gammel rest",oldRest,MAT.latexOld],["Gammel front",oldFront,MAT.latexOld],["Klippelinje",dashed,MAT.chalk],
  ["Ny mansjett",cuff(laid),MAT.latexNew,[cuff(half),cuff(back)]],["Merker",marks,MAT.chalk],["Overlapp",overlap,{color:"#8fd8ff",roughness:.3,opacity:.6}],["Strikk",band,MAT.orange],
  ["Lim erme",collar(-.026,-.001,()=>.0532,.0006),MAT.glue],["Lim mansjett",collar(.012,.034,x=>former(x)+.0076,.0006),MAT.glue],
  ["Matt felt",collar(-.026,0,()=>.0527,.0003),{color:"#aab4ba",roughness:.66}],["Tettemasse",collar(-.03,-.022,()=>over(0)+.0032,.0014,{nv:6}),MAT.seal],
  ["Pensel bust",put(brush.bristles,brushAt),MAT.bristle],["Pensel holk",put(brush.ferrule,brushAt),MAT.metal],["Pensel skaft",put(brush.handle,brushAt),MAT.wood],
  ["Rull hjul",put(roller.wheel,rollAt),MAT.plasticLight],["Rull gaffel",put(roller.fork,rollAt),MAT.metal],["Rull skaft",put(roller.handle,rollAt),MAT.wood],["Rullehånd",rollHand,MAT.glove],
  ["Sandpapir",put(sand.paper,sandAt),MAT.paper],["Slipekloss",put(sand.block,sandAt),MAT.wood],
  ["Saks blad",put(scis.steel,scisAt,[0,-1.1,.25]),MAT.metal],["Saks grep",put(scis.grip,scisAt,[0,-1.1,.25]),MAT.orange],
  ["Føner",put(gun.barrel,gunAt,[0,-.5,.75]),MAT.orange],["Føner munn",put(gun.nozzle,gunAt,[0,-.5,.75]),MAT.metal],["Føner grep",put(gun.grip,gunAt,[0,-.5,.75]),MAT.plastic],
  ["Ur",put(clock.face,watch),MAT.white],["Urmerker",put(clock.marks,watch),MAT.plastic],["Viser",put(clock.hand,watch),MAT.red],
  ["Klut",put(rag,[-.012,top(-.012)-.008,0]),MAT.cloth],["Flaske",put(jar.body,[-.1,FLOOR,.09]),MAT.liquid],["Flaskekork",put(jar.cap,[-.1,FLOOR,.09]),MAT.white],
  ["Tube",put(gt.body,[.02,FLOOR+.017,.11],[0,-.2,0]),MAT.white],["Tut",put(gt.nozzle,[.02,FLOOR+.017,.11],[0,-.2,0]),MAT.orange],
  ["Hånd V",handOn(.012,1,false),MAT.glove],["Hånd H",handOn(.012,-1,true),MAT.glove],
  ["Bobler",foam,MAT.soap],["Fold",fold,MAT.latexNew],["Dråpe",drop,MAT.blue],
  ["Riller",rings,{color:"#8d96a3",roughness:.25}],["Avklipp",offcut,MAT.latexNew],["Trimmet mansjett",trimmed,MAT.latexNew],
  ["Myk ring",ringSoft,MAT.tape],["Stiv ring",ringHard,MAT.plasticLight],["Silikonmansjett",silicone,MAT.silicone,[turned(silOpen,.0013,{nu:56,nv:56})]],
  ["Håndledd",wrist,{color:"#b98a72",roughness:.6}],["Draghånd",pull,MAT.glove]
]);
