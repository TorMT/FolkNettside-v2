// The zipper: brass and plastic teeth one by one, the slider, a cross-section that shows how it seals,
// and what is needed to replace it. node scripts/dive-models/dykking-drakt-glidelas.mjs
import * as K from "./dykking-drakt-lib.mjs";
const {THREE,V,join,at,aim,cyl,torus,ball,rbox,tube,slab,shell,MAT,PI,TAU,lerp,clamp,smooth}=K;

/* The zip lies along X on the suit, its middle at z=0; the top of the suit fabric is y=0. */
const L=.15,PITCH=.0064,Y=.0022;
const slot=.0125,half=.155;
/* The fabric: two panels with the opening for the zip, rounded at the ends. */
const edge=x=>Math.abs(x)<half-.014?slot:slot*Math.sqrt(Math.max(0,1-((Math.abs(x)-(half-.014))/.014)**2));
const panel=s=>shell(80,12,(u,v)=>{const x=lerp(-.19,.19,u),e=Math.abs(x)<half?edge(x):0,z=s*lerp(e,.092,v);
  return V(x,.0007*Math.sin(x*70+v*5)*smooth(.3,1,v)+.0004*Math.sin(x*31-v*11)*v,z)},.0018);
const panelFlip=s=>{const g=panel(s);return g};
const hem=join([-1,1].map(s=>tube(Array.from({length:80},(_,i)=>{const x=lerp(-half,half,i/79);return V(x,.0012,s*edge(x))}),.00085,{seg:100,side:5})));
const stitch=join([-1,1].flatMap(s=>Array.from({length:60},(_,i)=>at(rbox(.0038,.0008,.0009,.0003),{p:[-.165+i*.0056,.0017,s*(slot+.0055)]}))));

/* A part of the zip can be bent up at one end: shape 1 lifts everything right of the middle. */
const bend=g=>{const c=g.clone(),p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),t=Math.max(0,(x+.05)/.2);p.setY(i,p.getY(i)+.07*t*t)}c.computeVertexNormals();return c};
const tape=s=>shell(80,2,(u,v)=>V(lerp(-L-.012,L+.012,u),-.0004,s*lerp(.0022,.022,v)),.0016);
const tapes=join([-1,1].map(tape));
/* One brass tooth: a clamp round the tape edge and a knob that reaches over the middle. */
const tooth=(x,s)=>join(at(rbox(.0028,.0044,.0052,.0011),{p:[x,Y,s*.0044]}),at(rbox(.0046,.0026,.003,.0012),{p:[x,Y+.0004,s*.0009]}));
const count=Math.floor(2*L/PITCH);
const row=(skip=()=>false,tilt=()=>0)=>join([-1,1].flatMap(s=>Array.from({length:count},(_,i)=>{
  const x=-L+i*PITCH+(s>0?PITCH/2:0);if(skip(i,s))return null;
  const t=tilt(i,s);if(!t)return tooth(x,s);
  return tooth(0,s).translate(0,-Y,-s*.0044).rotateY(t).rotateX(-s*t*.8).translate(x,Y+.001,s*.0058)}).filter(Boolean)));
const teeth=row();
const bad=row((i,s)=>s>0&&(i===29||i===30),(i,s)=>s<0&&i>=17&&i<=19?.55-(i-17)*.1:0);
const plasticRow=join(Array.from({length:Math.floor(2*L/.0036)},(_,i)=>{const x=-L+i*.0036;return join(at(rbox(.0027,.0038,.0056,.001),{p:[x,Y,-.0028]}),at(rbox(.0027,.0038,.0056,.001),{p:[x+.0018,Y,.0028]}))}));
const stops=join([-1,1].map(s=>at(rbox(.011,.008,.017,.0026),{p:[s*(L+.005),Y,0]})));
/* The slider, standing at x=0: bridge on top, two wings, the pull tab. */
const slider=join(at(rbox(.026,.004,.022,.0018),{p:[0,Y+.0058,0]}),...[-1,1].map(s=>at(rbox(.028,.0085,.004,.0016),{p:[0,Y+.002,s*.0102]})),at(rbox(.006,.006,.006,.002),{p:[0,Y+.0095,0]}));
const pull=join(tube([V(0,Y+.012,0),V(-.01,Y+.016,0),V(-.02,Y+.012,0)],.0022,{seg:20,side:8}),at(torus(.0075,.0022,{seg:36,side:8}),{r:[PI/2,0,0],p:[-.028,Y+.009,0]}));
const sliderAt=g=>g.clone().translate(L-.016,0,0);

