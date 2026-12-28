// Kit for the models of the dry suit repair guide: shells of fabric and rubber with real folds, the tools
// on the bench and a writer that keeps the shapes a part can take (latex folding back, a zipper opening)
// and the order of the triangles (glue going on). Metres, Y up.
import * as D from "./deler.mjs";
import {Document,NodeIO} from "@gltf-transform/core";
import {EXTMeshoptCompression,KHRMeshQuantization} from "@gltf-transform/extensions";
import {quantize} from "@gltf-transform/functions";
import {MeshoptEncoder} from "meshoptimizer";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const {THREE,V,join,at,aim,clean,lathe,cyl,torus,ball,rbox,tube,sweep,section,slab,warp,curve}=D;
export const PI=Math.PI,TAU=PI*2;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};

/* No roughness above .68: the engine lays a weave on rougher surfaces, too coarse for these close models. */
export const MAT={
  fabric:{color:"#3f7189",roughness:.68},fabricDark:{color:"#27485a",roughness:.68},inside:{color:"#7f8c94",roughness:.68},
  film:{color:"#e4e8ea",roughness:.45},tape:{color:"#5d6b74",roughness:.55},seam:{color:"#1d3542",roughness:.68},
  latex:{color:"#3b3f46",roughness:.3},latexNew:{color:"#4a4f58",roughness:.22},latexOld:{color:"#4b4238",roughness:.68},
  silicone:{color:"#8fd3e8",roughness:.25,opacity:.55},neoprene:{color:"#262d35",roughness:.68},jersey:{color:"#46545f",roughness:.68},
  crushed:{color:"#34424d",roughness:.68},glue:{color:"#f2b441",roughness:.08,opacity:.62},seal:{color:"#cfe6ee",roughness:.08,opacity:.6},
  mat:{color:"#22353d",roughness:.68},matLine:{color:"#3c5b66",roughness:.68},
  metal:{color:"#b9c3c9",metalness:.85,roughness:.3},brass:{color:"#cfa955",metalness:.75,roughness:.32},steel:{color:"#7f8d96",metalness:.7,roughness:.4},
  plastic:{color:"#1f262c",roughness:.45},plasticLight:{color:"#56636d",roughness:.45},orange:{color:"#f0913a",roughness:.45},
  wood:{color:"#b08a5a",roughness:.68},bristle:{color:"#e9dcc0",roughness:.68},paper:{color:"#8a6f55",roughness:.68},
  cloth:{color:"#d8d2c4",roughness:.68},white:{color:"#eef2f3",roughness:.55},red:{color:"#e0574a",roughness:.5},
  green:{color:"#6fc795",roughness:.5},blue:{color:"#62b7ea",roughness:.12,opacity:.8},water:{color:"#4fa9d8",roughness:.1,opacity:.28},
  soap:{color:"#dff6ff",roughness:.05,opacity:.45},chalk:{color:"#ffd34d",roughness:.6},glass:{color:"#bfe6f4",roughness:.08,opacity:.2},
  liquid:{color:"#8fc9e8",roughness:.15,opacity:.7},glove:{color:"#2f6fb5",roughness:.45},dryglove:{color:"#1f7a86",roughness:.55},
  wet:{color:"#0e2533",roughness:.15},wetSoft:{color:"#17394c",roughness:.4,opacity:.55},under:{color:"#8c8f99",roughness:.68}
};

/** A sheet of thickness `thick` over f(u,v), u and v from 0 to 1. The triangles come column by column
 *  along u, so that drawing only the first of them shows the sheet as far as it has got. */
