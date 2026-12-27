// Solids for 3D printing, in millimetres with z up as the part is printed. A mesh is {v:[[x,y,z]],f:[[a,b,c]]}
// with every corner shared, so it is closed and can be checked. No boolean operations: an extrusion carries
// bosses, pockets and through holes, and a loft makes rods and handles.

let triangulate=null;
/** The triangulation of three.js, handed in so this file can be read without it. */
export const useThree=T=>{
  triangulate=(outer,holes)=>T.ShapeUtils.triangulateShape(outer.map(([x,y])=>new T.Vector2(x,y)),holes.map(hole=>hole.map(([x,y])=>new T.Vector2(x,y))));
};

export const area=poly=>poly.reduce((sum,[x,y],i)=>{const [u,v]=poly[(i+1)%poly.length];return sum+x*v-u*y},0)/2;
const ccw=poly=>area(poly)>0?poly:[...poly].reverse();
const cw=poly=>area(poly)<0?poly:[...poly].reverse();
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

/* ---------- outlines ---------- */
/** Points on a circle from angle a0 to a1 (degrees), either way round. */
export const arc=(cx,cy,r,a0,a1,n=Math.max(4,Math.ceil(Math.abs(a1-a0)/360*96)))=>
  Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]});
export const circle=(cx,cy,r,n=96)=>arc(cx,cy,r,0,360,n).slice(0,n);
export const rect=(cx,cy,w,h,r=0)=>{
  const x=w/2,y=h/2;r=Math.min(r,x-.01,y-.01);
  if(r<=0)return [[cx-x,cy-y],[cx+x,cy-y],[cx+x,cy+y],[cx-x,cy+y]];
  return [...arc(cx+x-r,cy-y+r,r,-90,0,16),...arc(cx+x-r,cy+y-r,r,0,90,16),...arc(cx-x+r,cy+y-r,r,90,180,16),...arc(cx-x+r,cy-y+r,r,180,270,16)];
};
/** Drops points that lie on a straight line or on top of the one before; the triangulation cannot use them. */
export function clean(poly,eps=1e-4){
  let out=poly.filter((p,i)=>dist(p,poly[(i+1)%poly.length])>.005);
  for(let again=true;again&&out.length>3;){
    again=false;
    out=out.filter((p,i,list)=>{
      if(again)return true;
      const a=list[(i+list.length-1)%list.length],b=list[(i+1)%list.length];
      const off=Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/(dist(a,b)||1);
      if(off<eps){again=true;return false}
      return true;
    });
  }
  return out;
}
/** Rounds every sharp corner with radius `r`, by walking back along both sides of it. Corners that `keep`
 *  names stay sharp: a sharp corner survives an inset, a rounding smaller than the inset folds over. */
export function fillet(poly,r,keep=()=>false){
  const n=poly.length,out=[];
  const turn=i=>{
    const a=poly[(i+n-1)%n],p=poly[i],b=poly[(i+1)%n];
    let d=Math.atan2(b[1]-p[1],b[0]-p[0])-Math.atan2(p[1]-a[1],p[0]-a[0]);
    while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
    return Math.abs(d);
  };
  const sharp=poly.map((p,i)=>turn(i)>.35&&!keep(p));
  /* The point a way `length` from corner i, going `step` round; stops short of the next sharp corner's share. */
  const walk=(i,step,length)=>{
    const trail=[];
    let at=poly[i],left=length,k=i;
    for(let guard=0;guard<n;guard++){
      const next=(k+step+n)%n,far=poly[next],long=dist(at,far),share=sharp[next]?long/2:long;
      if(left<=share){const f=left/(long||1);return {point:[at[0]+(far[0]-at[0])*f,at[1]+(far[1]-at[1])*f],trail}}
      if(sharp[next]){const f=share/(long||1);return {point:[at[0]+(far[0]-at[0])*f,at[1]+(far[1]-at[1])*f],trail}}
      left-=long;at=far;k=next;trail.push(next);
    }
    return {point:at,trail};
  };
  const eaten=new Set(),curves=new Map();
  for(let i=0;i<n;i++){
    if(!sharp[i])continue;
    const length=r*Math.tan(Math.min(turn(i),2.6)/2),back=walk(i,-1,length),on=walk(i,1,length),p=poly[i];
    for(const k of [...back.trail,...on.trail])eaten.add(k);
    const steps=Math.max(3,Math.ceil(turn(i)*10));
    curves.set(i,Array.from({length:steps+1},(_,j)=>{const t=j/steps,s=1-t;return [0,1].map(d=>s*s*back.point[d]+2*s*t*p[d]+t*t*on.point[d])}));
  }
  for(let i=0;i<n;i++){
    if(curves.has(i))out.push(...curves.get(i));
    else if(!eaten.has(i))out.push(poly[i]);
  }
  return clean(out);
}
/** Moves every side `d` into the material, which is to the left of an outline (outer CCW, holes CW). */
export function inset(poly,d){
  if(!d)return poly;
  const n=poly.length;
  const normal=(a,b)=>{const l=dist(a,b)||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]};
  return poly.map((p,i)=>{
    const u=normal(poly[(i+n-1)%n],p),v=normal(p,poly[(i+1)%n]),k=Math.max(.35,1+u[0]*v[0]+u[1]*v[1]);
    return [p[0]+d*(u[0]+v[0])/k,p[1]+d*(u[1]+v[1])/k];
  });
}

