// Finding a leak: the whole dry suit, outside and turned inside out, with its openings blocked, air on,
// soapy water and marks. Modelled full size and written at a third. node scripts/dive-models/dykking-drakt-lekk.mjs
import {solid,cone,loft,smin,project,gradient,cut} from "./sdf.mjs";
import * as K from "./dykking-drakt-lib.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,curve,MAT,PI}=K;

const trunk=loft([[0,-.06,0,.155,.11],[0,.06,.002,.14,.10],[0,.2,.006,.16,.112],[0,.36,.012,.19,.125],[0,.49,.002,.205,.10],[0,.57,0,.085,.065]],[0,0,1]);
const sides=[1,-1];
const limbs=sides.flatMap(s=>[
  cone([s*.155,.47,0],[s*.33,.25,0],.078,.056),cone([s*.33,.25,0],[s*.455,0,.025],.058,.040),
  cone([s*.078,-.05,0],[s*.115,-.46,.006],.098,.066),cone([s*.115,-.46,.006],[s*.14,-.86,0],.069,.044)]);
/* Folds where the cloth gathers: inside the elbows, at the waist, the knees and the ankles. */
const gather=(x,y,z)=>{
  const at=(y0,w)=>Math.exp(-(((y-y0)/w)**2));
  const arm=Math.abs(x)>.2&&y>-.02;
  return (arm?.0034*(at(.24,.07)+.7*at(.04,.04))*Math.sin((y+Math.abs(x)*.55)*190):0)
    +.0028*at(.07,.06)*Math.sin(y*170+x*40)+(y<0?.0035*(at(-.45,.08)+.8*at(-.82,.06))*Math.sin(y*150+x*35+z*20):0)
    +.0016*Math.sin(x*61+y*23)*Math.sin(y*47+z*53);
};
const body=(x,y,z)=>limbs.reduce((d,f)=>smin(d,f(x,y,z),.045),trunk(x,y,z))+gather(x,y,z);
const suit=solid(body,[-.56,-.93,-.18],[.56,.66,.18],.0085,.0008);

/** A point on the front (z from +) or back of the suit, lifted off it. */
const on=(x,y,side=1,lift=.004)=>project(body,V(x,y,side*.16),lift)[0];
const line=(points,r,side=1,lift=.002,seg=70)=>{
  const path=curve(points.map(p=>V(p[0],p[1],0)));
  return tube(Array.from({length:40},(_,i)=>{const p=path.getPointAt(i/39);return on(p.x,p.y,side,lift)}),r,{seg,side:6});
};
const ZIP=[[.15,.45],[.07,.37],[-.02,.27],[-.1,.14],[-.125,.07]];
const zip=[line(ZIP,.009,1,.001),Array.from({length:52},(_,i)=>{
  const path=curve(ZIP.map(p=>V(p[0],p[1],0))),p=path.getPointAt(i/51),t=path.getTangentAt(i/51);
  return at(rbox(.004,.018,.008,.0012),{p:on(p.x,p.y,1,.01).toArray(),r:[0,0,Math.atan2(t.y,t.x)]});
})];
const SEAMS=[
  [[-.155,.5],[-.12,.42],[-.11,.2],[-.11,.02]],[[.155,.5],[.12,.42],[.13,.3]],
  ...sides.flatMap(s=>[[[s*.16,.5],[s*.33,.27],[s*.45,.01]],[[s*.075,-.05],[s*.115,-.45],[s*.14,-.84]]]),
  [[-.14,.02],[0,.005],[.14,.02]],[[-.02,.01],[-.035,-.08],[-.03,-.14]]];
const seams=side=>SEAMS.map(points=>line(points,.0028,side,.0008,60));
const tapes=side=>SEAMS.map(points=>line(points,.012,side,-.0062,60));

const DIR=(a,b)=>V(...b).sub(V(...a)).normalize();
const wrist=s=>{const a=[s*.455,0,.025],d=DIR([s*.33,.25,0],a);
  return aim(lathe([[.030,-.012],[.042,-.012],[.040,.02],[.031,.075],[.027,.075],[.034,.02],[.030,-.012]],{seg:40,round:.002}),d.toArray(),a)};
const neck=lathe([[.066,.555],[.092,.562],[.07,.6],[.058,.65],[.052,.65],[.060,.6],[.066,.555]],{seg:48,round:.004});
const boots=sides.map(s=>join(solid((x,y,z)=>smin(cone([s*.14,-.84,0],[s*.142,-.93,.004],.05,.055)(x,y,z),cone([s*.142,-.935,-.005],[s*.15,-.945,.115],.052,.046)(x,y,z),.02),
  [s*.14-.08,-1.01,-.08],[s*.14+.08,-.78,.18],.007,.0007)));