export function shell(nu,nv,f,thick,{closed=false,edges=true}={}){
  const position=[],index=[],grid=[[],[]],e=1e-4;
  const point=(u,v)=>f(clamp(u),closed?((v%1)+1)%1:clamp(v));
  const normal=(u,v)=>{
    const du=point(u+e,v).sub(point(u-e,v)),dv=point(u,v+e).sub(point(u,v-e));
    const n=dv.cross(du);
    return n.lengthSq()>1e-20?n.normalize():V(0,1,0);
  };
  const push=p=>{position.push(p.x,p.y,p.z);return position.length/3-1};
  const across=closed?nv:nv+1;
  for(let i=0;i<=nu;i++)for(let side=0;side<2;side++){
    grid[side][i]=[];
    for(let j=0;j<across;j++){
      const u=i/nu,v=j/nv,n=normal(u,v);
      grid[side][i][j]=push(point(u,v).addScaledVector(n,(side?-1:1)*thick/2));
    }
  }
  const P=k=>V(position[k*3],position[k*3+1],position[k*3+2]);
  const quad=(a,b,c,d)=>index.push(a,c,b,b,c,d);
  // An edge face has points of its own, so that the rim stays crisp.
  const rim=(a,b,c,d)=>quad(push(P(a)),push(P(b)),push(P(c)),push(P(d)));
  const [top,low]=grid,next=j=>closed?(j+1)%nv:j+1;
  for(let i=0;i<nu;i++){
    if(edges&&i===0)for(let j=0;j<nv;j++)rim(low[0][j],low[0][next(j)],top[0][j],top[0][next(j)]);
    for(let j=0;j<nv;j++){
      const k=next(j);
      quad(top[i][j],top[i][k],top[i+1][j],top[i+1][k]);
      quad(low[i][k],low[i][j],low[i+1][k],low[i+1][j]);
    }
    if(edges&&!closed){rim(top[i][0],top[i+1][0],low[i][0],low[i+1][0]);rim(low[i][nv],low[i+1][nv],top[i][nv],top[i+1][nv])}
    if(edges&&i===nu-1)for(let j=0;j<nv;j++)rim(top[nu][j],top[nu][next(j)],low[nu][j],low[nu][next(j)]);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);
  return g;
}

/** Soft ridges in cloth: [x0,z0,x1,z1,height,width] each. */
export function folds(list){
  return (x,z)=>{
    let h=0;
    for(const [x0,z0,x1,z1,height,width] of list){
      const dx=x1-x0,dz=z1-z0,t=clamp(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)),d=Math.hypot(x-x0-dx*t,z-z0-dz*t);
      h+=height*Math.exp(-((d/width)**2))*(1-.6*(2*t-1)**4);
    }
    return h+.00022*Math.sin(x*310+z*97)*Math.sin(z*270-x*63);
  };
}
/** A piece of cloth or patch lying on the height field h, its middle at (x,z); `round` rounds the corners. */
export function lay(h,{x=0,z=0,w,d,thick,lift=0,round=0,turn=0,nu=60,nv=48,edge=null}){
  const c=Math.cos(turn),s=Math.sin(turn);
  return shell(nu,nv,(u,v)=>{
    let a=(u-.5)*w,b=(v-.5)*d;
    if(round){
      const rw=w/2-round,rd=d/2-round,qx=Math.abs(a)-rw,qz=Math.abs(b)-rd;
      if(qx>0&&qz>0){const k=round*Math.max(qx,qz)/Math.hypot(qx,qz)/round;a=Math.sign(a)*(rw+qx*k);b=Math.sign(b)*(rd+qz*k)}
    }
    const px=x+a*c-b*s,pz=z+a*s+b*c;
    return V(px,h(px,pz)+lift+(edge?edge(u,v):0),pz);
  },thick);
}
/** A flat band along a line of [x,z] points, lying on the height field h. */
export function band(h,points,{width=.02,thick=.001,lift=0,n=90}={}){
  const path=new THREE.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)),false,"centripetal");
  return shell(n,8,(u,v)=>{
    const p=path.getPointAt(u),t=path.getTangentAt(u),side=V(t.z,0,-t.x).normalize();
    p.addScaledVector(side,(.5-v)*width);
    return V(p.x,h(p.x,p.z)+lift,p.z);
  },thick);
}
/** A tube along +X: radius(x,a) and an optional centre line; a is the angle round it. */
export function sleeve(x0,x1,radius,thick,{nu=90,nv=72,centre=()=>[0,0],from=0,to=1}={}){
  return shell(nu,nv,(u,v)=>{
    const x=lerp(x0,x1,u),a=lerp(from,to,v)*TAU,r=radius(x,a),[y,z]=centre(x);
    return V(x,y+Math.cos(a)*r,z+Math.sin(a)*r);
  },thick,{closed:from===0&&to===1,edges:true});
}
/** A surface turned round +X along a profile: a list of [x,r] points, followed evenly by length. */
export function turned(profile,thick,{nu=80,nv=72,wave=()=>0,from=0,to=1}={}){
  const path=new THREE.CatmullRomCurve3(profile.map(([x,r])=>V(x,r,0)),false,"centripetal");
  return shell(nu,nv,(u,v)=>{
    const p=path.getPointAt(u),a=lerp(from,to,v)*TAU,r=p.y+wave(u,a);
    return V(p.x,Math.cos(a)*r,Math.sin(a)*r);
  },thick,{closed:from===0&&to===1});
}

