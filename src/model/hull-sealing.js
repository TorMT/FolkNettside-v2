// «Tett modellen»: turns an imported hull surface into one closed, outward-oriented surface.
// Works on a copy in world metres. Exact repairs first (only vertices closer than the stated
// gap are merged, everything else keeps its place). When the bodies overlap or a repair is not
// possible, the surface is rebuilt on a grid ("voxel") and the grid spacing is reported.
import {validateHydroGeometry} from "./hull-surface-validator.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {inspectMeshIntersections} from "./mesh-intersections.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {previewComponentMeshRepair} from "./mesh-repair.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>Math.hypot(a[0],a[1],a[2]);

/* ---------- basic mesh helpers. A mesh is {p:number[], f:number[], n:Uint8Array-like new flags} ---------- */
const point=(p,i)=>[p[3*i],p[3*i+1],p[3*i+2]];
function boundsOf(p,ids=null){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  const count=ids?ids.length:p.length/3;
  for(let k=0;k<count;k++){
    const i=ids?ids[k]:k;
    for(let d=0;d<3;d++){const v=p[3*i+d];if(v<min[d])min[d]=v;if(v>max[d])max[d]=v}
  }
  return {min,max,size:[max[0]-min[0],max[1]-min[1],max[2]-min[2]]};
}
function faceCross(p,f,t){
  const a=point(p,f[3*t]);
  return cross(sub(point(p,f[3*t+1]),a),sub(point(p,f[3*t+2]),a));
}
export function meshVolume(p,f,faces=null,origin=null){
  const o=origin||[p[0]||0,p[1]||0,p[2]||0];
  let six=0;
  const count=faces?faces.length:f.length/3;
  for(let k=0;k<count;k++){
    const t=faces?faces[k]:k;
    const a=sub(point(p,f[3*t]),o),b=sub(point(p,f[3*t+1]),o),c=sub(point(p,f[3*t+2]),o);
    six+=dot(a,cross(b,c));
  }
  return six/6;
}
const meshArea=(p,f,faces=null)=>{
  let area=0;const count=faces?faces.length:f.length/3;
  for(let k=0;k<count;k++)area+=len(faceCross(p,f,faces?faces[k]:k))/2;
  return area;
};
const EDGE=4194304; // vertex ids stay below 2^22, so a pair fits in one safe number
const edgeKey=(a,b)=>a<b?a*EDGE+b:b*EDGE+a;
function edgeMap(f){
  const edges=new Map();
  for(let t=0;t<f.length/3;t++)for(let k=0;k<3;k++){
    const a=f[3*t+k],b=f[3*t+(k+1)%3],key=edgeKey(a,b);
    const list=edges.get(key);
    if(list)list.push(t);else edges.set(key,[t]);
  }
  return edges;
}
export function edgeCounts(f){
  let boundary=0,nonManifold=0;
  for(const faces of edgeMap(f).values()){
    if(faces.length===1)boundary++;else if(faces.length>2)nonManifold++;
  }
  return {boundary,nonManifold};
}

/* ---------- welding ---------- */
// Spatial hash: representative points closer than `tolerance` share one id.
function clusterPoints(p,ids,tolerance){
  const cell=tolerance*4,cells=new Map(),target=new Map();
  const hash=(x,y,z)=>(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))|0;
  const o=[p[0],p[1],p[2]];
  for(const i of ids){
    const q=[(p[3*i]-o[0])/cell,(p[3*i+1]-o[1])/cell,(p[3*i+2]-o[2])/cell];
    const base=q.map(Math.floor);
    const spans=q.map((v,d)=>{const s=[base[d]];if(v-base[d]<.25)s.push(base[d]-1);else if(v-base[d]>.75)s.push(base[d]+1);return s});
    let best=-1,bestDistance=tolerance;
    for(const x of spans[0])for(const y of spans[1])for(const z of spans[2]){
      for(const j of cells.get(hash(x,y,z))||[]){
        const distance=Math.hypot(p[3*i]-p[3*j],p[3*i+1]-p[3*j+1],p[3*i+2]-p[3*j+2]);
        if(distance<=bestDistance){best=j;bestDistance=distance}
      }
    }
    if(best>=0){target.set(i,best);continue}
    const key=hash(base[0],base[1],base[2]);
    const list=cells.get(key);
    if(list)list.push(i);else cells.set(key,[i]);
  }
  return target;
}
function compact(p,f,flags){
  const map=new Int32Array(p.length/3).fill(-1),positions=[],faces=[],kept=[];
  for(let t=0;t<f.length/3;t++){
    const a=f[3*t],b=f[3*t+1],c=f[3*t+2];
    if(a===b||b===c||a===c)continue;
    for(const v of [a,b,c]){
      if(map[v]<0){map[v]=positions.length/3;positions.push(p[3*v],p[3*v+1],p[3*v+2])}
      faces.push(map[v]);
    }
    kept.push(flags?flags[t]:0);
  }
  return {p:positions,f:faces,n:kept};
}
function dropFlat(mesh,scale){
  const {p,f,n}=mesh,faces=[],flags=[];
  let dropped=0;
  const limit=Math.max(1e-15,scale*scale*1e-14);
  for(let t=0;t<f.length/3;t++){
    if(f[3*t]===f[3*t+1]||f[3*t+1]===f[3*t+2]||f[3*t]===f[3*t+2]||len(faceCross(p,f,t))<=limit){dropped++;continue}
    faces.push(f[3*t],f[3*t+1],f[3*t+2]);flags.push(n[t]);
  }
  return {mesh:{p,f:faces,n:flags},dropped};
}
function remap(mesh,target){
  if(!target.size)return mesh;
  const f=mesh.f.map(v=>target.has(v)?target.get(v):v);
  return compact(mesh.p,f,mesh.n);
}