/* ---------- the builder ---------- */
function builder(){
  const v=[],f=[],seen=new Map();
  const point=(x,y,z)=>{
    const key=`${Math.round(x*2e4)},${Math.round(y*2e4)},${Math.round(z*2e4)}`;
    let at=seen.get(key);
    if(at===undefined){at=v.push([x,y,z])-1;seen.set(key,at)}
    return at;
  };
  const tri=(a,b,c)=>{if(a!==b&&b!==c&&c!==a)f.push([a,b,c])};
  const ring=(poly,z)=>poly.map(([x,y])=>point(x,y,z));
  /** Between two rings of the same outline: the normal points to the right of the way round. */
  const wall=(low,high)=>{for(let i=0;i<low.length;i++){const j=(i+1)%low.length;tri(low[i],low[j],high[j]);tri(low[i],high[j],high[i])}};
  const cap=(outer,holes,z,up)=>{
    const all=[outer,...holes].flat(),ids=all.map(([x,y])=>point(x,y,z));
    for(const [a,b,c] of triangulate(outer,holes)){
      const [p,q,r]=[all[a],all[b],all[c]],turned=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]);
      if((turned>0)===up)tri(ids[a],ids[b],ids[c]);else tri(ids[a],ids[c],ids[b]);
    }
  };
  return {v,f,point,tri,ring,wall,cap};
}

/** A triangle with its three corners in a row is taken out: its neighbour across the long side is split at
 *  the middle corner, so the mesh stays closed. */
function unflatten(v,f){
  const cross=([i,j,k])=>{const a=v[i],u=v[j].map((x,d)=>x-a[d]),w=v[k].map((x,d)=>x-a[d]);return Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])};
  const long=(i,j)=>Math.hypot(...v[i].map((x,d)=>x-v[j][d]));
  for(let guard=0;guard<400;guard++){
    const at=f.findIndex(t=>cross(t)<1e-6);
    if(at<0)break;
    const t=f[at],s=[0,1,2].reduce((best,i)=>long(t[i],t[(i+1)%3])>long(t[best],t[(best+1)%3])?i:best,0);
    const a=t[s],b=t[(s+1)%3],c=t[(s+2)%3];
    const near=f.findIndex(o=>o!==t&&[0,1,2].some(i=>o[i]===b&&o[(i+1)%3]===a));
    if(near<0)break;
    const d=f[near].find(i=>i!==a&&i!==b);
    f[near]=[b,c,d];f[at]=[c,a,d];
  }
  return f;
}

const BEVEL=4;
/** How far in and how high the k-th ring of a rounded edge of size b is. */
const round=(b,k)=>{const a=k/BEVEL*Math.PI/2;return [b*(1-Math.sin(a)),b*(1-Math.cos(a))]};

/** An extrusion. {outline,holes,z0,z1,bevel,features}. A feature is {outline,z,bevel,features}: its face at
 *  height z, above its parent a boss and below a pocket; features must lie inside the parent's face. */