/* The old adhesive, the new glue, the backing tape and the marks. */
const strip=(z0,z1,y,thick=.0004)=>shell(48,2,(u,v)=>V(lerp(-half-.006,half+.006,u),y,lerp(z0,z1,v)),thick);
const bands=(y,thick)=>join([strip(-.026,-.0135,y,thick),strip(.0135,.026,y,thick)]);
const backTape=s=>shell(48,4,(u,v)=>V(lerp(-.18,.18,u),.0026+.0004*Math.sin(v*PI),s*lerp(.0085,.0465,v)),.0009);
const centre=join(at(rbox(.0022,.001,.03,.0004),{p:[0,.0016,-.031]}),at(rbox(.0022,.001,.03,.0004),{p:[0,.0016,.031]}));
const threads=join(Array.from({length:22},(_,i)=>{const x=-.14+i*.0133,s=i%2?1:-1,z=s*(slot+.001);return tube([V(x,.001,z),V(x+.003,.006+.003*Math.sin(i*5),z-s*.003),V(x+.007*Math.cos(i*3),.004,z-s*.0075)],.00035,{seg:10,side:4})}));

/* ---------- the cross-section, four times the size, floating over the mat ---------- */
const prism=(points,depth=.028)=>{const shape=new THREE.Shape(points.map(([z,y])=>new THREE.Vector2(z,y)));return slab(shape,depth,.0016,{seg:4}).rotateY(-PI/2)};
const SY=.062,mirror=(points,s)=>s<0?points:points.map(([z,y])=>[-z,y]).reverse();
/* Left half: the coated tape with its round lip that meets the other at z=0. */
const rubber=s=>prism(mirror([[-.075,.0042],[-.024,.0042],[-.016,.009],[-.008,.0115],[-.0028,.0095],[0,.004],[0,-.004],[-.0028,-.0095],[-.008,-.0115],[-.016,-.009],[-.024,-.0042],[-.075,-.0042]],s),.03).translate(0,SY,0);
const weave=s=>prism(mirror([[-.075,.0014],[-.012,.0014],[-.012,-.0014],[-.075,-.0014]],s),.0312).translate(0,SY,0);
const clamps=s=>prism(mirror([[-.03,.0185],[-.004,.0185],[0,.0145],[0,.0115],[-.0095,.0135],[-.018,.012],[-.024,.0055],[-.031,.0055]],s),.02).translate(0,SY,0);
const under=s=>prism(mirror([[-.031,-.0055],[-.024,-.0055],[-.018,-.012],[-.0095,-.0135],[0,-.0115],[0,-.0145],[-.004,-.0185],[-.03,-.0185]],s),.02).translate(0,SY,0);
const halves=s=>({rubber:rubber(s),weave:weave(s),clamp:join(clamps(s),under(s))});
const left=halves(-1),right=halves(1);
const arrow=(z,y0,y1)=>{const dir=Math.sign(y1-y0);return join(tube([V(0,y0,z),V(0,y1-dir*.008,z)],.0022,{seg:4,side:8}),aim(K.lathe([[0,0],[.006,0],[0,.011]],{seg:20,round:.001}),[0,dir,0],[0,y1-dir*.01,z]))};
const water=join([-.034,0,.034].map(z=>arrow(z,SY+.058,SY+.024)));
const air=join([-.022,.022].map(z=>arrow(z,SY-.054,SY-.026)));

const m=K.mat(.5,.3,-.0075,0,0),brush=K.brush(),roller=K.roller(.03),sand=K.sander(),scis=K.scissors(),clock=K.clock(.028),gun=K.heatGun(),gt=K.glueTube(),rag=K.rag();
const put=(g,p,r)=>at(g,{p,r});
const wax=join(at(rbox(.04,.018,.026,.005),{p:[0,Y+.015,0]}));
const waxBand=strip(-.0062,.0062,Y+.0029,.0004);
const lens=join(torus(.04,.0042,{seg:64}).rotateX(PI/2),tube([V(.032,0,.028),V(.085,.004,.072)],.0058,{seg:10,side:10}));
const glass=cyl(.04,.0016,{seg:48}).rotateX(PI/2);
const lensAt=[-.035,.05,0];
const salt=K.foam([[-.045,.005,-.004],[.02,.005,.006],[.06,.005,-.008]],{n:22,spread:.012,size:.0022});
const foam=K.foam([[-.02,.007,0],[.0,.007,.006],[.025,.007,-.004]],{n:30,spread:.014,size:.004});
const bubbles=K.foam([[.012,.012,.001]],{n:14,spread:.012,size:.0075,seed:4});
const tearing=join([[-.001,.017],[.024,.02]].map(([x,z])=>tube([V(x,.0012,z),V(x+.006,.0016,z-.004),V(x+.009,.0012,z+.001),V(x+.015,.0016,z-.006)],.0009,{seg:20,side:5})));
const brushTool=join(at(rbox(.05,.012,.018,.004),{p:[0,.022,0]}),at(rbox(.05,.01,.008,.003),{p:[.046,.028,0],r:[0,0,.25]}));
const bristles=join(Array.from({length:45},(_,i)=>tube([V((i%15-7)*.003,.018,(Math.floor(i/15)-1)*.005),V((i%15-7)*.0033,.004,(Math.floor(i/15)-1)*.0058)],.0007,{seg:4,side:4})));
const whole=g=>[g,[bend(g)]];
const part=(name,g,mat)=>[name,g,mat,[bend(g)]];