/* ---------- duplicate and doubled faces ---------- */
function removeDuplicates(mesh){
  const {p,f,n}=mesh,groups=new Map(),count=f.length/3;
  for(let t=0;t<count;t++){
    const v=[f[3*t],f[3*t+1],f[3*t+2]];
    const s=[...v].sort((a,b)=>a-b);
    const key=s[0]+","+s[1]+","+s[2];
    // +1 when (a,b,c) is an even permutation of the sorted order.
    const even=(v[0]===s[0]&&v[1]===s[1])||(v[0]===s[1]&&v[1]===s[2])||(v[0]===s[2]&&v[1]===s[0]);
    const group=groups.get(key);
    if(group)group.push({t,even});else groups.set(key,[{t,even}]);
  }
  let pairs=0;
  for(const g of groups.values())if(g.some(x=>x.even)&&g.some(x=>!x.even))pairs++;
  // A file where nearly every face has a mirrored twin is a double sided export, not internal walls.
  const doubleSided=pairs>0&&pairs>.9*groups.size;
  const keep=new Uint8Array(count);
  let duplicates=0,internal=0;
  for(const g of groups.values()){
    if(g.length===1){keep[g[0].t]=1;continue}
    const opposite=g.some(x=>x.even)&&g.some(x=>!x.even);
    if(opposite&&!doubleSided){internal+=g.length;continue}
    keep[g[0].t]=1;duplicates+=g.length-1;
  }
  const faces=[],flags=[];
  for(let t=0;t<count;t++)if(keep[t]){faces.push(f[3*t],f[3*t+1],f[3*t+2]);flags.push(n[t])}
  return {mesh:{p,f:faces,n:flags},duplicates,internal};
}

/* ---------- gaps and T-junctions ---------- */
function boundaryEdgeList(f){
  const edges=edgeMap(f),out=[],list=[];
  for(const faces of edges.values())if(faces.length===1)out.push(faces[0]);
  for(const t of new Set(out))for(let k=0;k<3;k++){
    const a=f[3*t+k],b=f[3*t+(k+1)%3];
    if(edges.get(edgeKey(a,b)).length===1)list.push({t,k,a,b});
  }
  return list;
}
function closeGaps(mesh,gap){
  const edges=boundaryEdgeList(mesh.f);
  if(!edges.length)return {mesh,merged:0};
  const ids=[...new Set(edges.flatMap(e=>[e.a,e.b]))];
  const target=clusterPoints(mesh.p,ids,gap);
  return {mesh:remap(mesh,target),merged:target.size};
}
function splitTJunctions(mesh,gap){
  let splits=0;
  for(let pass=0;pass<4;pass++){
    const {p,f,n}=mesh,edges=boundaryEdgeList(f);
    if(!edges.length||edges.length>200000)break;
    const ids=[...new Set(edges.flatMap(e=>[e.a,e.b]))];
    // Vertices sorted along the longest axis: a segment only looks at its own slab.
    const size=boundsOf(p,ids).size,axis=size.indexOf(Math.max(...size));
    ids.sort((a,b)=>p[3*a+axis]-p[3*b+axis]);
    const values=ids.map(i=>p[3*i+axis]);
    const first=v=>{let lo=0,hi=values.length;while(lo<hi){const m=(lo+hi)>>1;if(values[m]<v)lo=m+1;else hi=m}return lo};
    const work=new Map();
    let budget=4e7;
    for(const e of edges){
      if(work.has(e.t))continue;
      const a=point(p,e.a),b=point(p,e.b),ab=sub(b,a),length2=dot(ab,ab);
      if(!(length2>0))continue;
      const hits=[],end=Math.max(a[axis],b[axis])+gap;
      for(let i=first(Math.min(a[axis],b[axis])-gap);i<ids.length&&values[i]<=end&&budget-->0;i++){
        const v=ids[i];
        if(v===e.a||v===e.b||v===f[3*e.t+(e.k+2)%3])continue;
        const av=sub(point(p,v),a),s=dot(av,ab)/length2;
        if(s<=1e-9||s>=1-1e-9)continue;
        if(len(sub(av,[ab[0]*s,ab[1]*s,ab[2]*s]))<=gap)hits.push({v,s});
      }
      if(hits.length)work.set(e.t,{edge:e,hits:hits.sort((x,y)=>x.s-y.s)});
    }
    if(!work.size)break;
    const faces=[],flags=[];
    for(let t=0;t<f.length/3;t++){
      const w=work.get(t);
      if(!w){faces.push(f[3*t],f[3*t+1],f[3*t+2]);flags.push(n[t]);continue}
      const apex=f[3*t+(w.edge.k+2)%3];
      let previous=w.edge.a;
      for(const next of [...w.hits.map(h=>h.v),w.edge.b]){faces.push(previous,next,apex);flags.push(n[t]);previous=next}
      splits+=w.hits.length;
    }
    mesh=compact(p,faces,flags);
  }
  return {mesh,splits};
}

/* ---------- orientation and shells ---------- */
/** Consistent winding over manifold edges. Returns the shells as lists of faces. */
function orient(mesh){
  const {f}=mesh,edges=edgeMap(f),count=f.length/3;
  const seen=new Uint8Array(count),turned=new Uint8Array(count),shells=[];
  const direction=(t,a,b)=>{
    for(let k=0;k<3;k++)if(f[3*t+k]===a&&f[3*t+(k+1)%3]===b)return 1;
    return -1;
  };
  const flip=t=>{const x=f[3*t+1];f[3*t+1]=f[3*t+2];f[3*t+2]=x;turned[t]^=1};
  for(let start=0;start<count;start++){
    if(seen[start])continue;
    seen[start]=1;
    const shell=[start];
    for(let head=0;head<shell.length;head++){
      const t=shell[head];
      for(let k=0;k<3;k++){
        const a=f[3*t+k],b=f[3*t+(k+1)%3],list=edges.get(edgeKey(a,b));
        if(list.length!==2)continue;
        const other=list[0]===t?list[1]:list[0];
        if(seen[other])continue;
        if(direction(other,a,b)===1)flip(other);
        seen[other]=1;shell.push(other);
      }
    }
    shells.push(shell);
  }
  return {shells,turned};
}
const flipFaces=(f,faces)=>{for(const t of faces){const x=f[3*t+1];f[3*t+1]=f[3*t+2];f[3*t+2]=x}};

