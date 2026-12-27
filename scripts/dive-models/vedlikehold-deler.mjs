// Things the maintenance models share: salt, drops, a basin, a shower head and their colours.
import * as D from "./deler.mjs";
const {THREE,V,join,at,aim,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,curve,LOOK}=D;
const PI=Math.PI,TAU=PI*2;

export const MAT={...LOOK,
  salt:{color:"#f4f7f8",roughness:.35},water:{color:"#4fa9d8",roughness:.15,opacity:.3},drop:{color:"#8fd0ff",roughness:.2},
  tub:{color:"#5c7482",roughness:.6},cloth:{color:"#c9b79a",roughness:.95},rust:{color:"#9a5a2e",roughness:.95},
  wood:{color:"#8a6b4a",roughness:.8},wall:{color:"#24485a",roughness:.9},red:{color:"#d9594c",roughness:.6},
  green:{color:"#6fbf8f",roughness:.6},white:{color:"#e8eef0",roughness:.6},black:{color:"#182027",roughness:.6},
  brass:{color:"#c2a262",metalness:.6,roughness:.38},glass:{color:"#bfe6f4",roughness:.1,opacity:.22},
  orange:{color:"#ffb35c",roughness:.5},gasAir:{color:"#ffb35c",roughness:.5,opacity:.5}
};

/** Repeatable scatter. */
function random(seed){let s=seed*9301+49297;return ()=>(s=(s*9301+49297)%233280)/233280}
/** Small angular grains spread around the given spots. */
export function salt(spots,{n=14,spread=.012,size=.0042,seed=1}={}){
  const r=random(seed),list=[];
  for(const spot of spots){
    const p=Array.isArray(spot)?V(...spot):spot;
    for(let i=0;i<n;i++){
      const k=size*(.55+r()*.8),g=new THREE.OctahedronGeometry(k*.8,0);
      g.rotateX(r()*3).rotateY(r()*3);
      g.translate(p.x+(r()-.5)*2*spread,p.y+(r()-.5)*2*spread*.5,p.z+(r()-.5)*2*spread);
      list.push(g);
    }
  }
  return join(list);
}
/** A water drop with its point up. */
export const drop=(p,size=.008)=>at(lathe([[0,-size],[size*.75,-size*.65],[size*.95,0],[size*.45,size*.9],[0,size*1.9]],{seg:14,round:size*.4}),{p});
export const drops=(spots,size)=>join(spots.map(p=>drop(p,size)));

const loop=(w,d,r,y,n=10)=>{
  const out=[];
  for(const [cx,cz,a0] of [[w/2-r,d/2-r,0],[-w/2+r,d/2-r,PI/2],[-w/2+r,-d/2+r,PI],[w/2-r,-d/2+r,PI*1.5]])
    for(let i=0;i<=n;i++){const a=a0+i/n*PI/2;out.push(V(cx+Math.cos(a)*r,y,cz+Math.sin(a)*r))}
  return out;
};
/** A shallow tub standing on y, with a rolled rim. */
export function tub(w,d,h,y,x=0,z=0){
  const path=new THREE.CurvePath(),points=loop(w,d,.07,0);
  points.forEach((p,i)=>path.add(new THREE.LineCurve3(p,points[(i+1)%points.length])));
  const wall=sweep(path,[[-h/2,-.006],[h/2,-.012],[h/2,.012],[-h/2,.006]],()=>V(0,1,0),{seg:110,closed:true});
  const floor=shape(w,d,.07,.012);
  const rim=sweep(path,section(.022,.022,.010,2),()=>V(0,1,0),{seg:110,closed:true});
  return join(at(floor,{p:[x,y+.006,z]}),at(wall,{p:[x,y+h/2,z]}),at(rim,{p:[x,y+h,z]}));
}
/** A rounded rectangle lying flat, centred. */
export function shape(w,d,r,thick){
  const s=new THREE.Shape(),x=w/2,y=d/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  return at(slab(s,thick,Math.min(.004,thick*.3),{seg:8,steps:2}),{r:[-PI/2,0,0]});
}
/** A hand shower: head at p, the spray side towards `dir`. */
export function shower(p,dir){
  const d=V(...dir).normalize(),a=V(...p);
  return join(
    aim(lathe([[0,-.03],[.016,-.028],[.034,-.008],[.040,.006],[.036,.012],[0,.012]],{seg:24,round:.004}),dir,p),
    tube([a.clone().addScaledVector(d,-.028),a.clone().addScaledVector(d,-.07).add(V(.03,.015,0)),a.clone().addScaledVector(d,-.09).add(V(.09,.02,0))],.013,{seg:16,side:10}),
    tube([a.clone().addScaledVector(d,-.09).add(V(.09,.02,0)),a.clone().addScaledVector(d,-.09).add(V(.15,0,-.03)),a.clone().addScaledVector(d,-.07).add(V(.18,-.06,-.07))],.008,{seg:16,side:8})
  );
}
/** A clock face with one hand, to show that something takes time. */
export function clock(p,r=.045){
  return {
    face:join(aim(cyl(r,.012,{seg:32,round:.003}),[0,0,1],p),[0,1,2,3].map(i=>{const a=i*PI/2;return at(rbox(.004,.010,.004,.001),{p:[p[0]+Math.sin(a)*r*.75,p[1]+Math.cos(a)*r*.75,p[2]+.008],r:[0,0,-a]})})),
    // The hand is centred on the face, so that turning it goes round the middle.
    hand:join(at(rbox(.006,r*.7,.004,.002),{p:[p[0],p[1]+r*.32,p[2]+.012]}),at(rbox(.004,r*.7,.002,.001),{p:[p[0],p[1]-r*.32,p[2]+.008]}))
  };
}
/** A D-shaped mark: a tick (ok) or a cross (wrong). */
export const tick=(p,s=.03)=>tube([V(p[0]-s,p[1],p[2]),V(p[0]-s*.3,p[1]-s*.7,p[2]),V(p[0]+s,p[1]+s*.7,p[2])],s*.16,{seg:24,side:8});
export const cross=(p,s=.028)=>join(tube([V(p[0]-s,p[1]-s,p[2]),V(p[0]+s,p[1]+s,p[2])],s*.17,{seg:8,side:8}),tube([V(p[0]-s,p[1]+s,p[2]),V(p[0]+s,p[1]-s,p[2])],s*.17,{seg:8,side:8}));
export const out=name=>new URL(`../../assets/models/dykking-vedlikehold-${name}.glb`,import.meta.url).pathname;