export function extrude({outline,holes=[],z0=0,z1,bevel=0,features=[]}){
  const b=builder(),outer=clean(ccw(outline)),inner=holes.map(hole=>clean(cw(hole)));
  const b1=Math.min(bevel,(z1-z0)/2.2);
  const at=(k,z)=>{const [d]=round(b1,k);return [inset(outer,d),inner.map(hole=>inset(hole,d)),z]};
  /* rings from the bottom up */
  const levels=b1?[...Array.from({length:BEVEL+1},(_,k)=>at(k,z0+round(b1,k)[1])),...Array.from({length:BEVEL+1},(_,k)=>at(BEVEL-k,z1-round(b1,BEVEL-k)[1]))]:
    [[outer,inner,z0],[outer,inner,z1]];
  for(let i=1;i<levels.length;i++){
    const [o0,h0,za]=levels[i-1],[o1,h1,zb]=levels[i];
    b.wall(b.ring(o0,za),b.ring(o1,zb));
    h0.forEach((hole,j)=>b.wall(b.ring(hole,za),b.ring(h1[j],zb)));
  }
  b.cap(levels[0][0],levels[0][1],z0,false);
  const face=(edge,through,z,children)=>{
    const list=children.map(child=>({...child,line:clean(ccw(child.outline))}));
    b.cap(edge,[...through,...list.map(child=>cw(child.line))],z,true);
    for(const child of list){
      if(child.z>z){
        const r=Math.min(child.bevel||0,(child.z-z)/1.2);
        const rings=[[child.line,z],...r?Array.from({length:BEVEL+1},(_,k)=>{const [d,h]=round(r,BEVEL-k);return [inset(child.line,d),child.z-h]}):[[child.line,child.z]]];
        for(let i=1;i<rings.length;i++)b.wall(b.ring(...rings[i-1]),b.ring(...rings[i]));
        face(rings.at(-1)[0],[],child.z,child.features||[]);
      }else{
        const back=cw(child.line);
        b.wall(b.ring(back,child.z),b.ring(back,z));
        face(child.line,[],child.z,child.features||[]);
      }
    }
  };
  const [top,topHoles]=levels.at(-1);
  face(top,topHoles,z1,features);
  return {v:b.v,f:unflatten(b.v,b.f)};
}

/** A rod or handle along x, flat underneath to print lying down. sections: [{x,w,h,r}]: width, height and
 *  how round the corners are (0 to 1). */
export function loft(sections){
  const b=builder();
  const rings=sections.map(({x,w,h,r=1})=>{
    const c=Math.min(w,h)/2*Math.min(.999,Math.max(.05,r));
    const loop=[[w/2-c,c,-90],[w/2-c,h-c,0],[-w/2+c,h-c,90],[-w/2+c,c,180]].flatMap(([y,z,from])=>
      Array.from({length:17},(_,i)=>{const a=(from+i*90/16)*Math.PI/180;return [y+Math.cos(a)*c,z+Math.sin(a)*c]}));
    return loop.map(([y,z])=>b.point(x,y,z));
  });
  for(let i=1;i<rings.length;i++){
    const p=rings[i-1],q=rings[i];
    for(let j=0;j<p.length;j++){const k=(j+1)%p.length;b.tri(p[j],p[k],q[k]);b.tri(p[j],q[k],q[j])}
  }
  for(const [ring,first] of [[rings[0],true],[rings.at(-1),false]]){
    const ids=[...new Set(ring)];
    const mid=ids.reduce((sum,i)=>sum.map((v,d)=>v+b.v[i][d]/ids.length),[0,0,0]),centre=b.point(...mid);
    for(let j=0;j<ring.length;j++){const k=(j+1)%ring.length;first?b.tri(centre,ring[k],ring[j]):b.tri(centre,ring[j],ring[k])}
  }
  return {v:b.v,f:b.f};
}

export const merge=(...meshes)=>{
  const v=[],f=[];
  for(const mesh of meshes.flat()){const from=v.length;for(const p of mesh.v)v.push(p);for(const t of mesh.f)f.push(t.map(i=>i+from))}
  return {v,f};
};
export const move=(mesh,dx=0,dy=0,dz=0)=>({v:mesh.v.map(([x,y,z])=>[x+dx,y+dy,z+dz]),f:mesh.f});