/* ---------- ray casting ---------- */
const RAYS=[[.8017,.5345,.2673],[-.3015,.9045,.3015],[.2357,-.2357,.9428]];
/** Majority of three rays: is the point inside the surface made of `faces`? */
function inside(p,f,faces,q){
  let votes=0;
  for(const dir of RAYS){
    let hits=0;
    for(const t of faces){
      const a=point(p,f[3*t]),e1=sub(point(p,f[3*t+1]),a),e2=sub(point(p,f[3*t+2]),a);
      const h=cross(dir,e2),det=dot(e1,h);
      if(Math.abs(det)<1e-20)continue;
      const s=sub(q,a),u=dot(s,h)/det;
      if(u<0||u>1)continue;
      const g=cross(s,e1),v=dot(dir,g)/det;
      if(v<0||u+v>1)continue;
      if(dot(e2,g)/det>0)hits++;
    }
    votes+=hits&1;
  }
  return votes>=2;
}

/* ---------- internal walls on non-manifold edges ---------- */
function removeInnerPatches(mesh,scale){
  let removed=0;
  if(mesh.f.length/3>400000)return {mesh,removed};
  const {shells:patches}=orient(mesh);
  if(patches.length<2||patches.length>64)return {mesh,removed};
  const {p,f,n}=mesh;
  const areas=patches.map(patch=>meshArea(p,f,patch));
  const order=patches.map((_,i)=>i).sort((a,b)=>areas[a]-areas[b]);
  const alive=new Set(patches.map((_,i)=>i));
  for(const i of order){
    let largest=patches[i][0],best=0;
    for(const t of patches[i]){const a=len(faceCross(p,f,t));if(a>best){best=a;largest=t}}
    const normal=faceCross(p,f,largest),length=len(normal),eps=scale*1e-4;
    if(!length)continue;
    const c=[0,1,2].map(d=>(p[3*f[3*largest]+d]+p[3*f[3*largest+1]+d]+p[3*f[3*largest+2]+d])/3);
    const rest=[];
    for(const j of alive)if(j!==i)for(const t of patches[j])rest.push(t);
    if([1,-1].every(side=>inside(p,f,rest,c.map((v,d)=>v+side*eps*normal[d]/length)))){
      alive.delete(i);removed+=patches[i].length;
    }
  }
  if(!removed)return {mesh,removed};
  const faces=[],flags=[];
  for(const i of alive)for(const t of patches[i]){faces.push(f[3*t],f[3*t+1],f[3*t+2]);flags.push(n[t])}
  return {mesh:compact(p,faces,flags),removed};
}

/* ---------- half hull ---------- */
function halfHullPlane(mesh,gap){
  const {p,f}=mesh,box=boundsOf(p),edges=boundaryEdgeList(f);
  if(!edges.length||!(box.size[1]>0)||!(box.size[0]>0))return null;
  const tolerance=Math.max(gap,box.size[1]*1e-4);
  for(const plane of [box.min[1],box.max[1]]){
    const on=v=>Math.abs(p[3*v+1]-plane)<=tolerance;
    const centre=edges.filter(e=>on(e.a)&&on(e.b));
    if(!centre.length)continue;
    const ids=centre.flatMap(e=>[e.a,e.b]),span=boundsOf(p,ids);
    // The keel line of a half hull runs along the plane, down at the bottom. A deck edge does not.
    const reachesKeel=span.min[2]<=box.min[2]+box.size[2]*.15&&span.size[2]>=box.size[2]*.5;
    if(!reachesKeel||span.size[0]<box.size[0]*.7)continue;
    // A full hull closed by a centre plane face is not a half hull.
    let flat=0;
    const exact=v=>Math.abs(p[3*v+1]-plane)<=box.size[1]*1e-5;
    for(let t=0;t<f.length/3;t++)if(exact(f[3*t])&&exact(f[3*t+1])&&exact(f[3*t+2]))flat+=len(faceCross(p,f,t))/2;
    if(flat>meshArea(p,f)*.01)continue;
    return {plane,tolerance};
  }
  return null;
}
function mirrorHalf(mesh,{plane,tolerance}){
  const {p,f,n}=mesh,count=p.length/3;
  const positions=p.slice(),image=new Int32Array(count);
  for(let i=0;i<count;i++){
    if(Math.abs(p[3*i+1]-plane)<=tolerance){positions[3*i+1]=plane;image[i]=i;continue}
    image[i]=positions.length/3;
    positions.push(p[3*i],2*plane-p[3*i+1],p[3*i+2]);
  }
  const faces=f.slice(),flags=n.slice();
  for(let t=0;t<f.length/3;t++){
    faces.push(image[f[3*t]],image[f[3*t+2]],image[f[3*t+1]]);flags.push(n[t]);
  }
  return {p:positions,f:faces,n:flags};
}

