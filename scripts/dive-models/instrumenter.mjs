// Wrist computer, compass and torch standing side by side. The diver looks towards +Z.
// node scripts/dive-models/instrumenter.mjs
import {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,curve,follow,look,write} from "./lib.mjs";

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
const digits=at(join(
  number("18.4",-.003,.004,.019),
  number("12",-.015,-.017,.0085),number("32",.015,-.017,.0085),
  number("0:47",0,.0205,.0065),
  at(rbox(.046,.0007,.0006,.0002,1),{p:[0,-.0085,0]})
),{p:[0,0,.0130]});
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
  // The letter N.
  tube([[-.0032,.0140,.0038],[-.0032,.0212,.0038],[.0032,.0140,.0038],[.0032,.0212,.0038]].map(p=>V(...p)).reduce((path,p,i,all)=>{if(i)path.add(new THREE.LineCurve3(all[i-1],p));return path},new THREE.CurvePath()),.0008,{seg:48,side:6})
);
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
  [-.20,.20].map(a=>radial(PI/2+a,.0372,.0062,.0024,.0141))
);
const cover=latheZ([[0,.0128],[.018,.0122],[.028,.0110],[.0338,.0092]],{seg:72,round:.003});

/* ---------- torch, leaning so the lens faces the viewer ---------- */
const L={p:[.112,-.006,0],r:[.62,0,-.16]};
const torch=g=>at(g,L);
const head=join(
  lathe([[0,.030],[.024,.030],[.026,.040],[.036,.054],[.037,.086],[.0345,.090],[.031,.090],[.030,.086],[.012,.060],[0,.060]],{seg:64,round:.0022}),
  [.064,.0715,.079].map(y=>at(torus(.0372,.0016,{seg:64,side:8}),{p:[0,y,0],r:[PI/2,0,0]}))
);
const reflector=join(
  lathe([[.008,.0605],[.016,.066],[.0245,.075],[.0295,.0855]],{seg:64,round:.004}),
  at(ball(.0075),{p:[0,.062,0],s:[1,.6,1]})
);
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
// Soft hand mount: two clamps round the barrel and a webbing loop for the back of the hand.
const grip=join(
  [-.064,.020].map(y=>sweep(new THREE.CatmullRomCurve3(Array.from({length:32},(_,i)=>V(Math.cos(i/32*TAU)*.0228,y,Math.sin(i/32*TAU)*.0228)),true),section(.012,.005),()=>V(0,1,0),{seg:64,closed:true})),
  sweep(curve([[.022,.022,0],[.042,.016,0],[.053,-.006,0],[.054,-.036,0],[.044,-.060,0],[.022,-.066,0]]),section(.030,.0046),()=>V(0,0,1),{seg:64})
);

const shown=torch(glassDisc);
await write(new URL("../../assets/models/dykking-instrumenter.glb",import.meta.url).pathname,[
  // The order decides the small spread the viewer adds: parts five places apart move together.
  ["Computer",computer(shell),{color:"#46555f",metalness:.45,roughness:.42}],
  ["Kompassrose",compass(rose),look.white],
  ["Reim",computer(band),{color:"#33454f",roughness:.85}],
  ["Skjerm",computer(screen),{color:"#0b2c3a",roughness:.35}],
  ["Knapper",computer(buttons),look.accent],
  ["Kompass",compass(housing),{color:"#33424c",roughness:.55}],
  ["Gradering",follow(compass(marks),compass(rose)),{color:"#141a1f",roughness:.6}],
  ["Håndstropp",torch(grip),{color:"#3a4e59",roughness:.85}],
  ["Tall",follow(computer(digits),computer(screen)),{color:"#9fe8ff",roughness:.5}],
  ["Reflektor",torch(reflector),{color:"#e3e9ec",metalness:.55,roughness:.35}],
  ["Lyktehode",torch(head),look.metal],
  ["Nål",compass(north),{color:"#e0453a",roughness:.5}],
  ["Bryter",torch(toggle),look.accent],
  ["Siktering",compass(bezel),{color:"#8d9aa2",metalness:.6,roughness:.4}],
  ["Kompassglass",compass(cover),{...look.glass,opacity:.14}],
  ["Lyktekropp",torch(barrel),{color:"#56656f",metalness:.55,roughness:.4}],
  ["Nålhale",compass(south),{color:"#3a4a55",roughness:.5}],
  ["Lykteglass",shown,{...look.glass,opacity:.2}]
]);