/* ---------- letters ---------- */
/* Own 5 x 7 letters, one number per row, bit 4 to the left. */
const FONT={A:"ehhvhhh",B:"uhhuhhu",C:"ehggghe",D:"uhhhhhu",E:"vgguggv",F:"vgguggg",G:"ehgnhhf",H:"hhhvhhh",I:"e44444e",J:"72222ic",K:"hikokih",L:"ggggggv",
  M:"hrllhhh",N:"hhpljhh",O:"ehhhhhe",P:"uhhuggg",Q:"ehhhlid",R:"uhhukih",S:"fgge11u",T:"v444444",U:"hhhhhhe",V:"hhhhha4",W:"hhhllla",X:"hha4ahh",Y:"hha4444",Z:"v1248gv",
  "Æ":"famvmmn","Ø":"dijlphm".replace("m","m"),"Å":"4a4ehvh",0:"ehjlphe",1:"4c4444e",2:"eh1248v",3:"v2421he",4:"26aiv22",5:"vgu11he",6:"68guhhe",7:"v124888",8:"ehhehhe",9:"ehhf12c",
  "-":"000e000",".":"00000cc","/":"0122480"," ":"0000000"};
const rows=char=>[...(FONT[char]||FONT["-"])].map(c=>parseInt(c,32));
export const textWidth=(text,px)=>(text.length*6-1)*px;

/** The outlines of a word as pixel areas: [{outer,holes}], centred on 0,0, one letter pixel `px` wide. */
export function letters(text,px){
  const S=3,W=text.length*6*S,H=7*S,cell=new Uint8Array(W*H);
  const get=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&cell[y*W+x];
  [...text.toUpperCase()].forEach((char,n)=>rows(char).forEach((bits,row)=>{
    for(let col=0;col<5;col++)if(bits&16>>col)for(let i=0;i<S;i++)for(let j=0;j<S;j++)cell[(H-1-row*S-j)*W+(n*6+col)*S+i]=1;
  }));
  /* Two areas that only meet at a corner would not print as one, nor make a closed mesh. */
  for(let again=true;again;){
    again=false;
    for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
      const a=get(x,y),b=get(x+1,y),c=get(x,y+1),d=get(x+1,y+1);
      if(a&&d&&!b&&!c){cell[y*W+x+1]=1;again=true}
      if(b&&c&&!a&&!d){cell[y*W+x]=1;again=true}
    }
  }
  const next=new Map();
  const edge=(x0,y0,x1,y1)=>next.set(`${x0},${y0}`,[x1,y1]);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(get(x,y)){
    if(!get(x,y-1))edge(x,y,x+1,y);
    if(!get(x+1,y))edge(x+1,y,x+1,y+1);
    if(!get(x,y+1))edge(x+1,y+1,x,y+1);
    if(!get(x-1,y))edge(x,y+1,x,y);
  }
  const loops=[];
  while(next.size){
    let [key]=next.keys();
    const loop=[];
    while(next.has(key)){const to=next.get(key);next.delete(key);loop.push(to);key=`${to[0]},${to[1]}`}
    const step=px/S,wide=textWidth(text,px);
    loops.push(clean(loop.map(([x,y])=>[x*step-wide/2,y*step-7*px/2])));
  }
  const outers=loops.filter(loop=>area(loop)>0).map(outer=>({outer,holes:[],size:area(outer)}));
  const inside=([x,y],poly)=>poly.reduce((odd,[ax,ay],i)=>{const [bx,by]=poly[(i+1)%poly.length];return (ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax?!odd:odd},false);
  for(const hole of loops.filter(loop=>area(loop)<0)){
    const mid=[(hole[0][0]+hole[1][0])/2,(hole[0][1]+hole[1][1])/2];
    // Just outside the hole is material of exactly one outline, the smallest that holds it.
    outers.filter(o=>inside(mid,o.outer)).sort((a,b)=>a.size-b.size)[0]?.holes.push(hole);
  }
  return outers;
}
/** A word cut into a face at height `top`, `depth` deep: features for `extrude`. `angle` in degrees. */
export function engrave(text,{x=0,y=0,px=.6,angle=0,top,depth=.6}){
  const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  // A hair off straight lines, so that no three corners of different letters are exactly in a row.
  let n=0;
  const place=poly=>poly.map(([u,v])=>{n++;const du=u+Math.sin(n*12.9898)*4e-4,dv=v+Math.sin(n*78.233)*4e-4;return [x+du*c-dv*s,y+du*s+dv*c]});
  return letters(text,px).map(({outer,holes})=>({outline:place(outer),z:top-depth,features:holes.map(hole=>({outline:place(hole).reverse(),z:top}))}));
}