/* ---------- capping ---------- */
/** Boundary loops, each in the direction the new faces must follow. */
function boundaryLoops(mesh){
  const next=new Map();
  for(const e of boundaryEdgeList(mesh.f)){
    if(!next.has(e.b))next.set(e.b,[]);
    next.get(e.b).push(e.a);
  }
  const loops=[];
  for(const [start,list] of next){
    while(list.length){
      const path=[start],at=new Map([[start,0]]);
      let current=start;
      for(;;){
        const out=next.get(current);
        if(!out?.length)break;
        const to=out.pop();
        if(at.has(to)){
          // Cut off the closed part; a loop that touches itself becomes two simple loops.
          const from=at.get(to),loop=path.splice(from+1);
          loop.unshift(to);
          for(const v of loop.slice(1))at.delete(v);
          if(loop.length>2)loops.push(loop);
          if(!from&&!next.get(to)?.length)break;
        }else{at.set(to,path.length);path.push(to)}
        current=to;
      }
    }
  }
  return loops;
}
function loopPlane(p,loop){
  const normal=[0,0,0],centre=[0,0,0];
  for(let i=0;i<loop.length;i++){
    const a=point(p,loop[i]),b=point(p,loop[(i+1)%loop.length]);
    normal[0]+=(a[1]-b[1])*(a[2]+b[2]);
    normal[1]+=(a[2]-b[2])*(a[0]+b[0]);
    normal[2]+=(a[0]-b[0])*(a[1]+b[1]);
    for(let d=0;d<3;d++)centre[d]+=a[d]/loop.length;
  }
  const length=len(normal);
  return {normal:length?normal.map(v=>v/length):[0,0,1],centre,area:length/2};
}
const flat2=(p,normal)=>{
  const axis=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs)));
  const u=(axis+1)%3,v=(axis+2)%3,sign=normal[axis]<0?-1:1;
  return i=>[p[3*i+u],sign*p[3*i+v]];
};
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function inPolygon(q,polygon){
  let odd=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[i],b=polygon[j];
    if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<a[0]+(q[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))odd=!odd;
  }
  return odd;
}
/** Join a hole to the outer ring with a double edge, so one ring remains. */
function bridge(outer,hole,at){
  let start=0;
  for(let i=1;i<hole.length;i++)if(at(hole[i])[0]>at(hole[start])[0])start=i;
  const m=at(hole[start]);
  const crosses=(a,b,c,d)=>turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0;
  const candidates=outer.map((v,i)=>({i,d:Math.hypot(at(v)[0]-m[0],at(v)[1]-m[1])})).sort((a,b)=>a.d-b.d);
  const visible=({i})=>[outer,hole].every(ring=>ring.every((v,k)=>!crosses(m,at(outer[i]),at(v),at(ring[(k+1)%ring.length]))));
  const best=(candidates.find(visible)||candidates[0]).i;
  return [...outer.slice(0,best+1),...hole.slice(start),...hole.slice(0,start+1),...outer.slice(best)];
}
/** Ear clipping in the loop's own plane. Collinear corners are kept, never cut to a flat triangle. */
function earClip(ring,at){
  const pts=ring.map(at),n=ring.length,prev=new Int32Array(n),after=new Int32Array(n);
  for(let i=0;i<n;i++){prev[i]=(i+n-1)%n;after[i]=(i+1)%n}
  let area=0;
  for(let i=0;i<n;i++)area+=pts[i][0]*pts[after[i]][1]-pts[after[i]][0]*pts[i][1];
  const eps=Math.abs(area)*1e-10+1e-18,triangles=[];
  const isEar=(i,strict)=>{
    const a=pts[prev[i]],b=pts[i],c=pts[after[i]];
    if(turn(a,b,c)<=(strict?eps:-eps))return false;
    for(let j=after[after[i]];j!==prev[i];j=after[j]){
      const q=pts[j];
      if(ring[j]===ring[prev[i]]||ring[j]===ring[i]||ring[j]===ring[after[i]])continue;
      if(turn(a,b,q)>=-eps&&turn(b,c,q)>=-eps&&turn(c,a,q)>=-eps)return false;
    }
    return true;
  };
  let left=n,i=0,failed=0;
  while(left>3){
    const relaxed=failed>=left;
    // After two full rounds the projection crosses itself: cut any corner and let the check judge it.
    if(failed<2*left&&!isEar(i,!relaxed)){i=after[i];failed++;continue}
    triangles.push([ring[prev[i]],ring[i],ring[after[i]]]);
    after[prev[i]]=after[i];prev[after[i]]=prev[i];left--;failed=0;i=prev[i];
  }
  triangles.push([ring[prev[i]],ring[i],ring[after[i]]]);
  return triangles;
}
const deviation=(p,loop,plane=loopPlane(p,loop))=>loop.reduce((max,v)=>Math.max(max,Math.abs(dot(sub(point(p,v),plane.centre),plane.normal))),0);
/** An opening that runs over two faces (deck and transom) is cut along the chord where they meet. */
function planarParts(p,loop,scale,depth=0){
  const whole=deviation(p,loop);
  if(whole<=scale*2e-3||loop.length<4||depth>5)return [loop];
  const corners=[];
  for(let i=0;i<loop.length;i++){
    const a=sub(point(p,loop[i]),point(p,loop[(i+loop.length-1)%loop.length])),b=sub(point(p,loop[(i+1)%loop.length]),point(p,loop[i]));
    const cosine=dot(a,b)/(len(a)*len(b)||1);
    if(cosine<.9)corners.push({i,cosine});
  }
  corners.sort((a,b)=>a.cosine-b.cosine);
  const at=corners.slice(0,40).map(c=>c.i).sort((a,b)=>a-b);
  let best=null;
  for(let x=0;x<at.length;x++)for(let y=x+1;y<at.length;y++){
    const i=at[x],j=at[y];
    if(j-i<2||loop.length-(j-i)<2)continue;
    const one=loop.slice(i,j+1),two=[...loop.slice(j),...loop.slice(0,i+1)];
    const worst=Math.max(deviation(p,one),deviation(p,two));
    if(!best||worst<best.worst)best={worst,one,two};
  }
  // Only a clearly better cut counts; a sheered deck or a twisted edge stays one opening.
  if(!best||best.worst>whole*.3)return [loop];
  return [...planarParts(p,best.one,scale,depth+1),...planarParts(p,best.two,scale,depth+1)];
}
function capLoops(mesh,scale){
  const {p}=mesh,loops=boundaryLoops(mesh).flatMap(loop=>planarParts(p,loop,scale));
  if(!loops.length||loops.some(l=>l.length>20000))return {mesh,loops:0,area:0,planarity:0};
  const items=loops.map(loop=>({loop,...loopPlane(p,loop),holes:[],hole:false}));
  let planarity=0;
  for(const item of items)for(const v of item.loop)
    planarity=Math.max(planarity,Math.abs(dot(sub(point(p,v),item.centre),item.normal)));
  // A loop inside another loop of the same plane is a hole in that opening (ring shaped deck).
  items.sort((a,b)=>b.area-a.area);
  for(let i=1;i<items.length;i++)for(let j=0;j<i;j++){
    const outer=items[j],inner=items[i];
    if(outer.hole||dot(outer.normal,inner.normal)>-.99)continue;
    if(Math.abs(dot(sub(inner.centre,outer.centre),outer.normal))>scale*2e-3)continue;
    const at=flat2(p,outer.normal);
    if(!inPolygon(at(inner.loop[0]),outer.loop.map(at)))continue;
    outer.holes.push(inner);inner.hole=true;break;
  }
  const faces=mesh.f.slice(),flags=mesh.n.slice();
  let area=0;
  for(const item of items){
    if(item.hole)continue;
    const at=flat2(p,item.normal);
    let ring=item.loop;
    for(const hole of item.holes)ring=bridge(ring,hole.loop,at);
    let triangles;
    if(ring.length>6000){ // a very long edge: fan around its middle instead of clipping ears
      const c=p.length/3;p.push(...item.centre);
      triangles=ring.map((v,i)=>[c,v,ring[(i+1)%ring.length]]);
    }else triangles=earClip(ring,at);
    for(const t of triangles){
      faces.push(...t);flags.push(1);
      const a=point(p,t[0]);
      area+=len(cross(sub(point(p,t[1]),a),sub(point(p,t[2]),a)))/2;
    }
  }
  return {mesh:{p,f:faces,n:flags},loops:loops.length,area,planarity};
}