await K.write(K.out("glidelas"),[
  ["Matte",m.base,MAT.mat],["Rutenett",m.lines,MAT.matLine],
  ["Stoff V",panel(-1),MAT.fabric],["Stoff H",panel(1),MAT.fabric],["Kant",hem,MAT.seam],["Sting",stitch,MAT.seam],
  part("Bånd",tapes,MAT.tape),part("Tenner",teeth,MAT.brass),part("Endestopp",stops,MAT.brass),part("Glider",sliderAt(slider),MAT.brass),part("Trekk",sliderAt(pull),MAT.metal),
  ["Skadde tenner",bad,MAT.brass],["Rift",tearing,MAT.wet],["Plasttenner",plasticRow,MAT.plastic],["Plastglider",sliderAt(slider),MAT.plasticLight],["Plasttrekk",sliderAt(pull),MAT.orange],
  ["Salt",salt,MAT.chalk],["Lupe",put(lens,lensAt),MAT.plastic],["Lupeglass",put(glass,lensAt),MAT.glass],
  ["Såpeskum",foam,MAT.soap],["Lekkbobler",bubbles,MAT.soap],
  ["Voks",put(wax,[-.11,0,0]),MAT.wood],["Voksstripe",waxBand,{color:"#f2e3b0",roughness:.2,opacity:.55}],
  ["Børste",put(brushTool,[-.09,.002,0]),MAT.wood],["Børstehår",put(bristles,[-.09,.002,0]),MAT.bristle],
  ["Gammelt lim",bands(.0012,.0004),MAT.seal],["Matt felt",bands(.0013,.0004),{color:"#aab4ba",roughness:.66}],["Lim drakt",bands(.0019,.0005),MAT.glue],["Lim lås",bands(.0008,.0005),MAT.glue],
  ["Midtmerke",centre,MAT.chalk],["Teip V",backTape(-1),MAT.tape],["Teip H",backTape(1),MAT.tape],["Tråder",threads,MAT.cloth],
  ["Pensel bust",put(brush.bristles,[-.09,.0026,.02]),MAT.bristle],["Pensel holk",put(brush.ferrule,[-.09,.0026,.02]),MAT.metal],["Pensel skaft",put(brush.handle,[-.09,.0026,.02]),MAT.wood],
  ["Rull hjul",put(roller.wheel,[0,.0035,.02]),MAT.plasticLight],["Rull gaffel",put(roller.fork,[0,.0035,.02]),MAT.metal],["Rull skaft",put(roller.handle,[0,.0035,.02]),MAT.wood],
  ["Sandpapir",put(sand.paper,[-.09,.0012,.022]),MAT.paper],["Slipekloss",put(sand.block,[-.09,.0012,.022]),MAT.wood],
  ["Saks blad",put(scis.steel,[-.12,.006,.0135],[0,-.35,.12]),MAT.metal],["Saks grep",put(scis.grip,[-.12,.006,.0135],[0,-.35,.12]),MAT.orange],
  ["Føner",put(gun.barrel,[-.1,.055,.02],[0,-.5,.75]),MAT.orange],["Føner munn",put(gun.nozzle,[-.1,.055,.02],[0,-.5,.75]),MAT.metal],["Føner grep",put(gun.grip,[-.1,.055,.02],[0,-.5,.75]),MAT.plastic],
  ["Ur",put(clock.face,[.2,.022,.1]),MAT.white],["Urmerker",put(clock.marks,[.2,.022,.1]),MAT.plastic],["Viser",put(clock.hand,[.2,.022,.1]),MAT.red],
  ["Tube",put(gt.body,[-.14,.0095,.12],[0,-.2,0]),MAT.white],["Tut",put(gt.nozzle,[-.14,.0095,.12],[0,-.2,0]),MAT.orange],["Klut",put(rag,[-.1,-.001,.02]),MAT.cloth],
  ["Snitt bånd V",left.rubber,MAT.tape],["Snitt bånd H",right.rubber,MAT.tape],["Snitt vev V",left.weave,MAT.fabric],["Snitt vev H",right.weave,MAT.fabric],["Snitt tann V",left.clamp,MAT.brass],["Snitt tann H",right.clamp,MAT.brass],
  ["Vann",water,MAT.blue],["Lekkstråle",arrow(0,SY+.058,SY+.024),MAT.blue],["Luft",air,MAT.white]
]);