const valve=(p,n)=>{const d=n.clone().normalize();return join(
  aim(lathe([[0,-.008],[.052,-.008],[.052,.004],[.044,.012],[0,.012]],{seg:40,round:.003}),d.toArray(),p.toArray()),
  aim(lathe([[0,.01],[.034,.01],[.034,.022],[.028,.028],[0,.028]],{seg:40,round:.003}),d.toArray(),p.toArray()))};
const [chest,chestN]=project(body,V(.0,.40,.16),.004),[arm,armN]=project(body,V(.33,.36,.14),.004);
const inflator=valve(chest,chestN),button=aim(cyl(.017,.014,{seg:32,round:.004}),chestN.toArray(),chest.clone().addScaledVector(chestN,.034).toArray());
const exhaust=valve(arm,armN),exCap=aim(torus(.036,.006,{seg:40}).rotateX(PI/2),armN.toArray(),arm.clone().addScaledVector(armN,.022).toArray());

/* ---------- what blocks the openings ---------- */
const plug=s=>{const a=[s*.455,0,.025],d=DIR([s*.33,.25,0],a);
  return join(aim(lathe([[0,.045],[.024,.048],[.033,.065],[.036,.09],[.036,.17],[.03,.185],[.014,.195],[.014,.215],[0,.217]],{seg:40,round:.004}),d.toArray(),a))};
const band=s=>{const a=V(s*.455,0,.025),d=DIR([s*.33,.25,0],a.toArray());
  return aim(torus(.0365,.0045,{seg:40}).rotateX(PI/2),d.toArray(),a.clone().addScaledVector(d,.06).toArray())};
const dam=join(lathe([[0,.60],[.05,.605],[.064,.62],[.068,.66],[.072,.668],[.066,.675],[0,.685]],{seg:44,round:.004}),torus(.068,.0065,{seg:44}).rotateX(PI/2).translate(0,.637,0));
const nipple=at(lathe([[0,0],[.014,0],[.014,.02],[.009,.028],[0,.028]],{seg:20}),{p:[0,.68,0]});
const hoseIn=tube([chest.clone().addScaledVector(chestN,.04),V(-.05,.40,.26),V(-.22,.33,.26),V(-.38,.45,.16),V(-.52,.62,.1)],.011,{seg:60,side:10});
const hoseNeck=tube([V(0,.70,0),V(0,.76,.03),V(-.16,.77,.06),V(-.34,.7,.08),V(-.52,.62,.1)],.011,{seg:60,side:10});
const coupling=join(aim(cyl(.017,.05,{seg:24,round:.004}),DIR(chest.clone().addScaledVector(chestN,.04).toArray(),[-.05,.40,.26]).toArray(),chest.clone().addScaledVector(chestN,.055).toArray()));

/* ---------- wet spots, soap, marks ---------- */
const patch=(centres,lift=.0022)=>{
  const g=suit.clone(),p=g.getAttribute("position"),n=g.getAttribute("normal");
  const where=(x,y,z)=>Math.max(...centres.map(([cx,cy,cz,r])=>r*(1+.22*Math.sin(x*140)*Math.sin(y*120))-Math.hypot(x-cx,y-cy,z-cz)));
  const inside=cut(g,where)[1],q=inside.getAttribute("position"),m=inside.getAttribute("normal");
  for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i)+m.getX(i)*lift,q.getY(i)+m.getY(i)*lift,q.getZ(i)+m.getZ(i)*lift);
  return inside;
};
const P=(x,y,side=1,lift=.006)=>on(x,y,side,lift).toArray();
const spot=(x,y,r,side=1)=>[...P(x,y,side,0),r];
const WET={bryst:[spot(.01,.34,.075)],overarm:[spot(.3,.33,.07)],hals:[spot(0,.52,.07)],arm:[spot(-.43,.05,.06)],bein:[spot(.115,-.45,.085)]};
const LEAK={soem:P(-.11,.2),hull:P(.115,-.45),las:P(-.04,.245,1,.016),ventil:P(.06,.40,1,.01),mansjett:[-.47,-.035,.052]};
const ring=p=>{const [q,n]=project(body,V(...p),.007);return aim(torus(.045,.0042,{seg:56}).rotateX(PI/2),n.toArray(),q.toArray())};
const bubbles=p=>K.join([K.foam([[0,0,0]],{n:44,spread:.032,size:.0095,seed:Math.abs(p[0]*999|0)+7})]).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),project(body,V(...p),0)[1])).translate(...p);
const spray=(()=>{
  const b=K.bottle(.05,.2),tip=V(-.34,.30,.30);
  const move=g=>at(g,{p:[-.4,.1,.3]});
  return {body:move(b.body),head:move(join(at(rbox(.036,.05,.06,.012),{p:[.008,.215,0]}),at(cyl(.009,.03,{seg:16}),{p:[.045,.228,0],r:[0,0,-PI/2]}),tube([V(.018,.20,0),V(.04,.175,0),V(.037,.145,0)],.006,{seg:16,side:8}))),
    mist:join(Array.from({length:70},(_,i)=>{const k=(i*.618)%1,a=i*2.4,r=.008+k*.055;
      return at(ball(.0032+.002*((i*7)%3)/2,8),{p:[-.34+k*.17,.328+k*.02+Math.sin(a)*r*((i%5)/5),.30-k*.12+Math.cos(a)*r*((i%7)/7)]})}))};
})();
const bucket=(()=>{const b=lathe([[0,0],[.085,0],[.105,.13],[.112,.135],[.105,.14],[.098,.13],[.08,.012],[0,.012]],{seg:44,round:.004});
  return {tub:at(b,{p:[-.42,-.93,.1]}),water:at(cyl(.092,.07,{seg:44,top:.098}),{p:[-.42,-.88,.1]}),
    froth:K.foam([[-.42,-.845,.1]],{n:60,spread:.08,size:.012}),sponge:at(rbox(.09,.04,.055,.018),{p:[-.41,-.775,.11],r:[0,.4,.2]})}})();