/* ---------- the bench ---------- */
/** A work mat with a grid, its top at y. */
export function mat(w,d,y=0,x=0,z=0){
  const base=at(rbox(w,.006,d,.0028),{p:[x,y-.003,z]});
  const lines=[];
  for(let a=-Math.floor(w/.1)/2*.05*2;a<w/2-.02;a+=.05)if(a>-w/2+.02)lines.push(at(rbox(.0007,.0004,d-.03,.0002),{p:[x+a,y+.0001,z]}));
  for(let b=-Math.floor(d/.1)/2*.05*2;b<d/2-.02;b+=.05)if(b>-d/2+.02)lines.push(at(rbox(w-.03,.0004,.0007,.0002),{p:[x,y+.0001,z+b]}));
  return {base,lines:join(lines)};
}
/** A flat glue brush, the tip of the bristles at the origin, the handle up and towards +X. */
export function brush(){
  const tilt=g=>at(g,{r:[0,0,-.75]});
  const bristles=join(Array.from({length:42},(_,i)=>{
    const x=(i%14-6.5)*.0021,z=(Math.floor(i/14)-1)*.0022;
    return tube([V(x*1.15,.001,z),V(x,.012,z*.9),V(x*.9,.027,z*.7)],.00085,{seg:6,side:5});
  }));
  const ferrule=at(rbox(.034,.016,.01,.003),{p:[0,.033,0]});
  const handle=join(at(rbox(.02,.03,.007,.003),{p:[0,.055,0]}),at(lathe([[0,0],[.0052,.002],[.0068,.04],[.0085,.09],[.006,.112],[0,.115]],{seg:20,round:.002}),{p:[0,.064,0]}));
  return {bristles:tilt(bristles),ferrule:tilt(ferrule),handle:tilt(handle)};
}
/** A seam roller, the wheel touching the origin; it rolls along x. */
export function roller(width=.038){
  const r=.016;
  const wheel=aim(lathe([[0,-width/2],[r*.55,-width/2],[r,-width/2+.003],[r,width/2-.003],[r*.55,width/2],[0,width/2]],{seg:40,round:.0015}),[0,0,1],[0,r,0]);
  const fork=join([-1,1].map(s=>tube([V(0,r,s*(width/2+.004)),V(.012,r+.022,s*(width/2+.004)),V(.026,r+.036,s*.006),V(.034,r+.042,0)],.0024,{seg:24,side:8})),
    aim(cyl(.0028,width+.012,{seg:12}),[0,0,1],[0,r,0]));
  const handle=aim(lathe([[0,0],[.0068,.002],[.0095,.03],[.0105,.062],[.0085,.082],[0,.085]],{seg:24,round:.003}),[.83,.56,0],[.032,r+.04,0]);
  return {wheel,fork,handle};
}
/** Scissors, the tips at the origin, lying in the xz plane towards +X. */
export function scissors(){
  const half=s=>{
    const blade=new THREE.Shape();blade.moveTo(0,0);blade.quadraticCurveTo(.035,s*.008,.075,s*.008);blade.lineTo(.075,s*.0005);blade.lineTo(0,0);
    const g=at(slab(blade,.0022,.0007,{seg:16}),{r:[PI/2,0,0],p:[0,s*.0012,0]});
    const arm=tube([V(.072,s*.0012,s*.0035),V(.095,s*.0012,-s*.004),V(.11,s*.0012,-s*.013)],.0034,{seg:16,side:8});
    const eye=at(torus(.015,.0042,{seg:36,side:10}).rotateX(PI/2).scale(1.25,1,1),{p:[.127,s*.0012,-s*.02]});
    return {g,hold:join(arm,eye)};
  };
  const a=half(1),b=half(-1);
  return {steel:join(a.g,b.g,at(cyl(.0042,.008,{seg:16}),{p:[.072,0,0]})),grip:join(a.hold,b.hold)};
}
/** A block with abrasive paper, its face on the origin. */
export function sander(){
  return {paper:at(rbox(.062,.006,.036,.0018),{p:[0,.003,0]}),block:at(rbox(.06,.022,.034,.007),{p:[0,.017,0]})};
}
/** A crumpled cloth standing on the origin. */
export function rag(){
  return shell(30,30,(u,v)=>{
    const x=(u-.5)*.085,z=(v-.5)*.07,k=Math.max(0,1-(x*x/.0018+z*z/.0012));
    return V(x+.004*Math.sin(v*19),.004+.02*k**.6+.004*Math.sin(u*23+v*7)*Math.sin(v*17),z+.005*Math.sin(u*13));
  },.0022);
}
/** A bottle standing on y=0. */
export function bottle(r=.026,h=.1){
  return {body:lathe([[0,0],[r*.9,0],[r,.008],[r,h*.68],[r*.72,h*.82],[r*.38,h*.86],[r*.38,h*.94],[0,h*.94]],{seg:36,round:.004}),
    cap:at(lathe([[0,0],[r*.48,0],[r*.48,h*.12],[r*.4,h*.14],[0,h*.14]],{seg:28,round:.002}),{p:[0,h*.9,0]}),
    label:lathe([[r+.0004,h*.2],[r+.0007,h*.22],[r+.0007,h*.54],[r+.0004,h*.56]],{seg:36,round:.0002})};
}
/** A squeezed tube of glue lying along +X, the nozzle at the origin. */
export function glueTube(){
  const body=warp(aim(lathe([[0,.02],[.006,.021],[.016,.03],[.017,.1],[.016,.118],[0,.12]],{seg:36,round:.003}),[1,0,0],[0,0,0]),p=>{
    const k=smooth(.07,.12,p.x);p.y*=1-.88*k;p.z*=1+.22*k;
  });
  const nozzle=aim(lathe([[0,0],[.0018,0],[.0048,.014],[.007,.016],[.007,.022],[0,.022]],{seg:20,round:.0008}),[1,0,0],[0,0,0]);
  return {body,nozzle};
}
/** A heat gun, the mouth of the nozzle at the origin, blowing towards -X. */
export function heatGun(){
  const barrel=aim(lathe([[0,.06],[.022,.06],[.03,.075],[.03,.155],[.022,.17],[0,.172]],{seg:36,round:.006}),[1,0,0],[0,0,0]);
  const nozzle=aim(lathe([[.012,0],[.015,0],[.015,.035],[.02,.06],[.017,.062],[.012,.04],[.012,0]],{seg:36,round:.0012}),[1,0,0],[0,0,0]);
  const grip=join(sweep(curve([[.135,-.02,0],[.15,-.07,0],[.162,-.11,0]]),section(.034,.024,.01),()=>V(0,0,1),{seg:20}),at(rbox(.012,.018,.012,.004),{p:[.127,-.04,0]}));
  return {barrel,nozzle,grip};
}
/** A spring clothes peg, the jaws at the origin, lying towards +X. */
export function peg(){
  const leg=s=>sweep(curve([[0,s*.001,0],[.02,s*.006,0],[.045,s*.0035,0],[.072,s*.012,0]]),section(.01,.006,.002),()=>V(0,0,1),{seg:20});
  return {wood:join(leg(1),leg(-1)),wire:aim(torus(.0058,.0011,{seg:20}),[0,0,1],[.038,0,0])};
}
/** A soap bubble foam: many small bubbles heaped round the spots. */
export function foam(spots,{n=34,spread=.016,size=.0048,seed=3}={}){
  let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;
  return join(spots.flatMap(p=>Array.from({length:n},()=>{
    const k=size*(.3+r()**2),a=r()*TAU,d=Math.sqrt(r())*spread;
    return at(ball(k,10),{p:[p[0]+Math.cos(a)*d,p[1]+k*.5+(1-d/spread)*size*r(),p[2]+Math.sin(a)*d]});
  })));
}
export const tick=(p,s=.02)=>tube([V(p[0]-s,p[1],p[2]),V(p[0]-s*.3,p[1],p[2]+s*.7),V(p[0]+s,p[1],p[2]-s*.7)],s*.14,{seg:24,side:8});
export const cross=(p,s=.018)=>join(tube([V(p[0]-s,p[1],p[2]-s),V(p[0]+s,p[1],p[2]+s)],s*.15,{seg:8,side:8}),tube([V(p[0]-s,p[1],p[2]+s),V(p[0]+s,p[1],p[2]-s)],s*.15,{seg:8,side:8}));
export const out=name=>new URL(`../../assets/models/dykking-drakt-${name}.glb`,import.meta.url).pathname;

