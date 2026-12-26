// Wrist computer, compass and torch standing side by side. The diver looks towards +Z.
// node scripts/dive-models/instrumenter.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,curve,follow,look,write,arrange} from "./lib.mjs";

const TAU=Math.PI*2,PI=Math.PI;
const latheZ=(points,options)=>at(lathe(points,options),{r:[PI/2,0,0]});
const rounded=(w,h,r)=>{
  const s=new THREE.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  return s;
};

/* ---------- wrist computer ---------- */
const C={p:[-.108,.004,0],r:[-.06,.28,.05]};
const computer=g=>at(g,C);
const shell=join(
  slab(rounded(.072,.068,.018),.022,.0065,{seg:20,steps:4}),
  // Raised rim round the screen and the lugs for the strap.
  sweep(new THREE.CatmullRomCurve3(rounded(.062,.056,.013).getSpacedPoints(64).slice(0,64).map(p=>V(p.x,p.y,.0108)),true),section(.0045,.0036),()=>V(0,0,1),{seg:128,closed:true}),
  [-1,1].map(s=>[-1,1].map(k=>at(rbox(.008,.016,.010,.0035),{p:[k*.019,s*.037,-.005]})))
);
const screen=at(slab(rounded(.060,.054,.012),.003,.0008,{seg:16}),{p:[0,0,.0112]});
/** Seven segment digits, centred on x,y. */
function number(text,x,y,h){
  const w=h*.55,t=h*.13,pieces=[],step=w+h*.24;
  const map={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"};
  const width=[...text].reduce((sum,c)=>sum+(/\d/.test(c)?step:h*.3),0)-h*.24;
  let cursor=x-width/2;
  for(const c of text){
    if(!/\d/.test(c)){
      for(const dy of c===":"?[-h*.2,h*.2]:[-h*.44])pieces.push(at(rbox(t,t,.0006,.0002,1),{p:[cursor+h*.03,y+dy,0]}));
      cursor+=h*.3;continue;
    }
    const cx=cursor+w/2,flat=(dy)=>at(rbox(w,t,.0006,.0002,1),{p:[cx,y+dy,0]}),up=(dx,dy)=>at(rbox(t,h/2,.0006,.0002,1),{p:[cx+dx,y+dy,0]});
    const segment={a:flat(h/2-t/2),g:flat(0),d:flat(-h/2+t/2),f:up(-w/2+t/2,h/4),b:up(w/2-t/2,h/4),e:up(-w/2+t/2,-h/4),c:up(w/2-t/2,-h/4)};
    for(const k of map[c])pieces.push(segment[k]);
    cursor+=step;
  }
  return join(pieces);
}
// A small stroke alphabet for the labels on the screen and the compass; each letter is a list of lines on a 2 by 4 grid.
const FONT={
  D:"00-04 04-14 14-23 23-21 21-10 10-00",Y:"04-12 24-12 12-10",P:"00-04 04-24 24-22 22-02",T:"04-24 14-10",I:"14-10",
  M:"00-04 04-12 12-24 24-20",N:"00-04 04-20 20-24",L:"04-00 00-20",S:"24-04 04-02 02-22 22-20 20-00",E:"24-04 04-00 00-20 02-12",
  V:"04-10 10-24",O:"00-04 04-24 24-20 20-00","Ø":"00-04 04-24 24-20 20-00",X:"00-24 04-20",m:"00-02 02-12 12-10 12-22 22-20",
  0:"00-04 04-24 24-20 20-00",1:"03-14 14-10",2:"04-24 24-22 22-02 02-00 00-20",3:"04-24 24-20 20-00 02-22",4:"04-02 02-22 24-20",
  5:"24-04 04-02 02-22 22-20 20-00",6:"24-04 04-00 00-20 20-22 22-02",7:"04-24 24-10",8:"00-04 04-24 24-20 20-00 02-22",9:"20-24 24-04 04-02 02-22","%":"00-24 04-13 11-20"
};
/** Lines of text centred on x,y in the plane, h high. */
function text(word,x,y,h,weight=h*.14){
  const w=h*.52,step=w+h*.3,left=x-(word.length*step-h*.3)/2;
  return join([...word].flatMap((c,i)=>(FONT[c]||"").split(" ").filter(Boolean).map(line=>{
    const [p,q]=line.split("-").map(pair=>[left+i*step+Number(pair[0])/2*w,y-h/2+Number(pair[1])/4*h]);
    const dx=q[0]-p[0],dy=q[1]-p[1];
    return at(rbox(Math.hypot(dx,dy)+weight,weight,.0006,weight*.25,1),{p:[(p[0]+q[0])/2,(p[1]+q[1])/2,0],r:[0,0,Math.atan2(dy,dx)]});
  })));
}
const digits=at(join(
  // Depth on top, dive time and the no-stop limit underneath, with a line between.
  text("DYP",-.0165,.0208,.0048),text("m",.0185,.0208,.0048),
  number("18.4",-.0015,.0075,.0185),
  text("TID",-.0135,-.0085,.0044),text("NDL",.0115,-.0085,.0044),
  number("12",-.0135,-.0182,.0094),number("32",.0115,-.0182,.0094),
  at(rbox(.050,.0007,.0006,.0002,1),{p:[-.001,-.0038,0]}),
  at(rbox(.0007,.0185,.0006,.0002,1),{p:[-.001,-.0142,0]})
),{p:[0,0,.0130]});
// The bar at the side shows how close the limit is.
const bar=(from,to)=>at(join(Array.from({length:to-from},(_,i)=>at(rbox(.0036,.0036,.0006,.0006,1),{p:[.0253,-.019+(from+i)*.0049,0]}))),{p:[0,0,.0130]});
const buttons=join([-1,1].map(s=>[-.015,.015].map(y=>[
  aim(lathe([[0,0],[.0062,0],[.0062,.0065],[.0048,.0085],[0,.0085]],{seg:24}),[s,0,0],[s*.0345,y,-.001]),
  aim(torus(.0062,.0012,{seg:24,side:6}).rotateX(PI/2),[s,0,0],[s*.0368,y,-.001])
])));
const bandPath=curve([[0,.036,-.005],[0,.049,-.018],[0,.050,-.042],[0,.032,-.067],[0,0,-.076],[0,-.032,-.067],[0,-.050,-.042],[0,-.049,-.018],[0,-.036,-.005]]);
const along=(a,b,off=0)=>curve(Array.from({length:9},(_,i)=>{const t=a+(b-a)*i/8,p=bandPath.getPointAt(t),n=p.clone().sub(V(0,0,-.038)).setX(0).normalize();return p.addScaledVector(n,off)}));
const band=join(
  sweep(bandPath,section(.030,.0042),()=>V(1,0,0),{seg:96}),
  // Loose end of the strap, two keepers and the buckle.
  sweep(along(.50,.72,.0045),section(.028,.0034),()=>V(1,0,0),{seg:40}),
  [.63,.70].map(t=>sweep(along(t-.012,t+.012,.0028),section(.035,.010,.004),()=>V(1,0,0),{seg:8})),
  (()=>{
    const p=along(.47,.53,.006).getPointAt(.5);
    return [-1,1].map(k=>[at(rbox(.004,.022,.005,.0018),{p:[k*.0185,p.y,p.z]}),at(rbox(.040,.004,.005,.0018),{p:[0,p.y+k*.010,p.z]})]);
  })()
);

/* ---------- compass, face towards +Z ---------- */
const K={p:[.004,-.008,.004],r:[-.20,.04,0]};
const compass=g=>at(g,K);
const housing=join(
  latheZ([[0,-.018],[.026,-.018],[.036,-.011],[.038,-.002],[.038,.004],[.0345,.006],[.033,.001],[0,.001]],{seg:72,round:.003}),
  // Sighting notch at the top and the lugs for the bungee cords.
  at(rbox(.020,.012,.012,.004),{p:[0,.041,-.004]}),
  [-1,1].map(s=>at(rbox(.014,.022,.007,.003),{p:[s*.041,0,-.010]}))
);
const rose=latheZ([[0,.0012],[.0322,.0012],[.0322,.0032],[0,.0032]],{seg:72,round:.0006});
const radial=(a,r,length,width,z)=>at(rbox(length,width,.0006,.0002,1),{p:[Math.cos(a)*r,Math.sin(a)*r,z],r:[0,0,a]});
const marks=join(
  Array.from({length:36},(_,i)=>{const a=i/36*TAU,big=i%9===0;return radial(a,big?.0255:.028,big?.008:.0035,big?.0022:.0008,.0036)}),
  // North, east, south and west, with the headings between them in tens of degrees.
  at(join(text("N",0,.0182,.0075),text("S",0,-.0182,.0062),text("Ø",.0182,0,.0062),text("V",-.0182,0,.0062)),{p:[0,0,.0036]}),
  at(rbox(.0062,.0009,.0006,.0002,1),{p:[.0182,0,.0036],r:[0,0,.92]}),
  at(join([3,6,12,15,21,24,30,33].map(n=>{const a=PI/2-n*10/180*PI;return text(String(n),Math.cos(a)*.0212,Math.sin(a)*.0212,.0038)})),{p:[0,0,.0036]}),
  at(torus(.0243,.0003,{seg:72,side:4}),{p:[0,0,.0036]})
);
// Eight pointed star in the middle of the rose.
const star=new THREE.Shape();
for(let i=0;i<=16;i++){const a=PI/2+i/16*TAU,r=i%2?.0038:i%4?.0095:.0148;star[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}
const rosette=at(slab(star,.0008,.0002),{p:[0,0,.0037]});
function half(sign){
  const s=new THREE.Shape();s.moveTo(-.0045,0);s.lineTo(0,sign*.0245);s.lineTo(.0045,0);s.closePath();
  return at(slab(s,.0022,.0006),{p:[0,0,.0078],r:[0,0,-.55]});
}
const north=join(half(1),at(cyl(.0032,.004,{seg:20}),{p:[0,0,.0078],r:[PI/2,0,0]}));
const south=follow(half(-1),half(1));
const teeth=new THREE.Shape();
for(let i=0;i<=36*6;i++){const a=i/(36*6)*TAU,r=.0408+.0011*Math.cos(a*36);teeth[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}
const inside=new THREE.Path();inside.absarc(0,0,.0335,0,TAU,true);teeth.holes.push(inside);
const bezel=join(
  at(slab(teeth,.0085,.0022,{seg:64}),{p:[0,0,.0095]}),
  [-.20,.20].map(a=>radial(PI/2+a,.0372,.0062,.0024,.0141)),
  Array.from({length:24},(_,i)=>i%6===0?[]:radial(i/24*TAU,.0374,.0042,.0009,.0141))
);
const cover=latheZ([[0,.0128],[.018,.0122],[.028,.0110],[.0338,.0092]],{seg:72,round:.003});

/* ---------- torch, leaning so the lens faces the viewer ---------- */
const L={p:[.112,-.006,0],r:[.62,0,-.16]};
const torch=g=>at(g,L);
const head=join(
  lathe([[0,.030],[.024,.030],[.026,.040],[.036,.054],[.037,.086],[.0345,.090],[.031,.090],[.030,.086],[.012,.060],[0,.060]],{seg:64,round:.0022}),
  [.079,.0855].map(y=>at(torus(.0372,.0014,{seg:64,side:8}),{p:[0,y,0],r:[PI/2,0,0]})),
  // Cooling fins behind the lamp.
  [.040,.0468,.0536,.0604,.0672].map((y,i)=>lathe([[.022,y],[.0405-(i?0:.006),y],[.0425-(i?0:.006),y+.0014],[.0405-(i?0:.006),y+.0028],[.022,y+.0028]],{seg:64,round:.0008}))
);
const reflector=join(
  lathe([[.006,.0615],[.0125,.0635],[.019,.0685],[.0248,.0762],[.0295,.0855],[.0305,.0868]],{seg:72,round:.004}),
  [[.0158,.0662],[.022,.0722],[.0272,.0806]].map(([r,y])=>at(torus(r,.0006,{seg:64,side:6}),{p:[0,y,0],r:[PI/2,0,0]}))
);
const led=join(at(rbox(.0062,.003,.0062,.001),{p:[0,.0632,0]}),at(ball(.0031),{p:[0,.0642,0],s:[1,.7,1]}));
const collar=at(torus(.0066,.0016,{seg:32,side:8}),{p:[0,.0625,0],r:[PI/2,0,0]});
const glassDisc=lathe([[0,.0875],[.0305,.0875],[.0305,.0895],[0,.0895]],{seg:64,round:.0008});
const barrel=join(
  lathe([[0,-.088],[.020,-.088],[.0235,-.084],[.0235,-.066],[.0205,-.063],[.0205,.022],[.0245,.026],[.0245,.033],[0,.033]],{seg:56,round:.0025}),
  Array.from({length:9},(_,i)=>at(torus(.0206,.0017,{seg:48,side:8}),{p:[0,-.052+i*.0068,0],r:[PI/2,0,0]})),
  at(torus(.008,.0028,{seg:24,side:8}),{p:[0,-.092,0]})
);
const toggle=join(
  at(rbox(.015,.030,.008,.0036),{p:[0,.012,.0232]}),
  [-.006,0,.006].map(y=>at(rbox(.012,.0028,.004,.0013),{p:[0,.012+y,.0272]}))
);
const guard=join(
  [-1,1].map(k=>sweep(curve([[k*.0105,-.008,.020],[k*.0105,.000,.028],[k*.0105,.024,.028],[k*.0105,.032,.020]]),section(.004,.004,.0018),()=>V(1,0,0),{seg:24})),
  at(rbox(.019,.038,.005,.002),{p:[0,.012,.0198]})
);
// Soft hand mount: two clamps round the barrel and a webbing loop for the back of the hand.
const grip=join(
  [-.064,.020].map(y=>sweep(new THREE.CatmullRomCurve3(Array.from({length:32},(_,i)=>V(Math.cos(i/32*TAU)*.0228,y,Math.sin(i/32*TAU)*.0228)),true),section(.012,.005),()=>V(0,1,0),{seg:64,closed:true})),
  sweep(curve([[.022,.022,0],[.042,.016,0],[.053,-.006,0],[.054,-.036,0],[.044,-.060,0],[.022,-.066,0]]),section(.030,.0046),()=>V(0,0,1),{seg:64})
);

const shown=torch(glassDisc);
const parts=[
  // The order decides the small spread the viewer adds: parts five places apart move together.
  ["Computer",computer(shell),{color:"#46555f",metalness:.45,roughness:.42}],
  ["Kompassrose",compass(rose),look.white],
  ["Reim",computer(band),{color:"#33454f",roughness:.85}],
  ["Skjerm",computer(screen),{color:"#0b2c3a",roughness:.35}],
  ["Knapper",computer(buttons),look.accent],
  ["Kompass",compass(housing),{color:"#33424c",roughness:.55}],
  ["Gradering",follow(compass(marks),compass(rose)),{color:"#141a1f",roughness:.6}],
  ["Håndstropp",torch(grip),{color:"#3a4e59",roughness:.85}],
  ["Tall",follow(computer(digits),computer(screen)),{color:"#c8f4ff",roughness:.5}],
  ["Reflektor",torch(reflector),{color:"#e3e9ec",metalness:.55,roughness:.35}],
  ["Lyktehode",torch(head),look.metal],
  ["Nål",compass(north),{color:"#e0453a",roughness:.5}],
  ["Bryter",torch(toggle),look.accent],
  ["Siktering",compass(bezel),{color:"#8d9aa2",metalness:.6,roughness:.4}],
  ["Kompassglass",compass(cover),{...look.glass,opacity:.1}],
  ["Lyktekropp",torch(barrel),{color:"#56656f",metalness:.55,roughness:.4}],
  ["Nålhale",compass(south),{color:"#3a4a55",roughness:.5}],
  ["Lykteglass",shown,{...look.glass,opacity:.14}]
];
parts.push(["Grensefelt",follow(computer(bar(0,3)),computer(screen)),{color:"#59e08a",roughness:.5}]);
parts.push(["Varselfelt",follow(computer(bar(3,5)),computer(screen)),{color:"#ff9f43",roughness:.5}]);
parts.push(["Rosestjerne",follow(compass(rosette),compass(rose)),{color:"#a9bcc7",roughness:.6}]);
parts.push(["Lysdiode",follow(torch(led),torch(reflector)),{color:"#ffd66b",roughness:.4}]);
parts.push(["Lyskrage",follow(torch(collar),torch(reflector)),{color:"#2c363d",roughness:.5}]);
parts.push(["Brytervern",follow(torch(guard),torch(toggle)),{color:"#2c363d",roughness:.5}]);
await write(new URL("../../assets/models/dykking-instrumenter.glb",import.meta.url).pathname,arrange(parts,{"Skjerm":"Computer","Grensefelt":"Computer","Varselfelt":"Computer","Rosestjerne":"Kompassrose","Lysdiode":"Reflektor","Lyskrage":"Reflektor","Brytervern":"Bryter","Gradering":"Kompassrose","Tall":"Computer"}));