const marker=(()=>{const g=join(aim(lathe([[0,0],[.007,.008],[.011,.02],[.011,.14],[.009,.15],[0,.152]],{seg:24,round:.002}),[.55,.5,.67],[0,0,0]));return at(g,{p:[.16,-.43,.12]})})();
const thumbsigns=Object.entries(LEAK);

const SCALE=.32,parts=[];
const small=g=>at(Array.isArray(g)?join(g):g,{s:[SCALE,SCALE,SCALE],p:[0,.05*SCALE,0]});
/* The suit swells when air is let in. */
const swell=g=>{const h=g.clone(),p=h.getAttribute("position"),q=V();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);
  const limb=K.smooth(.66,.54,q.y)*(Math.abs(q.x)>.4&&q.y<.06?K.smooth(.04,.13,q.y):1)*K.smooth(-.9,-.8,q.y);
  q.addScaledVector(gradient(body,q),.017*limb*(1+.25*Math.sin(q.x*23)*Math.sin(q.y*19)));p.setXYZ(i,q.x,q.y,q.z)}return h};
const add=(name,g,style,shapes)=>parts.push([name,small(g),style,shapes?shapes.map(small):[]]);
const puffy=(name,g,style)=>{const whole=K.clean(Array.isArray(g)?join(g):g);add(name,whole,style,[swell(whole)])};
puffy("Drakt",suit,MAT.fabric);puffy("Sømmer",seams(1),MAT.seam);puffy("Lås",zip[0],MAT.plastic);puffy("Tenner",zip[1],MAT.brass);
puffy("Glider",at(rbox(.028,.032,.018,.006),{p:P(.15,.45,1,.016)}),MAT.metal);
puffy("Vrengt drakt",suit,MAT.inside);puffy("Sømteip",[...tapes(1),line(ZIP,.02,1,-.006)],MAT.tape);
add("Innventil",inflator,MAT.plasticLight);add("Innventil knapp",button,MAT.orange);add("Utventil",exhaust,MAT.plasticLight);add("Utventil ring",exCap,MAT.orange);
add("Halsmansjett",neck,MAT.latex);add("Mansjett V",wrist(1),MAT.latex);add("Mansjett H",wrist(-1),MAT.latex);add("Støvler",boots,MAT.plastic);
add("Propp V",plug(1),MAT.plasticLight);add("Propp H",plug(-1),MAT.plasticLight);add("Strikk V",band(1),MAT.orange);add("Strikk H",band(-1),MAT.orange);
add("Halsdemning",dam,MAT.plasticLight);add("Nippel",nipple,MAT.metal);add("Luftslange",hoseIn,MAT.plastic);add("Halsslange",hoseNeck,MAT.plastic);add("Kobling",coupling,MAT.brass);
add("Flaske",spray.body,MAT.liquid);add("Dysehode",spray.head,MAT.plastic);add("Dusj",spray.mist,MAT.soap);
add("Bøtte",bucket.tub,MAT.plasticLight);add("Såpevann",bucket.water,MAT.water);add("Skum",bucket.froth,MAT.soap);add("Svamp",bucket.sponge,MAT.chalk);
add("Tusj",marker,MAT.orange);
for(const [name,list] of Object.entries(WET))add(`Vått ${name}`,patch(list),MAT.wet);
add("Dugg",patch([spot(0,.22,.19),spot(.02,.38,.16),spot(-.05,.06,.14)],.0016),MAT.wetSoft);
for(const [name,p] of thumbsigns){add(`Bobler ${name}`,bubbles(p),MAT.white);add(`Ring ${name}`,ring(p),MAT.chalk)}
await K.write(K.out("lekk"),parts);