/* ---------- checks and files ---------- */
/** Volume in mm³, box, and what is wrong: edges not met exactly once each way, and triangles without area. */
export function inspect({v,f}){
  const edges=new Map();
  let volume=0,flat=0;
  for(const [i,j,k] of f){
    const a=v[i],b=v[j],c=v[k];
    for(const [p,q] of [[i,j],[j,k],[k,i]])edges.set(`${p}>${q}`,(edges.get(`${p}>${q}`)||0)+1);
    const u=[0,1,2].map(d=>b[d]-a[d]),w=[0,1,2].map(d=>c[d]-a[d]);
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    if(Math.hypot(...n)<1e-7)flat++;
    volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
  }
  let open=0;
  for(const [key,count] of edges){const [p,q]=key.split(">");if(count!==1||edges.get(`${q}>${p}`)!==1)open++}
  const min=[0,1,2].map(d=>v.reduce((m,p)=>Math.min(m,p[d]),Infinity)),max=[0,1,2].map(d=>v.reduce((m,p)=>Math.max(m,p[d]),-Infinity));
  return {volume,open,flat,min,max,size:max.map((m,d)=>m-min[d])};
}

export function stl({v,f},title="verktoy"){
  const data=new DataView(new ArrayBuffer(84+f.length*50));
  [...title.slice(0,79)].forEach((c,i)=>data.setUint8(i,c.charCodeAt(0)&127));
  data.setUint32(80,f.length,true);
  let at=84;
  for(const [i,j,k] of f){
    const a=v[i],b=v[j],c=v[k],u=[0,1,2].map(d=>b[d]-a[d]),w=[0,1,2].map(d=>c[d]-a[d]);
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;
    for(const value of [...n.map(x=>x/l),...a,...b,...c]){data.setFloat32(at,value,true);at+=4}
    at+=2;
  }
  return new Uint8Array(data.buffer);
}

const CRC=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=data=>{let c=0xffffffff;for(const byte of data)c=CRC[(c^byte)&255]^(c>>>8);return (c^0xffffffff)>>>0};
/** A zip without compression. files: [[name,string or bytes]]. */
export function zip(files){
  const text=new TextEncoder(),parts=[],central=[];
  let offset=0;
  for(const [name,content] of files){
    const data=typeof content==="string"?text.encode(content):content,label=text.encode(name),crc=crc32(data);
    const head=new DataView(new ArrayBuffer(30));
    // Version 20, names in UTF-8, stored, 1 January 2026.
    [[0,0x04034b50,4],[4,20,2],[6,0x800,2],[12,0x5c21,2],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,label.length,2]].forEach(([at,value,size])=>head[size===4?"setUint32":"setUint16"](at,value,true));
    const entry=new DataView(new ArrayBuffer(46));
    [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[14,0x5c21,2],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,label.length,2],[42,offset,4]].forEach(([at,value,size])=>entry[size===4?"setUint32":"setUint16"](at,value,true));
    parts.push(new Uint8Array(head.buffer),label,data);central.push(new Uint8Array(entry.buffer),label);
    offset+=30+label.length+data.length;
  }
  const size=central.reduce((sum,part)=>sum+part.length,0),end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,size,true);end.setUint32(16,offset,true);
  const all=[...parts,...central,new Uint8Array(end.buffer)],out=new Uint8Array(all.reduce((sum,part)=>sum+part.length,0));
  let at=0;
  for(const part of all){out.set(part,at);at+=part.length}
  return out;
}
export function threeMF({v,f}){
  const n=x=>+x.toFixed(4);
  const model=`<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><object id="1" type="model"><mesh><vertices>${v.map(([x,y,z])=>`<vertex x="${n(x)}" y="${n(y)}" z="${n(z)}"/>`).join("")}</vertices><triangles>${f.map(([a,b,c])=>`<triangle v1="${a}" v2="${b}" v3="${c}"/>`).join("")}</triangles></mesh></object></resources><build><item objectid="1"/></build></model>`;
  return zip([["[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`],
    ["_rels/.rels",`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`],
    ["3D/3dmodel.model",model]]);
}