const normals=(position,index)=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();
  return new Float32Array(g.getAttribute("normal").array);
};
/** parts: [[name,geometry or list,material,shapes?],…]. `shapes` are the same piece in other forms,
 *  point for point. No triangle is moved, so that a part can be drawn on in order. */
export async function write(path,parts){
  await MeshoptEncoder.ready;
  const doc=new Document(),buffer=doc.createBuffer(),scene=doc.createScene(),materials=new Map(),names=new Set();
  doc.getRoot().setDefaultScene(scene);
  const vec=array=>doc.createAccessor().setType("VEC3").setArray(array).setBuffer(buffer);
  for(const [name,geometry,style,shapes=[]] of parts){
    if(names.has(name))throw new Error(`To deler heter ${name}`);
    names.add(name);
    const whole=list=>Array.isArray(list)?mergeGeometries(list.flat(9).map(clean),false):list;
    const g=whole(geometry),id=JSON.stringify(style);
    if(!materials.has(id)){
      const c=new THREE.Color(style.color),alpha=style.opacity??1;
      materials.set(id,doc.createMaterial().setBaseColorFactor([c.r,c.g,c.b,alpha]).setMetallicFactor(style.metalness??0)
        .setRoughnessFactor(style.roughness??.5).setAlphaMode(alpha<1?"BLEND":"OPAQUE").setDoubleSided(true));
    }
    const position=new Float32Array(g.getAttribute("position").array),index=Array.from(g.index.array),count=position.length/3;
    const base=normals(position,index);
    const primitive=doc.createPrimitive().setAttribute("POSITION",vec(position)).setAttribute("NORMAL",vec(base))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(new (count>65535?Uint32Array:Uint16Array)(index)).setBuffer(buffer)).setMaterial(materials.get(id));
    for(const shape of shapes){
      const other=new Float32Array(whole(shape).getAttribute("position").array);
      if(other.length!==position.length)throw new Error(`${name}: formene har ulikt antall punkter`);
      const turned=normals(other,index);
      primitive.addTarget(doc.createPrimitiveTarget().setAttribute("POSITION",vec(other.map((v,i)=>v-position[i]))).setAttribute("NORMAL",vec(turned.map((v,i)=>v-base[i]))));
    }
    scene.addChild(doc.createNode(name).setExtras({body:name}).setMesh(doc.createMesh(name).addPrimitive(primitive).setWeights(shapes.map(()=>0))));
  }
  await doc.transform(quantize({quantizePosition:14,quantizeNormal:8}));
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({"meshopt.encoder":MeshoptEncoder});
  await io.write(path,doc);
  const {statSync}=await import("node:fs");
  console.log(path.split("/").at(-1),(statSync(path).size/1024|0)+" kB",[...names].length,"deler");
}

/** A band round the +X axis, drawn on round the circle: glue and sealant, radius(x). */
export function collar(x0,x1,radius,thick,{nu=72,nv=10,from=0,to=1}={}){
  return shell(nu,nv,(u,v)=>{const x=lerp(x0,x1,v),a=-lerp(from,to,u)*TAU,r=radius(x);return V(x,Math.cos(a)*r,Math.sin(a)*r)},thick);
}
/** A kitchen timer: face, four marks and a hand that turns round the middle. */
export function clock(r=.028){
  return {face:join(aim(cyl(r,.01,{seg:40,round:.003}),[0,0,1],[0,0,0]),torus(r,.0028,{seg:48}).translate(0,0,.005)),
    marks:join([0,1,2,3].map(i=>{const a=i*PI/2;return at(rbox(.0022,.006,.002,.0008),{p:[Math.sin(a)*r*.72,Math.cos(a)*r*.72,.0058],r:[0,0,-a]})})),
    hand:join(at(rbox(.003,r*.75,.002,.001),{p:[0,r*.33,.0075]}),at(rbox(.002,r*.75,.001,.0004),{p:[0,-r*.33,.0062]}))};
}