/* ---------- thin wall open at the top ---------- */
// Area between the outermost hits of rays across the ship, summed: the volume of the outer envelope.
function envelopeVolume(p,f,cells=40){
  const box=boundsOf(p),hx=box.size[0]/cells,hz=box.size[2]/cells;
  if(!(hx>0&&hz>0))return 0;
  const low=new Float64Array(cells*cells).fill(Infinity),high=new Float64Array(cells*cells).fill(-Infinity);
  rasterize(p,f,1,[0,2],[box.min[0]+hx*.5,box.min[2]+hz*.5],[hx,hz],[cells,cells],(line,y)=>{
    if(y<low[line])low[line]=y;if(y>high[line])high[line]=y;
  });
  let volume=0;
  for(let i=0;i<low.length;i++)if(high[i]>low[i])volume+=(high[i]-low[i])*hx*hz;
  return volume;
}
/** Outer and inner skin joined by a flat rim: drop rim and inner skin, then cap the outer one. */
function removeThinWall(mesh){
  const {p,f,n}=mesh,box=boundsOf(p),rest=[],flags=[];
  let rim=0;
  for(let t=0;t<f.length/3;t++){
    const normal=faceCross(p,f,t),length=len(normal);
    const top=[0,1,2].every(k=>p[3*f[3*t+k]+2]>=box.max[2]-box.size[2]*.02);
    if(top&&length&&Math.abs(normal[2])/length>.95){rim++;continue}
    rest.push(f[3*t],f[3*t+1],f[3*t+2]);flags.push(n[t]);
  }
  if(!rim)return null;
  const open=compact(p,rest,flags),{shells}=orient(open);
  if(shells.length<2)return null;
  const parts=shells.map(shell=>{
    const ids=[...new Set(shell.flatMap(t=>[open.f[3*t],open.f[3*t+1],open.f[3*t+2]]))];
    const b=boundsOf(open.p,ids);
    return {shell,box:b,extent:b.size[0]*b.size[1]*b.size[2]};
  }).sort((a,b)=>b.extent-a.extent);
  const outer=parts[0],slack=Math.max(...box.size)*1e-6;
  if(!parts.slice(1).every(part=>[0,1,2].every(d=>part.box.min[d]>=outer.box.min[d]-slack&&part.box.max[d]<=outer.box.max[d]+slack)))return null;
  const faces=[],kept=[];
  for(const t of outer.shell){faces.push(open.f[3*t],open.f[3*t+1],open.f[3*t+2]);kept.push(open.n[t])}
  return compact(open.p,faces,kept);
}

/* ---------- grid fallback ---------- */
// Calls hit(line, coordinate, sign) for every place a grid line along `axis` pierces a triangle.
function rasterize(p,f,axis,[u,v],[u0,v0],[hu,hv],[nu,nv],hit){
  for(let t=0;t<f.length/3;t++){
    const a=3*f[3*t],b=3*f[3*t+1],c=3*f[3*t+2];
    const au=p[a+u],av=p[a+v],bu=p[b+u],bv=p[b+v],cu=p[c+u],cv=p[c+v];
    const area=(bu-au)*(cv-av)-(bv-av)*(cu-au);
    if(!area)continue;
    const i0=Math.max(0,Math.ceil((Math.min(au,bu,cu)-u0)/hu)),i1=Math.min(nu-1,Math.floor((Math.max(au,bu,cu)-u0)/hu));
    const j0=Math.max(0,Math.ceil((Math.min(av,bv,cv)-v0)/hv)),j1=Math.min(nv-1,Math.floor((Math.max(av,bv,cv)-v0)/hv));
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
      const x=u0+i*hu,y=v0+j*hv;
      const wa=((bu-x)*(cv-y)-(bv-y)*(cu-x))/area,wb=((cu-x)*(av-y)-(cv-y)*(au-x))/area,wc=1-wa-wb;
      if(wa<0||wb<0||wc<0)continue;
      // `area` is the normal's component along the axis for the cyclic order (u, v, axis).
      hit(i*nv+j,wa*p[a+axis]+wb*p[b+axis]+wc*p[c+axis],area>0?1:-1);
    }
  }
}
/** Rebuilds a closed surface around everything the oriented input encloses. */
export function voxelSurface(p,f,{resolution=72,onProgress=()=>{}}={}){
  const box=boundsOf(p),longest=Math.max(...box.size);
  // The longest side gets `resolution` cells; the others follow, with at least 24 across.
  const counts=box.size.map(s=>s===longest?resolution:Math.max(24,Math.min(Math.round(resolution*.6),Math.round(s/longest*resolution*2))));
  const h=box.size.map((s,d)=>s/counts[d]);
  // Two empty cells around the model; the odd fraction keeps grid nodes off flat faces.
  const n=counts.map(c=>c+5),origin=box.min.map((v,d)=>v-h[d]*(2+.3137+d*.0719));
  const total=n[0]*n[1]*n[2],stride=[n[1]*n[2],n[2],1];
  const votes=new Uint8Array(total),crossing=[new Float32Array(total).fill(-1),new Float32Array(total).fill(-1),new Float32Array(total).fill(-1)];
  for(let axis=0;axis<3;axis++){
    onProgress("Leser rutenettet, retning "+(axis+1)+" av 3");
    const u=(axis+1)%3,v=(axis+2)%3,lines=Array.from({length:n[u]*n[v]},()=>[]);
    rasterize(p,f,axis,[u,v],[origin[u],origin[v]],[h[u],h[v]],[n[u],n[v]],(line,x,sign)=>lines[line].push([x,sign]));
    for(let i=0;i<n[u];i++)for(let j=0;j<n[v];j++){
      const hits=lines[i*n[v]+j].sort((a,b)=>a[0]-b[0]);
      if(!hits.length)continue;
      const base=i*stride[u]+j*stride[v];
      let winding=0,k=0,previous=false,change=0;
      for(let s=0;s<n[axis];s++){
        const x=origin[axis]+s*h[axis];
        while(k<hits.length&&hits[k][0]<x){
          const was=winding>0;winding-=hits[k][1];
          if(was!==winding>0)change=hits[k][0];
          k++;
        }
        const now=winding>0;
        if(now)votes[base+s*stride[axis]]++;
        if(s&&now!==previous)crossing[axis][base+(s-1)*stride[axis]]=(change-(x-h[axis]))/h[axis];
        previous=now;
      }
    }
  }
  onProgress("Bygger ny flate");
  const isInside=new Uint8Array(total);
  for(let i=0;i<total;i++)isInside[i]=votes[i]>=2?1:0;
  const clamp=t=>Math.min(.97,Math.max(.03,t));
  // Distance to the surface along the grid lines, used for the diagonals of the tetrahedra.
  const depth=new Float32Array(total).fill(1);
  for(let axis=0;axis<3;axis++)for(let i=0;i+stride[axis]<total;i++){
    const j=i+stride[axis],t=crossing[axis][i];
    if(t<0||isInside[i]===isInside[j])continue;
    depth[i]=Math.min(depth[i],clamp(t));depth[j]=Math.min(depth[j],clamp(1-t));
  }
  const positions=[],faces=[],cache=new Map();
  const coordinate=(node,d)=>origin[d]+(Math.floor(node/stride[d])%n[d])*h[d];
  function vertex(a,b){
    const low=Math.min(a,b),high=Math.max(a,b),key=low*total+high;
    let id=cache.get(key);
    if(id!==undefined)return id;
    const diff=high-low,axis=diff===stride[0]?0:diff===stride[1]?1:diff===stride[2]?2:-1;
    let t=axis>=0?crossing[axis][low]:-1;
    if(t<0)t=depth[low]/(depth[low]+depth[high]);
    t=clamp(t);
    id=positions.length/3;
    for(let d=0;d<3;d++){const x=coordinate(low,d);positions.push(x+(coordinate(high,d)-x)*t)}
    cache.set(key,id);
    return id;
  }
  // Six tetrahedra around the main diagonal of each cell; neighbours share their face diagonals.
  const tets=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
  const corner=c=>(c&1?stride[0]:0)+(c&2?stride[1]:0)+(c&4?stride[2]:0);
  const offsets=[0,1,2,3,4,5,6,7].map(corner);
  function emit(a,b,c,from,to){
    const A=point(positions,a),B=point(positions,b),C=point(positions,c);
    const outward=[0,1,2].map(d=>coordinate(to,d)-coordinate(from,d));
    if(dot(cross(sub(B,A),sub(C,A)),outward)>=0)faces.push(a,b,c);else faces.push(a,c,b);
  }
  for(let x=0;x<n[0]-1;x++)for(let y=0;y<n[1]-1;y++)for(let z=0;z<n[2]-1;z++){
    const base=x*stride[0]+y*stride[1]+z;
    let sum=0;
    for(let c=0;c<8;c++)sum+=isInside[base+offsets[c]];
    if(!sum||sum===8)continue;
    for(const tet of tets){
      const nodes=tet.map(c=>base+offsets[c]);
      const yes=nodes.filter(i=>isInside[i]),no=nodes.filter(i=>!isInside[i]);
      if(!yes.length||!no.length)continue;
      if(yes.length===1)emit(vertex(yes[0],no[0]),vertex(yes[0],no[1]),vertex(yes[0],no[2]),yes[0],no[0]);
      else if(no.length===1)emit(vertex(no[0],yes[0]),vertex(no[0],yes[1]),vertex(no[0],yes[2]),yes[0],no[0]);
      else{
        const q=[vertex(yes[0],no[0]),vertex(yes[0],no[1]),vertex(yes[1],no[1]),vertex(yes[1],no[0])];
        emit(q[0],q[1],q[2],yes[0],no[0]);emit(q[0],q[2],q[3],yes[0],no[0]);
      }
    }
  }
  return {positions,indices:faces,resolution:Math.max(...h),spacing:h};
}

/* ---------- the whole job ---------- */
const nb=(value,digits=2)=>Number(value).toLocaleString("nb-NO",{maximumFractionDigits:digits});
const length=value=>value>=.1?nb(value,2)+" m":nb(value*1000,value*1000>=10?0:2)+" mm";
export const defaultGap=size=>Math.max(...size)*1e-3;

/**
 * @param {{positions:number[],indices:number[]}} input world coordinates in metres
 * @param {{gap?:number,mirror?:boolean,resolution?:number,voxel?:boolean,onProgress?:(s:string)=>void}} options
 */
export function sealHull(input,{gap=null,mirror=true,resolution=72,voxel=false,onProgress=()=>{}}={}){
  const source=input.positions,raw=input.indices?.length?input.indices:Array.from({length:source.length/3},(_,i)=>i);
  if(source.length<9||raw.length%3||raw.length<9)throw new Error("Modellen har ingen flater");
  if(source.length/3>=EDGE||raw.length/3>400000)throw new Error("Modellen har mer enn 400 000 trekanter");
  if(Array.from(source).some(v=>!Number.isFinite(v)))throw new Error("Modellen har ugyldige punkter");
  const box=boundsOf(source),scale=Math.max(...box.size);
  if(!(scale>0))throw new Error("Modellen har ingen størrelse");
  const gapUsed=Number.isFinite(gap)&&gap>=0?gap:defaultGap(box.size);
  const steps=[];
  onProgress("Slår sammen like punkter");
  let mesh={p:Array.from(source),f:Array.from(raw),n:new Array(raw.length/3).fill(0)};
  const welded=clusterPoints(mesh.p,Array.from({length:mesh.p.length/3},(_,i)=>i),Math.max(1e-7,scale*1e-6));
  mesh=remap(mesh,welded);
  if(welded.size)steps.push(nb(welded.size,0)+" like punkter ble slått sammen.");
  let flat=dropFlat(mesh,scale);mesh=flat.mesh;
  if(flat.dropped)steps.push(nb(flat.dropped,0)+" trekanter uten areal ble fjernet.");
  const doubled=removeDuplicates(mesh);mesh=doubled.mesh;
  if(doubled.duplicates)steps.push(nb(doubled.duplicates,0)+" doble flater ble fjernet.");
  if(doubled.internal)steps.push(nb(doubled.internal,0)+" flater mellom deler som ligger inntil hverandre, ble fjernet.");

  const start=edgeCounts(mesh.f);
  const closedAtStart=!start.boundary&&!start.nonManifold;
  const sourceVolume=meshVolume(mesh.p,mesh.f);
  const before={triangles:raw.length/3,boundaryEdges:start.boundary,nonManifoldEdges:start.nonManifold,
    volume:closedAtStart?Math.abs(sourceVolume):null,area:meshArea(mesh.p,mesh.f),size:box.size};

  onProgress("Lukker glipper");
  if(start.boundary&&gapUsed>0){
    const closed=closeGaps(mesh,gapUsed);mesh=closed.mesh;
    const split=splitTJunctions(mesh,gapUsed);mesh=split.mesh;
    if(closed.merged||split.splits)steps.push("Glipper opp til "+length(gapUsed)+" ble lukket ("+
      nb(closed.merged+split.splits,0)+" punkter).");
    mesh=removeDuplicates(dropFlat(mesh,scale).mesh).mesh;
  }
  if(edgeCounts(mesh.f).nonManifold){
    onProgress("Fjerner innvendige vegger");
    const walls=removeInnerPatches(mesh,scale);mesh=walls.mesh;
    if(walls.removed)steps.push(nb(walls.removed,0)+" trekanter i innvendige vegger ble fjernet.");
  }
  let mirrored=false;
  const half=halfHullPlane(mesh,gapUsed);
  if(half&&mirror){
    onProgress("Speiler halvskroget");
    mesh=mirrorHalf(mesh,half);mirrored=true;
    steps.push("Modellen er et halvt skrog. Den ble speilet om planet y = "+nb(half.plane,3)+" m.");
  }
  onProgress("Snur flatene riktig vei");
  let oriented=orient(mesh);
  onProgress("Lukker åpninger");
  let areaAdded=0,holes=0;
  for(let pass=0;pass<3&&edgeCounts(mesh.f).boundary;pass++){
    const capped=capLoops(mesh,scale);
    if(!capped.loops)break;
    mesh=capped.mesh;areaAdded+=capped.area;holes+=capped.loops;
    if(capped.planarity>scale*1e-3)steps.push("En åpning er ikke plan (avvik "+length(capped.planarity)+"). Lokket følger kanten.");
    mesh=dropFlat(mesh,scale*1e-3).mesh;
  }
  if(holes)steps.push(nb(holes,0)+(holes===1?" åpning":" åpninger")+" ble lukket med nye flater ("+nb(areaAdded,areaAdded<1?4:2)+" m²).");

  // Outward normals: every shell gets positive volume.
  onProgress("Sjekker skallene");
  oriented=orient(mesh);
  let turnedShells=0;
  const origin=[box.min[0],box.min[1],box.min[2]];
  let shells=oriented.shells.map(faces=>{
    let volume=meshVolume(mesh.p,mesh.f,faces,origin);
    if(volume<0){flipFaces(mesh.f,faces);volume=-volume;turnedShells++}
    const ids=[...new Set(faces.flatMap(t=>[mesh.f[3*t],mesh.f[3*t+1],mesh.f[3*t+2]]))];
    return {faces,volume,ids,box:boundsOf(mesh.p,ids)};
  });
  let turnedCount=0;for(const value of oriented.turned)turnedCount+=value;
  if(turnedCount||turnedShells)steps.push("Flater som vendte feil vei, ble snudd.");

  // Loose crumbs, then bodies that lie wholly inside another body (inner wall, cavity).
  const largest=Math.max(...shells.map(s=>s.volume));
  const solid=shells.filter(s=>s.volume>largest*1e-6);
  if(solid.length<shells.length&&solid.length){
    steps.push(nb(shells.length-solid.length,0)+" løse småflater uten volum ble fjernet.");
    shells=solid;
  }
  const keepShells=(list)=>{
    const faces=[],flags=[];
    for(const shell of list)for(const t of shell.faces){faces.push(mesh.f[3*t],mesh.f[3*t+1],mesh.f[3*t+2]);flags.push(mesh.n[t])}
    return compact(mesh.p,faces,flags);
  };
  let overlapping=false,hits=null;
  if(shells.length>1&&shells.length<=2000){
    const ordered=[...shells].sort((a,b)=>b.volume-a.volume);
    const all=keepShells(ordered),owner=[];
    ordered.forEach((shell,i)=>{for(const _ of shell.faces)owner.push(i)});
    const vertices=Array.from({length:all.p.length/3},(_,i)=>point(all.p,i));
    hits=inspectMeshIntersections(vertices,all.f,all.f.map((_,i)=>i).slice(0,all.p.length/3),
      {maxHits:2000,maxCandidatePairs:Math.max(1500000,40*all.f.length/3)});
    const touching=new Set();
    for(const [a,b] of hits.hits)if(owner[a]!==owner[b]){touching.add(owner[a]);touching.add(owner[b]);overlapping=true}
    const inner=new Set();
    for(let i=1;i<ordered.length;i++){
      if(touching.has(i))continue;
      for(let j=0;j<i;j++){
        const a=ordered[i].box,b=ordered[j].box;
        if(inner.has(j)||![0,1,2].every(d=>a.min[d]>=b.min[d]&&a.max[d]<=b.max[d]))continue;
        if(inside(mesh.p,mesh.f,ordered[j].faces,point(mesh.p,ordered[i].ids[0]))){inner.add(i);break}
      }
    }
    if(inner.size){
      steps.push(nb(inner.size,0)+(inner.size===1?" innvendig skall":" innvendige skall")+" ble fjernet. Den ytre flaten er brukt.");
      shells=ordered.filter((_,i)=>!inner.has(i));
    }else shells=ordered;
  }
  mesh=keepShells(shells);

  // Outer and inner skin joined at the deck edge: a printed or thick-walled open hull.
  let thinWall=false;
  if(shells.length===1){
    const volume=meshVolume(mesh.p,mesh.f),envelope=envelopeVolume(mesh.p,mesh.f);
    if(envelope>0&&volume<envelope*.45){
      const outer=removeThinWall(mesh);
      if(outer){
        const capped=capLoops(outer,scale);
        mesh=capped.mesh;areaAdded+=capped.area;thinWall=true;
        oriented=orient(mesh);
        if(meshVolume(mesh.p,mesh.f)<0)flipFaces(mesh.f,oriented.shells.flat());
        steps.push("Skroget hadde en ytre og en indre vegg. Den indre er fjernet, og den ytre er lukket med lokk.");
      }else steps.push("Volumet er lite i forhold til størrelsen. Sjekk at skroget ikke har to vegger.");
    }
  }

  let method="exact",grid=null,validation=null;
  const check=m=>validateHydroGeometry({positions:m.p,indices:m.f});
  onProgress("Kontrollerer resultatet");
  if(!overlapping&&!voxel){
    validation=check(mesh);
    if(!validation.passed){
      const repair=previewComponentMeshRepair({positions:mesh.p,indices:mesh.f});
      if(repair.status==="repaired"){
        mesh={p:mesh.p,f:Array.from(repair.geometry.indices),n:mesh.n};
        validation=repair.after;
        steps.push("Trekanter som krysset hverandre, ble rettet.");
      }
    }
  }
  if(overlapping||voxel||!validation?.passed){
    onProgress("Lager ny flate fra et rutenett");
    let surface=voxelSurface(mesh.p,mesh.f,{resolution,onProgress});
    if(!surface.indices.length)throw new Error("Fant ikke noe innvendig volum å lukke");
    let next={p:surface.positions,f:surface.indices,n:new Array(surface.indices.length/3).fill(1)};
    // Specks left by the grid are dropped; they carry no volume worth mentioning.
    const parts=orient(next).shells.map(faces=>({faces,volume:meshVolume(next.p,next.f,faces,origin)}));
    const big=Math.max(...parts.map(part=>Math.abs(part.volume)));
    // Inner cavities have negative volume: only the outer surface counts.
    if(parts.some(part=>part.volume<big*1e-3)){
      const faces=[],flags=[];
      for(const part of parts)if(part.volume>=big*1e-3)for(const t of part.faces){faces.push(next.f[3*t],next.f[3*t+1],next.f[3*t+2]);flags.push(1)}
      next=compact(next.p,faces,flags);
    }
    mesh=next;method="voxel";grid=surface.resolution;areaAdded=0;
    steps.push((overlapping?"Delene går inn i hverandre.":"Flaten kunne ikke repareres punkt for punkt.")+
      " Hele flaten er laget på nytt med oppløsning "+length(surface.resolution)+".");
    onProgress("Kontrollerer resultatet");
    validation=check(mesh);
  }

  const end=edgeCounts(mesh.f);
  const after={triangles:mesh.f.length/3,boundaryEdges:end.boundary,nonManifoldEdges:end.nonManifold,
    volume:meshVolume(mesh.p,mesh.f),area:meshArea(mesh.p,mesh.f),size:boundsOf(mesh.p).size};
  // Nothing to report and nothing changed: say so instead of offering a copy.
  const unchanged=method==="exact"&&closedAtStart&&!mirrored&&steps.length===(welded.size?1:0);
  return {status:validation.passed?(unchanged?"already":"sealed"):"failed",
    method,resolution:grid,gap:gapUsed,mirrored,halfHull:Boolean(half),thinWall,
    geometry:{positions:mesh.p,indices:mesh.f},newFaces:mesh.n,
    steps,before,after,areaAdded,errors:validation.errors};
}

/* ---------- model documents ---------- */
const IDENTITY=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
/** The selected surfaces as one triangle soup in metres. */
export function worldSoup(modelDocument,selectedIds){
  const selected=new Set(selectedIds),scale=modelDocument.unitScaleToMeters??1;
  const positions=[],indices=[];
  for(const component of modelDocument.components){
    if(!selected.has(component.id)||!component.geometry)continue;
    const m=component.transform||IDENTITY,p=component.geometry.positions,offset=positions.length/3;
    const flipped=m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5])<0;
    for(let i=0;i<p.length;i+=3)positions.push(
      (m[0]*p[i]+m[4]*p[i+1]+m[8]*p[i+2]+m[12])*scale,
      (m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13])*scale,
      (m[2]*p[i]+m[6]*p[i+1]+m[10]*p[i+2]+m[14])*scale);
    const idx=component.geometry.indices?.length?component.geometry.indices:null;
    const count=idx?idx.length:p.length/3;
    for(let i=0;i<count;i+=3){
      const t=[0,1,2].map(k=>offset+(idx?idx[i+k]:i+k));
      indices.push(t[0],flipped?t[2]:t[1],flipped?t[1]:t[2]);
    }
  }
  return {positions,indices};
}
/** The document with the selected surfaces replaced by one sealed hull. The source is not changed. */
export function sealedDocument(modelDocument,selectedIds,result){
  const selected=new Set(selectedIds),scale=modelDocument.unitScaleToMeters??1;
  const hull={id:"sealed-hull",name:"Tettet skrog",type:"component",parentId:null,transform:[...IDENTITY],
    geometry:{positions:result.geometry.positions.map(v=>v/scale),indices:result.geometry.indices},
    metadata:{hydro:true,newFaces:result.newFaces,sealed:{method:result.method,resolution:result.resolution}}};
  return {...modelDocument,components:[...modelDocument.components.filter(c=>!selected.has(c.id)).map(c=>({...c,
    metadata:{...c.metadata,hydro:false}})),hull]};
}
/** Binary STL in metres. */
export function sealedSTL(geometry){
  const {positions:p,indices:f}=geometry,count=f.length/3;
  const buffer=new ArrayBuffer(84+50*count),view=new DataView(buffer);
  new Uint8Array(buffer,0,80).set(new TextEncoder().encode("Tettet skrog, meter").slice(0,80));
  view.setUint32(80,count,true);
  for(let t=0;t<count;t++){
    const n=faceCross(p,f,t),l=len(n)||1;
    let offset=84+50*t;
    for(const v of n){view.setFloat32(offset,v/l,true);offset+=4}
    for(let k=0;k<3;k++)for(let d=0;d<3;d++){view.setFloat32(offset,p[3*f[3*t+k]+d],true);offset+=4}
  }
  return buffer;
}
