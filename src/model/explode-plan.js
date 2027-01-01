// Takes a model apart without any part going through another: assembly by disassembly, from the geometry.
// Pure functions, no three.js: works in node and in a worker. Everything is in the frame of the given positions.
//
// Across a direction every pair of parts is sampled with rays, which gives the stretches each of them fills there.
// Part i is blocked by j in a direction when going that way would make the two share more than they already do.
// Parts that are free are taken off, then smaller groups that can only leave together, then parts that need two moves.
// The distances are chosen from the last part taken off to the first, so that nothing ends up inside anything else.
import {isFastener,ramp,stackAxis} from "../projects/scene-assembly.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const HITS=16;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normal=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const clock=()=>(globalThis.performance||Date).now();

const emptyBox=()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
const addBox=(into,box,x=0,y=0,z=0)=>{
  const o=[x,y,z];
  for(let i=0;i<3;i++){into[i]=Math.min(into[i],box[i]+o[i]);into[i+3]=Math.max(into[i+3],box[i+3]+o[i])}
  return into;
};
const sizeOf=(box,i)=>box[i+3]-box[i];
const centreOf=box=>[(box[0]+box[3])/2,(box[1]+box[4])/2,(box[2]+box[5])/2];
const longestOf=box=>Math.max(sizeOf(box,0),sizeOf(box,1),sizeOf(box,2));

/** Parts that share an id are one body. */
function prepare(parts){
  const map=new Map();
  for(const part of parts){
    const id=String(part.id??part.name);
    if(!map.has(id))map.set(id,{id,name:part.name??id,label:part.label||"",chunks:[]});
    map.get(id).chunks.push(part);
  }
  return [...map.values()].map((body,n)=>{
    let points=0,corners=0;
    for(const c of body.chunks){points+=c.positions.length/3;corners+=c.index?c.index.length:c.positions.length/3}
    const positions=new Float64Array(points*3),index=new Uint32Array(corners),box=emptyBox();
    let p=0,q=0;
    for(const c of body.chunks){
      const base=p/3;
      for(let i=0;i<c.positions.length;i++){
        const v=c.positions[i],k=i%3;positions[p++]=v;
        if(v<box[k])box[k]=v;if(v>box[k+3])box[k+3]=v;
      }
      const count=c.index?c.index.length:c.positions.length/3;
      for(let i=0;i<count;i++)index[q++]=base+(c.index?c.index[i]:i);
    }
    return {n,id:body.id,name:body.name,label:body.label,positions,index,box,fastener:isFastener(body),axis:null};
  });
}

/** The axis a part is most round about, as a direction: the model axis across which its two sides are most alike. */
function roundAxis(box){
  const s=[sizeOf(box,0),sizeOf(box,1),sizeOf(box,2)];
  let best=2,score=Infinity;
  for(let k=0;k<3;k++){
    const a=s[(k+1)%3],b=s[(k+2)%3],off=Math.abs(a-b)/(Math.max(a,b)||1);
    if(off<score-1e-6){score=off;best=k}
  }
  return score<.15?[0,1,2].map(i=>i===best?1:0):null;
}

/** The axis of a slanted screw, pin or wheel, from the way its faces look: null when it is not one, or lies along the model. */
function tiltedAxis(part){
  const p=part.positions,index=part.index,m=[[0,0,0],[0,0,0],[0,0,0]];
  for(let t=0;t<index.length;t+=3){
    const a=index[t]*3,b=index[t+1]*3,c=index[t+2]*3;
    const n=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]),area=Math.hypot(...n);
    if(area)for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[i][j]+=n[i]*n[j]/area;
  }
  // Turned until only the diagonal is left (Jacobi): the columns of v are the three axes of the faces.
  const v=[[1,0,0],[0,1,0],[0,0,1]];
  for(let turn=0;turn<30;turn++){
    let i=0,j=1;
    for(const [a,b] of [[0,2],[1,2]])if(Math.abs(m[a][b])>Math.abs(m[i][j])){i=a;j=b}
    if(Math.abs(m[i][j])<1e-12*(m[0][0]+m[1][1]+m[2][2]))break;
    const angle=Math.atan2(2*m[i][j],m[j][j]-m[i][i])/2,c=Math.cos(angle),r=Math.sin(angle);
    for(let k=0;k<3;k++){
      const mi=m[k][i],mj=m[k][j];m[k][i]=c*mi-r*mj;m[k][j]=r*mi+c*mj;
      const vi=v[k][i],vj=v[k][j];v[k][i]=c*vi-r*vj;v[k][j]=r*vi+c*vj;
    }
    for(let k=0;k<3;k++){const a=m[i][k],b=m[j][k];m[i][k]=c*a-r*b;m[j][k]=r*a+c*b}
  }
  const values=[m[0][0],m[1][1],m[2][2]];
  // A turned body looks the same all round its axis: two of the three are alike, the third is the axis.
  const pairs=[0,1,2].map(k=>{const a=values[(k+1)%3],b=values[(k+2)%3];return {k,off:Math.abs(a-b)/(Math.max(a,b)||1)}}).sort((a,b)=>a.off-b.off);
  const k=pairs[0].k,other=values[(k+1)%3];
  if(pairs[0].off>.08||Math.abs(values[k]-other)/(Math.max(values[k],other)||1)<.12)return null;
  const axis=normal([v[0][k],v[1][k],v[2][k]]);
  return axis.some(x=>Math.abs(x)>.99)?null:axis;
}

/* ---------- rays across a direction ---------- */

/** A direction to look along: w is the direction, u and v lie across it. */
function frameOf(w){
  const k=w.findIndex(x=>Math.abs(x)>.9999);
  let u,v;
  if(k>=0){w=[0,1,2].map(i=>i===k?1:0);u=[0,1,2].map(i=>i===(k+1)%3?1:0);v=[0,1,2].map(i=>i===(k+2)%3?1:0)}
  else{w=normal(w);u=normal(cross(Math.abs(w[0])<.8?[1,0,0]:[0,1,0],w));v=cross(w,u)}
  return {w,u,v,parts:[],blockers:null};
}

/** A part seen in a frame: its corners as (u,v,w), its box there, and its triangles in buckets across. */
function viewOf(frame,part){
  let view=frame.parts[part.n];
  if(view)return view;
  const from=part.positions,n=from.length/3,at=new Float64Array(n*3),box=emptyBox(),{u,v,w}=frame;
  for(let i=0;i<n;i++){
    const x=from[i*3],y=from[i*3+1],z=from[i*3+2];
    at[i*3]=x*u[0]+y*u[1]+z*u[2];at[i*3+1]=x*v[0]+y*v[1]+z*v[2];at[i*3+2]=x*w[0]+y*w[1]+z*w[2];
    for(let k=0;k<3;k++){const t=at[i*3+k];if(t<box[k])box[k]=t;if(t>box[k+3])box[k+3]=t}
  }
  const index=part.index,tris=index.length/3,G=Math.max(1,Math.min(48,Math.round(Math.sqrt(tris/3))));
  const su=G/(box[3]-box[0]||1),sv=G/(box[4]-box[1]||1),count=new Uint32Array(G*G+1),spans=new Uint8Array(tris*4);
  const cell=(value,low,scale)=>Math.min(G-1,Math.max(0,(value-low)*scale|0));
  for(let t=0;t<tris;t++){
    const a=index[t*3]*3,b=index[t*3+1]*3,c=index[t*3+2]*3;
    const u0=cell(Math.min(at[a],at[b],at[c]),box[0],su),u1=cell(Math.max(at[a],at[b],at[c]),box[0],su);
    const v0=cell(Math.min(at[a+1],at[b+1],at[c+1]),box[1],sv),v1=cell(Math.max(at[a+1],at[b+1],at[c+1]),box[1],sv);
    spans.set([u0,u1,v0,v1],t*4);
    for(let y=v0;y<=v1;y++)for(let x=u0;x<=u1;x++)count[y*G+x+1]++;
  }
  for(let i=1;i<=G*G;i++)count[i]+=count[i-1];
  const list=new Uint32Array(count[G*G]),fill=count.slice(0,G*G);
  for(let t=0;t<tris;t++)for(let y=spans[t*4+2];y<=spans[t*4+3];y++)for(let x=spans[t*4];x<=spans[t*4+1];x++)list[fill[y*G+x]++]=t;
  return frame.parts[part.n]={at,box,index,G,su,sv,count,list,spans};
}

class Raster{
  constructor(){this.hits=new Float64Array(64*HITS);this.way=new Int8Array(64*HITS);this.count=new Uint8Array(64);this.stamp=new Int32Array(1024);this.mark=0}
  /**
   * The stretches the rays of an nu x nv lattice over the rectangle fill inside one part: for each ray,
   * count[s] ends of stretches from hits[s*HITS].
   */
  cast(view,u0,v0,du,dv,nu,nv,eps){
    const samples=nu*nv;
    if(this.count.length<samples){this.count=new Uint8Array(samples*2);this.hits=new Float64Array(samples*2*HITS);this.way=new Int8Array(samples*2*HITS)}
    this.count.fill(0,0,samples);
    const {at,index,G,su,sv,box,count,list,spans}=view,tris=index.length/3;
    if(this.stamp.length<tris){this.stamp=new Int32Array(tris*2);this.mark=0}
    const mark=++this.mark,cell=(value,low,scale)=>Math.min(G-1,Math.max(0,(value-low)*scale|0));
    const bu0=cell(u0,box[0],su),bu1=cell(u0+du*nu,box[0],su),bv0=cell(v0,box[1],sv),bv1=cell(v0+dv*nv,box[1],sv);
    for(let by=bv0;by<=bv1;by++)for(let bx=bu0;bx<=bu1;bx++)for(let n=count[by*G+bx];n<count[by*G+bx+1];n++){
      const t=list[n];
      // A triangle in several buckets is taken once.
      if(spans[t*4]!==spans[t*4+1]||spans[t*4+2]!==spans[t*4+3]){if(this.stamp[t]===mark)continue;this.stamp[t]=mark}
      const a=index[t*3]*3,b=index[t*3+1]*3,c=index[t*3+2]*3;
      const ax=at[a],ay=at[a+1],bx2=at[b],by2=at[b+1],cx=at[c],cy=at[c+1];
      // Sample i sits at u0+(i+.5137)du: a little off centre, so that rays seldom hit an edge.
      let i0=Math.ceil((Math.min(ax,bx2,cx)-u0)/du-.5137),i1=Math.floor((Math.max(ax,bx2,cx)-u0)/du-.5137);
      let j0=Math.ceil((Math.min(ay,by2,cy)-v0)/dv-.4871),j1=Math.floor((Math.max(ay,by2,cy)-v0)/dv-.4871);
      if(i0<0)i0=0;if(j0<0)j0=0;if(i1>=nu)i1=nu-1;if(j1>=nv)j1=nv-1;
      if(i1<i0||j1<j0)continue;
      const area=(bx2-ax)*(cy-ay)-(by2-ay)*(cx-ax);
      if(area===0)continue;
      const inv=1/area,way=area<0?1:-1,aw=at[a+2],bw=at[b+2],cw=at[c+2];
      for(let j=j0;j<=j1;j++){
        const y=v0+(j+.4871)*dv;
        for(let i=i0;i<=i1;i++){
          const x=u0+(i+.5137)*du;
          const wb=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))*inv,wc=((bx2-ax)*(y-ay)-(by2-ay)*(x-ax))*inv;
          if(wb<0||wc<0||wb+wc>1)continue;
          const s=j*nu+i,depth=aw+(bw-aw)*wb+(cw-aw)*wc,base=s*HITS;
          let k=this.count[s];
          if(k===HITS){
            // Too many surfaces on one ray: keep the outermost two, which is what blocking needs.
            let lo=base,hi=base;
            for(let m=base+1;m<base+HITS;m++){if(this.hits[m]<this.hits[lo])lo=m;if(this.hits[m]>this.hits[hi])hi=m}
            if(depth<this.hits[lo]){this.hits[lo]=depth;this.way[lo]=way}else if(depth>this.hits[hi]){this.hits[hi]=depth;this.way[hi]=way}
            continue;
          }
          this.hits[base+k]=depth;this.way[base+k]=way;this.count[s]=k+1;
        }
      }
    }
    for(let s=0;s<samples;s++)if(this.count[s])this.fill(s,eps);
  }
  /** Turns the hits of one ray into the stretches that are solid: in through one face, out through another. */
  fill(s,eps){
    const k=this.count[s],base=s*HITS,{hits,way}=this;
    for(let i=1;i<k;i++){
      const value=hits[base+i],side=way[base+i];
      let j=i-1;
      for(;j>=0&&hits[base+j]>value;j--){hits[base+j+1]=hits[base+j];way[base+j+1]=way[base+j]}
      hits[base+j+1]=value;way[base+j+1]=side;
    }
    const first=hits[base],last=hits[base+k-1];
    let depth=0,m=0,from=0,seen=NaN,sense=0;
    for(let i=0;i<k;i++){
      const value=hits[base+i],side=way[base+i];
      // A ray on the edge between two triangles of one face must count once.
      if(side===sense&&value-seen<=eps)continue;
      seen=value;sense=side;
      if(!depth)from=value;
      depth+=side;
      if(!depth){
        if(m&&from-hits[base+m-1]<=eps)hits[base+m-1]=value;
        else{hits[base+m]=from;hits[base+m+1]=value;m+=2}
      }
    }
    // An open surface is one stretch from its first hit to its last.
    if(depth||!m){hits[base]=first;hits[base+1]=last;m=2}
    this.count[s]=m;
  }
}

/**
 * Which ways two stretches filled along one ray block each other. p is part i, q part j.
 * Returns 1 when i cannot go towards +w past j, 2 when it cannot go towards -w.
 */
function stretches(p0,p1,q0,q1,eps,tol,threads){
  const now=Math.min(p1,q1)-Math.max(p0,q0);
  if(now>eps){
    // Already in each other, a thread or a press fit: only growth counts.
    if(threads)return 0;
    const most=Math.min(p1-p0,q1-q0);
    if(most-now<=tol)return 0;
    const t1=q0-p0,t2=q1-p1;
    return (Math.max(t1,t2)>0?1:0)|(Math.min(t1,t2)<0?2:0);
  }
  // A surface without thickness lying inside the other (a chamfer, a lip) is in it already.
  if(p1-p0<=eps&&p0>q0+eps&&p1<q1-eps||q1-q0<=eps&&q0>p0+eps&&q1<p1-eps)return 0;
  return (q1-p0>eps?1:0)|(p1-q0>eps?2:0);
}

/** How many rays across a stretch: thin walls must be met, so never only a few. */
const rays=(ctx,length,most)=>Math.max(14,Math.min(most,Math.ceil(length/ctx.cell)));

/** The two bits of stretches() for parts i and j across the frame; offset moves i first, in (u,v,w). */
function pairBits(ctx,frame,i,j,offset=null,fine=ctx.fine){
  const a=viewOf(frame,i),b=viewOf(frame,j),o=offset||[0,0,0],A=a.box,B=b.box,{eps}=ctx;
  const u0=Math.max(A[0]+o[0],B[0]),u1=Math.min(A[3]+o[0],B[3]),v0=Math.max(A[1]+o[1],B[1]),v1=Math.min(A[4]+o[1],B[4]);
  if(u1-u0<=eps||v1-v0<=eps)return 0;
  // Which ways can it block at all, judging by the boxes?
  let possible=(B[5]-A[2]-o[2]>eps?1:0)|(A[5]+o[2]-B[2]>eps?2:0);
  if(!possible)return 0;
  const along=frame.w.findIndex(x=>x===1),threads=ctx.threads(i,j,along);
  const tol=ctx.tol;
  let bits=0,shared=0,met=0,ahead=0,behind=0;
  const fineU=rays(ctx,u1-u0,fine),fineV=rays(ctx,v1-v0,fine);
  // A coarse look first: most pairs that block are settled by a few rays.
  const tries=fineU*fineV>200?[[7,7],[fineU,fineV]]:[[fineU,fineV]];
  for(const [nu,nv] of tries){
    bits=shared=met=ahead=behind=0;
    const du=(u1-u0)/nu,dv=(v1-v0)/nv;
    ctx.one.cast(a,u0-o[0],v0-o[1],du,dv,nu,nv,eps*.1);
    ctx.two.cast(b,u0,v0,du,dv,nu,nv,eps*.1);
    const one=ctx.one,two=ctx.two;
    for(let s=0;s<nu*nv;s++){
      const n=one.count[s],m=two.count[s];
      if(!n||!m)continue;
      const base=s*HITS;
      let ray=0;
      for(let p=0;p<n;p+=2){
        const p0=one.hits[base+p]+o[2],p1=one.hits[base+p+1]+o[2];
        for(let q=0;q<m;q+=2){
          const q0=two.hits[base+q],q1=two.hits[base+q+1];
          if(threads&&Math.min(p1,q1)-Math.max(p0,q0)>eps)shared++;
          ray|=stretches(p0,p1,q0,q1,eps,tol,threads);
        }
      }
      bits|=ray;met++;ahead+=ray&1;behind+=ray>>1;
      if(!threads&&(bits&possible)===possible)return bits;
    }
    // In its thread a screw is held by what lies across it, not by a ray or two where the two teeth do not agree.
    if(shared&&nu===fineU&&nv===fineV)return (ahead>met*.15?1:0)|(behind>met*.15?2:0);
    if(!threads&&(bits&possible)===possible)return bits;
  }
  return bits;
}

/** For every part, what stands in its way towards +w and -w of a frame. */
function relate(ctx,frame){
  if(frame.blockers)return frame.blockers;
  const {parts,eps}=ctx,n=parts.length,plus=parts.map(()=>[]),minus=parts.map(()=>[]);
  const order=parts.map(part=>part.n).sort((a,b)=>viewOf(frame,parts[a]).box[0]-viewOf(frame,parts[b]).box[0]);
  let done=0;
  for(let x=0;x<n;x++){
    const i=order[x],A=viewOf(frame,parts[i]).box;
    for(let y=x+1;y<n;y++){
      const j=order[y],B=viewOf(frame,parts[j]).box;
      if(B[0]>=A[3]-eps)break;
      if(B[1]>=A[4]-eps||A[1]>=B[4]-eps)continue;
      let bits;
      if((++done&127)===0)ctx.check();
      // Out of time: what may be in the way by its box is taken to be, which is safe.
      if(ctx.late)bits=(B[5]-A[2]>eps?1:0)|(A[5]-B[2]>eps?2:0);
      else bits=pairBits(ctx,frame,parts[i],parts[j]);
      if(bits&1){plus[i].push(j);minus[j].push(i)}
      if(bits&2){minus[i].push(j);plus[j].push(i)}
    }
    ctx.onProgress?.((x+1)/n);
  }
  return frame.blockers=[plus,minus];
}

/* ---------- units ---------- */

// A unit is one part, or a carrier with what was fitted on it before it was put in place: it leaves whole
// and is opened afterwards.
const unit=(parts,kids=null,{keep=false}={})=>({parts,kids,keep});

/** The units of the top level, from the assembly steps when there are any. */
function unitsOf(parts,moves,keepTogether){
  const byId=new Map(parts.map(part=>[part.id,part])),added=new Map();
  for(const move of moves)for(const id of move.add||[])if(byId.has(id)&&!added.has(id)){
    const on=(move.on||[]).find(other=>other!==id&&byId.has(other))||"";
    added.set(id,{on,step:move.step??0,dir:move.dir?normal(move.dir):null,screw:move.by==="screw"});
  }
  const under=new Map(),child=new Set();
  for(const [id,info] of added){
    const host=added.get(info.on);
    if(host&&info.step<host.step){under.set(info.on,[...under.get(info.on)||[],id]);child.add(id)}
  }
  const make=id=>{
    const kids=under.get(id);
    if(!kids)return unit([byId.get(id)]);
    const inner=[unit([byId.get(id)]),...kids.map(make)];
    return unit(inner.flatMap(u=>u.parts),inner);
  };
  let units=parts.filter(part=>!child.has(part.id)).map(part=>make(part.id));
  for(const group of keepTogether||[]){
    const ids=new Set(group.map(String)),inside=units.filter(u=>u.parts.some(part=>ids.has(part.id)));
    if(inside.length<2)continue;
    units=units.filter(u=>!inside.includes(u));
    units.push(unit(inside.flatMap(u=>u.parts),null,{keep:true}));
  }
  return {units,added};
}

/** Groups of units that can only go a way together: the strongly connected parts that nothing outside blocks. */
function closedGroups(count,edges){
  const index=new Int32Array(count).fill(-1),low=new Int32Array(count),on=new Uint8Array(count),stack=[],found=[];
  let next=0;
  for(let start=0;start<count;start++){
    if(index[start]>=0)continue;
    const work=[[start,0]];
    index[start]=low[start]=next++;stack.push(start);on[start]=1;
    while(work.length){
      const top=work[work.length-1],[v]=top;
      if(top[1]<edges[v].length){
        const w=edges[v][top[1]++];
        if(index[w]<0){index[w]=low[w]=next++;stack.push(w);on[w]=1;work.push([w,0])}
        else if(on[w])low[v]=Math.min(low[v],index[w]);
        continue;
      }
      work.pop();
      if(work.length){const up=work[work.length-1][0];low[up]=Math.min(low[up],low[v])}
      if(low[v]!==index[v])continue;
      const group=[];
      let w;
      do{w=stack.pop();on[w]=0;group.push(w)}while(w!==v);
      const inside=new Set(group);
      if(group.every(x=>edges[x].every(y=>inside.has(y))))found.push(group);
    }
  }
  return found;
}

/* ---------- taking apart ---------- */

/**
 * Takes one set of units apart. Returns events in the order they leave ({unit,moves:[{dir,dist}]}; the last
 * move's distance is chosen later) and the units that stay where they are.
 */
function disassemble(ctx,units,fixed){
  const {size}=ctx,alive=new Set(units),events=[],owner=new Int32Array(ctx.parts.length).fill(-1);
  let list=[...units];
  const own=u=>{let id=list.indexOf(u);if(id<0)id=list.push(u)-1;for(const part of u.parts)owner[part.n]=id};
  list.forEach((u,id)=>{for(const part of u.parts)owner[part.n]=id});
  for(const n of fixed)owner[n]=-2;
  const present=n=>owner[n]===-2?!ctx.ignored.has(n):owner[n]>=0&&alive.has(list[owner[n]]);
  const boxOf=u=>u.box||(u.box=u.parts.reduce((box,part)=>addBox(box,part.box),emptyBox()));
  const volume=box=>Math.max(sizeOf(box,0),size*.01)*Math.max(sizeOf(box,1),size*.01)*Math.max(sizeOf(box,2),size*.01);
  const pickBase=()=>{
    let best=null,score=-1;
    for(const u of alive){const s=volume(boxOf(u))*(ctx.roots.has(u.parts[0].id)?3:1);if(s>score){score=s;best=u}}
    return best;
  };
  const base=pickBase(),centre=centreOf(boxOf(base));

  const directions=()=>ctx.frames.flatMap((frame,f)=>[{f,side:0,dir:frame.w},{f,side:1,dir:frame.w.map(x=>0-x)}]);
  /** The two ways along its own slanted axis, for a part that has one. */
  const ownWays=u=>u.parts.length===1&&u.parts[0].tilt?[u.parts[0].tilt,u.parts[0].tilt.map(x=>0-x)].map(dir=>({own:true,dir})):[];
  /** Looked at for this unit alone, so it costs little however many slanted axes there are. */
  const stopped=(u,dir)=>{
    for(const other of ctx.parts){
      if(!present(other.n)||owner[other.n]>=0&&list[owner[other.n]]===u)continue;
      if(meets(u,other,dir,size*2))return true;
    }
    return false;
  };
  const blocked=(u,f,side)=>{
    const lists=relate(ctx,ctx.frames[f])[side];
    for(const part of u.parts)for(const n of lists[part.n])if(present(n)&&!(owner[n]>=0&&list[owner[n]]===u))return true;
    return false;
  };

  const used=new Map(),keyOf=dir=>dir.map(x=>x.toFixed(3)).join();
  /** How good it is for a unit to leave this way. */
  const score=(u,dir,rest)=>{
    const box=boxOf(u),c=centreOf(box),lead=u.parts[0];
    let s=0;
    const hint=ctx.added.get(lead.id)?.dir;
    if(hint&&dot(hint,dir)>.95)s+=3;
    if(u.parts.length===1){
      const round=lead.fastener?lead.tilt||lead.axis:null;
      if(round&&Math.abs(dot(round,dir))>.95)s+=4;
    }
    // Out on the side it sits on.
    let half=0,away=0,front=0;
    for(let k=0;k<3;k++){
      half+=Math.abs(dir[k])*sizeOf(rest,k)/2;away+=dir[k]*(c[k]-centre[k]);
      front+=dir[k]>0?dir[k]*rest[k+3]:dir[k]*rest[k];
    }
    const escape=front-Math.min(dir[0]*box[0],dir[0]*box[3])-Math.min(dir[1]*box[1],dir[1]*box[4])-Math.min(dir[2]*box[2],dir[2]*box[5]);
    s+=2.5*Math.max(-1,Math.min(1,away/(half*.6||1)));
    if(Math.abs(dir[ctx.main])>.95)s+=.8;
    s+=Math.min(1,(used.get(keyOf(dir))||0)/units.length*3)*.8;
    if(!dir.some(x=>Math.abs(x)>.95)&&!(lead.tilt&&Math.abs(dot(lead.tilt,dir))>.99))s-=1;
    return s-1.5*Math.max(0,escape)/size;
  };
  const leave=(u,moves)=>{
    alive.delete(u);events.push({unit:u,moves});
    const key=keyOf(moves.at(-1).dir);used.set(key,(used.get(key)||0)+1);
  };

  /** All that are free and go a good way; when none goes a good way, the best one. */
  function peel(){
    const rest=[...alive].reduce((box,u)=>addBox(box,boxOf(u)),emptyBox()),dirs=directions(),good=[];
    let fallback=null;
    for(const u of alive){
      if(u===base)continue;
      let best=null,ideal=-Infinity;
      for(const d of [...dirs,...ownWays(u)]){
        const s=score(u,d.dir,rest);
        ideal=Math.max(ideal,s);
        if((!best||s>best.s)&&!(d.own?stopped(u,d.dir):blocked(u,d.f,d.side)))best={u,dir:d.dir,s};
      }
      if(!best)continue;
      best.loss=ideal-best.s;
      if(best.loss<2.2)good.push(best);else if(!fallback||best.loss<fallback.loss)fallback=best;
    }
    if(!good.length&&fallback)good.push(fallback);
    for(const item of good)leave(item.u,[{dir:item.dir}]);
    return good.length>0;
  }

  /** The smallest group that can only leave together. */
  function group(){
    const units=[...alive],at=new Map(units.map((u,i)=>[u,i])),rest=units.reduce((box,u)=>addBox(box,boxOf(u)),emptyBox());
    let best=null;
    for(const d of directions()){
      const lists=relate(ctx,ctx.frames[d.f])[d.side];
      const edges=units.map(u=>{
        const found=new Set();
        for(const part of u.parts)for(const n of lists[part.n]){
          if(!present(n))continue;
          // What never moves counts as part of the base.
          const other=owner[n]<0?at.get(base):at.get(list[owner[n]]);
          if(other!==at.get(u))found.add(other);
        }
        return [...found];
      });
      for(const found of closedGroups(units.length,edges)){
        const members=found.map(i=>units[i]);
        if(members.includes(base)||members.length<2)continue;
        const joined=unit(members.flatMap(u=>u.parts),members,{keep:false});
        const s=score(joined,d.dir,rest)-members.length*100;
        if(!best||s>best.s)best={members,joined,dir:d.dir,s};
      }
    }
    if(!best)return false;
    for(const u of best.members)alive.delete(u);
    alive.add(best.joined);own(best.joined);
    ctx.groups.push(best.joined.parts.map(part=>part.id));
    leave(best.joined,[{dir:best.dir}]);
    return true;
  }

  /** A build unit that cannot move whole is taken as the parts it is made of. */
  function split(){
    let best=null;
    for(const u of alive)if(u.kids&&!u.keep&&(!best||u.parts.length>best.parts.length))best=u;
    if(!best)return false;
    alive.delete(best);
    for(const kid of best.kids){alive.add(kid);own(kid)}
    return true;
  }

  /** How far a unit can go one way before something is in the way. */
  function room(u,d,limit){
    const frame=ctx.frames[d.f],lists=relate(ctx,frame)[d.side];
    let far=limit;
    const seen=new Set();
    for(const part of u.parts)for(const n of lists[part.n]){
      if(!present(n)||owner[n]>=0&&list[owner[n]]===u)continue;
      for(const mine of u.parts){
        if(!seen.has(mine.n*65536+n)){seen.add(mine.n*65536+n);far=Math.min(far,gapBetween(ctx,frame,mine,ctx.parts[n],d.side?-1:1,far))}
        if(far<ctx.tol*2)return far;
      }
    }
    return far;
  }
  /** Does a unit, on its way dist along dir, share more with another part than it did at home? */
  function meets(u,other,dir,dist){
    const f=ctx.frames[0];
    for(const part of u.parts){
      const A=viewOf(f,part).box,B=viewOf(f,other).box;
      let apart=false;
      for(let k=0;k<3;k++){
        const o=dot(dir,[f.u,f.v,f.w][k])*dist;
        if(A[k]+Math.min(0,o)>=B[k+3]||B[k]>=A[k+3]+Math.max(0,o))apart=true;
      }
      if(!apart&&inside(ctx,part,other,dir,dist))return true;
    }
    return false;
  }

  /** A way out in two moves: first a bit one way, then off another. */
  function twoMoves(){
    const dirs=directions(),rest=[...alive].reduce((box,u)=>addBox(box,boxOf(u)),emptyBox());
    const candidates=[...alive].filter(u=>u!==base).sort((a,b)=>a.parts.length-b.parts.length).slice(0,24);
    for(const u of candidates){
      ctx.check();
      if(ctx.late)return false;
      let best=null;
      for(const first of dirs){
        const free=room(u,first,size*.6);
        if(free<ctx.tol*2)continue;
        for(const dist of [free*.98,free*.5])for(const second of dirs){
          if(second.f===first.f)continue;
          const frame=ctx.frames[second.f],shift=[frame.u,frame.v,frame.w].map(axis=>dot(axis,first.dir)*dist);
          let stopped=false;
          for(const other of ctx.parts){
            if(!present(other.n)||owner[other.n]>=0&&list[owner[other.n]]===u)continue;
            for(const part of u.parts){
              if(pairBits(ctx,frame,part,other,shift)&(second.side?2:1)){stopped=true;break}
            }
            if(stopped)break;
          }
          if(stopped)continue;
          const s=score(u,second.dir,rest)-dist/size;
          if(!best||s>best.s)best={s,moves:[{dir:first.dir,dist},{dir:second.dir}]};
        }
      }
      if(best){leave(u,best.moves);return true}
    }
    return false;
  }

  let extra=0;
  while(alive.size>1){
    ctx.check();
    if(peel()||twoMoves()||group()||split())continue;
    // Nothing moves along the model's axes: try the axes that slanted parts are built along.
    if(extra<ctx.extra.length&&ctx.frames.length<3+ctx.extra.length&&!ctx.late){ctx.frames.push(frameOf(ctx.extra[ctx.frames.length-3]));extra++;continue}
    // What only the surroundings hold back goes through them; they are see-through.
    if(fixed.some(n=>!ctx.ignored.has(n))){for(const n of fixed)ctx.ignored.add(n);ctx.throughFixed=true;continue}
    break;
  }
  return {events,stay:[...alive],base};
}

/** How far part i can go along a frame before it meets j, at most limit. sign -1: towards -w. */
function gapBetween(ctx,frame,i,j,sign,limit){
  const a=viewOf(frame,i),b=viewOf(frame,j),A=a.box,B=b.box,{eps}=ctx;
  const u0=Math.max(A[0],B[0]),u1=Math.min(A[3],B[3]),v0=Math.max(A[1],B[1]),v1=Math.min(A[4],B[4]);
  if(u1-u0<=eps||v1-v0<=eps)return limit;
  const nu=rays(ctx,u1-u0,ctx.fine),nv=rays(ctx,v1-v0,ctx.fine);
  const du=(u1-u0)/nu,dv=(v1-v0)/nv;
  ctx.one.cast(a,u0,v0,du,dv,nu,nv,eps*.1);ctx.two.cast(b,u0,v0,du,dv,nu,nv,eps*.1);
  let far=limit;
  for(let s=0;s<nu*nv;s++){
    const n=ctx.one.count[s],m=ctx.two.count[s],base=s*HITS;
    if(!n||!m)continue;
    for(let p=0;p<n;p+=2)for(let q=0;q<m;q+=2){
      const p0=sign>0?ctx.one.hits[base+p]:-ctx.one.hits[base+p+1],p1=sign>0?ctx.one.hits[base+p+1]:-ctx.one.hits[base+p];
      const q0=sign>0?ctx.two.hits[base+q]:-ctx.two.hits[base+q+1],q1=sign>0?ctx.two.hits[base+q+1]:-ctx.two.hits[base+q];
      if(stretches(p0,p1,q0,q1,eps,ctx.tol,false)&1)far=Math.min(far,Math.max(0,q0-p1));
    }
  }
  return far;
}

/** Whether part i, on its way dist along dir, meets j: rays along dir. */
function inside(ctx,i,j,dir,dist){
  const key=dir.map(x=>x.toFixed(3)).join();
  let frame=ctx.probe.get(key);
  if(!frame)ctx.probe.set(key,frame=frameOf(dir));
  const sign=dot(frame.w,dir)>0?1:-1;
  const a=viewOf(frame,i),b=viewOf(frame,j),A=a.box,B=b.box;
  const u0=Math.max(A[0],B[0]),u1=Math.min(A[3],B[3]),v0=Math.max(A[1],B[1]),v1=Math.min(A[4],B[4]);
  if(u1-u0<=ctx.eps||v1-v0<=ctx.eps)return false;
  const nu=rays(ctx,u1-u0,ctx.fine),nv=rays(ctx,v1-v0,ctx.fine);
  const du=(u1-u0)/nu,dv=(v1-v0)/nv;
  ctx.one.cast(a,u0,v0,du,dv,nu,nv,ctx.eps*.1);ctx.two.cast(b,u0,v0,du,dv,nu,nv,ctx.eps*.1);
  for(let s=0;s<nu*nv;s++){
    const n=ctx.one.count[s],m=ctx.two.count[s],base=s*HITS;
    if(!n||!m)continue;
    for(let p=0;p<n;p+=2){
      const p0=ctx.one.hits[base+p],p1=ctx.one.hits[base+p+1];
      for(let q=0;q<m;q+=2){
        const q0=ctx.two.hits[base+q],q1=ctx.two.hits[base+q+1];
        // The most they share anywhere on the way, not only where the move ends.
        const step=sign*dist,now=Math.min(p1,q1)-Math.max(p0,q0),end=Math.min(p1+step,q1)-Math.max(p0+step,q0);
        const t1=q0-p0,t2=q1-p1,full=Math.max(Math.min(t1,t2),Math.min(0,step))<=Math.min(Math.max(t1,t2),Math.max(0,step));
        const most=full?Math.min(p1-p0,q1-q0):Math.max(now,end);
        if(most-Math.max(0,now)>Math.min(ctx.tol,now>ctx.eps?ctx.tol:ctx.eps))return true;
      }
    }
  }
  return false;
}

/* ---------- distances and timing ---------- */

/** How far along dir the boxes must go from at to be clear of all the others by gap. */
function clearOf(moving,at,dir,start,obstacles,gap){
  const barred=[];
  for(const box of moving)for(const other of obstacles){
    let enter=-Infinity,exit=Infinity;
    for(let k=0;k<3;k++){
      const low=other[k]-gap-(box[k+3]+at[k]),high=other[k+3]+gap-(box[k]+at[k]);
      if(Math.abs(dir[k])<1e-9){if(low>=-1e-9||high<=1e-9){exit=-Infinity;break}continue}
      const a=low/dir[k],b=high/dir[k];
      enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
    }
    if(exit>start&&exit>enter)barred.push([enter,exit]);
  }
  let t=start;
  for(const [enter,exit] of barred.sort((a,b)=>a[0]-b[0])){
    if(enter>=t-1e-9)break;
    if(exit>t)t=exit;
  }
  return t;
}
const moved=(box,at)=>addBox(emptyBox(),box,...at);

/**
 * The layout of one level: how far everything goes and when. Returns moves per part as
 * {offset,start,end} (times in steps), the box of the opened set and how many steps it takes.
 */
function lay(ctx,units,fixed,depth){
  const {events,stay,base}=disassemble(ctx,units,fixed),{size}=ctx;
  const gapFor=box=>Math.min(size*.03,size*.008+longestOf(box)*.18);
  const home=u=>u.parts.reduce((box,part)=>addBox(box,part.box),emptyBox());
  // What leaves as a unit is opened inside first, so that the room it needs afterwards is known.
  const opened=(u,around)=>{
    if(u.parts.length<2||u.keep||!u.kids||depth>6)return {legs:new Map(),boxes:u.parts.map(part=>part.box),steps:0};
    return lay(ctx,u.kids,around,depth+1);
  };
  // Every part keeps a box of its own, over all the way it goes: an opened unit is not one big block.
  const legs=new Map(),obstacles=[];
  const inner=new Map();
  // What leaves is opened far from everything. What stays is opened with the rest that stays still around it.
  for(const event of events)inner.set(event.unit,opened(event.unit,[]));
  const still=[...fixed,...stay.flatMap(u=>u.parts.map(part=>part.n))];
  for(const u of stay)inner.set(u,opened(u,still.filter(n=>!u.parts.some(part=>part.n===n))));
  for(const u of stay){
    obstacles.push(...inner.get(u).boxes);
    if(u!==base&&!u.kids)for(const part of u.parts)ctx.stuck.add(part.id);
  }
  // Surroundings that stand clear of the model are kept clear of; what is all around it cannot be.
  const here=units.reduce((box,u)=>addBox(box,home(u)),emptyBox());
  for(const n of fixed){
    const box=ctx.parts[n].box;
    if([0,1,2].some(k=>box[k]>=here[k+3]||here[k]>=box[k+3]))obstacles.push(box);
  }
  // From the last to leave to the first: each goes past what left after it.
  for(let e=events.length-1;e>=0;e--){
    const event=events[e],u=event.unit,open=inner.get(u),at=[0,0,0];
    const whole=home(u),swept=[...open.boxes];
    for(const [m,move] of event.moves.entries()){
      const last=m===event.moves.length-1;
      // Before the last move the unit is still whole; at its end it needs room for all it opens into.
      if(last)move.dist=clearOf(open.boxes,at,move.dir,gapFor(whole),obstacles,gapFor(whole));
      const from=at.slice();
      for(let k=0;k<3;k++)at[k]+=move.dir[k]*move.dist;
      for(const box of last?open.boxes:[whole])swept.push(addBox(moved(box,from),box,...at));
    }
    // What it opens into lies where it ends up.
    for(let i=0;i<open.boxes.length;i++)swept[i]=moved(open.boxes[i],at);
    event.swept=swept;event.around=swept.reduce((box,other)=>addBox(box,other),whole.slice());event.open=open;
    obstacles.push(...swept);
  }
  // When each may start: after what stood in its way, and after what it would meet on the way.
  let steps=0;
  const meet=(a,b)=>[0,1,2].every(k=>a[k]<b[k+3]&&b[k]<a[k+3]);
  const relies=(later,first)=>{
    const dir=later.moves[0].dir,members=new Set(first.unit.parts.map(part=>part.n));
    for(let f=0;f<ctx.frames.length;f++){
      const along=dot(ctx.frames[f].w,dir);
      if(Math.abs(along)<.999)continue;
      const lists=relate(ctx,ctx.frames[f])[along>0?0:1];
      return later.unit.parts.some(part=>lists[part.n].some(n=>members.has(n)));
    }
    return true;
  };
  events.forEach((event,e)=>{
    let start=0;
    for(let f=0;f<e;f++){
      const before=events[f],same=before.moves.length===1&&event.moves.length===1&&dot(before.moves[0].dir,event.moves[0].dir)>.999;
      // Going the same way, the one in front stays in front: it only needs a head start.
      if(same){if(before.start+.3>start&&relies(event,before))start=before.start+.3}
      else if(before.end>start&&(event.moves.length>1||before.moves.length>1||meet(before.around,event.around)||relies(event,before)))start=before.end;
    }
    event.start=start;event.end=start+event.moves.length;
    steps=Math.max(steps,event.end+event.open.steps);
  });
  for(const event of events){
    const outer=event.moves.map((move,m)=>({offset:move.dir.map(x=>x*move.dist),start:event.start+m,end:event.start+m+1}));
    for(const part of event.unit.parts){
      const own=(event.open.legs.get(part.id)||[]).map(leg=>({...leg,start:leg.start+event.end,end:leg.end+event.end}));
      legs.set(part.id,[...outer,...own]);
    }
    ctx.order.push(...event.unit.parts.map(part=>part.id));
  }
  // What stays may still be opened where it is, once the rest has left it.
  const last=events.reduce((m,event)=>Math.max(m,event.end),0);
  for(const u of stay){
    const open=inner.get(u);
    for(const [id,list] of open.legs)legs.set(id,list.map(leg=>({...leg,start:leg.start+last,end:leg.end+last})));
    steps=Math.max(steps,last+open.steps);
  }
  return {legs,boxes:obstacles.slice(),steps};
}

/** Slanted directions many faces look along: candidates for when the model's own axes are not enough. */
function slanted(parts,most=3){
  const found=new Map();
  let total=0;
  for(const part of parts){
    const p=part.positions,index=part.index,step=Math.max(1,Math.floor(index.length/3/400));
    for(let t=0;t<index.length/3;t+=step){
      const a=index[t*3]*3,b=index[t*3+1]*3,c=index[t*3+2]*3;
      const n=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]),area=Math.hypot(...n)*step;
      if(!area)continue;
      total+=area;
      const d=normal(n),lead=d.findIndex(x=>Math.abs(x)>.02),sign=d[lead]<0?-1:1;
      if(d.some(x=>Math.abs(x)>.995))continue;
      const key=d.map(x=>Math.round(x*sign*25)).join();
      const item=found.get(key)||{area:0,d:d.map(x=>x*sign)};
      item.area+=area;found.set(key,item);
    }
  }
  return [...found.values()].filter(item=>item.area>total*.02).sort((a,b)=>b.area-a.area).slice(0,most).map(item=>item.d);
}

/**
 * The plan of how a model comes apart.
 * parts: [{id,name,label,positions,index?}]. Parts with the same id are one body.
 * options: moves [{add:[id],on:[id],dir:[x,y,z],step}] the way each part was fitted and from which side;
 *   fixed [id] stay and are obstacles; keepTogether [[id]]; axes [[x,y,z]] more directions to try;
 *   tolerance (length); budget (ms); onProgress(share); signal.
 */
export function planExplode(parts,options={}){
  const started=clock(),{moves=[],fixed=[],keepTogether=[],budget=15000,onProgress,signal}=options;
  const bodies=prepare(parts),fixedIds=new Set(fixed.map(String));
  const own=bodies.filter(body=>!fixedIds.has(body.id)),ownBox=own.reduce((box,body)=>addBox(box,body.box),emptyBox());
  const size=own.length?longestOf(ownBox)||1:1;
  for(const body of bodies){body.axis=roundAxis(body.box);body.tilt=tiltedAxis(body)}
  const overlapping=new Set();
  const ctx={
    parts:bodies,size,own:ownBox,eps:size*4e-4,tol:options.tolerance??size*.0015,cell:size/260,fine:40,
    one:new Raster(),two:new Raster(),probe:new Map(),late:false,ignored:new Set(),throughFixed:false,
    frames:[frameOf([1,0,0]),frameOf([0,1,0]),frameOf([0,0,1])],
    extra:[...(options.axes||[]),...moves.map(move=>move.dir).filter(dir=>dir&&!normal(dir).some(x=>Math.abs(x)>.995))],
    main:own.length?stackAxis(own.map(body=>({min:body.box.slice(0,3),max:body.box.slice(3)}))):2,
    groups:[],order:[],stuck:new Set(),added:new Map(),screwed:new Map(),roots:new Set(),onProgress:null,overlapping,
    /** A screw or nut already in its thread may be turned out along its axis. */
    threads(i,j,along){
      if(along<0)return false;
      // What the build says is screwed on, a bezel or a cap, has a thread too.
      const turned=part=>part.fastener&&part.axis?.[along]===1||ctx.screwed.get(part.id)===along;
      return turned(i)||turned(j);
    },
    check(){
      if(signal?.aborted)throw new Error("Avbrutt");
      const spent=clock()-started;
      if(spent>budget*.35)ctx.fine=24;
      if(spent>budget*.6)ctx.fine=12;
      if(spent>budget)ctx.late=true;
    }
  };
  for(const move of moves)if(move.by==="screw"&&move.dir){
    const along=move.dir.findIndex(x=>Math.abs(x)>.99);
    if(along>=0)for(const id of move.add||[])ctx.screwed.set(String(id),along);
  }
  for(const d of slanted(own))if(!ctx.extra.some(e=>Math.abs(dot(normal(e),d))>.99))ctx.extra.push(d);
  ctx.extra=ctx.extra.map(normal).filter((d,i,all)=>all.findIndex(e=>Math.abs(dot(d,e))>.99)===i).slice(0,3);
  const {units,added}=unitsOf(own,moves,keepTogether);
  ctx.added=added;
  for(const move of moves)for(const id of move.on||[])if(!added.has(id))ctx.roots.add(id);

  relate(ctx,ctx.frames[0]);onProgress?.(.25);ctx.check();
  relate(ctx,ctx.frames[1]);onProgress?.(.45);ctx.check();
  relate(ctx,ctx.frames[2]);onProgress?.(.65);ctx.check();

  const fixedN=bodies.filter(body=>fixedIds.has(body.id)).map(body=>body.n);
  const whole=own.length?lay(ctx,units,fixedN,0):{legs:new Map(),steps:0};
  const total=Math.max(1,whole.steps),legs={},round=value=>Number(value.toPrecision(5));
  const used=new Set();
  let moved=0,twice=0;
  for(const body of bodies){
    const list=(whole.legs.get(body.id)||[]).filter(leg=>Math.hypot(...leg.offset)>size*1e-5);
    legs[body.id]=list.map(leg=>({offset:leg.offset.map(x=>Math.abs(x)<size*1e-5?0:round(x)),from:round(leg.start/total),to:round(Math.min(1,leg.end/total))}));
    if(list.length)moved++;
    if(list.length>1)twice++;
    for(const leg of list){
      const d=normal(leg.offset);
      used.add(d.map(x=>Math.abs(x)<.01?0:Math.round(x*100)/100).join());
    }
  }
  onProgress?.(1);
  // Only those that never move at all count as stuck.
  const stuck=[...ctx.stuck].filter(id=>!legs[id]?.length);
  return {version:1,legs,order:ctx.order.filter((id,i,all)=>all.indexOf(id)===i),groups:ctx.groups,stuck,
    stats:{parts:own.length,fixed:fixedN.length,moved,twoLegs:twice,directions:used.size,steps:Math.round(total*10)/10,
      extraAxes:ctx.frames.length-3,throughFixed:ctx.throughFixed,degraded:ctx.fine<40||ctx.late,ms:Math.round(clock()-started)}};
}

/** Where a part is when the slider stands at value: its offset from the assembled place. */
export function placeAt(plan,partId,value,out=[0,0,0]){
  out[0]=out[1]=out[2]=0;
  for(const {offset,from,to} of plan.legs[partId]||[]){
    const k=ramp(value,from,to);
    out[0]+=offset[0]*k;out[1]+=offset[1]*k;out[2]+=offset[2]*k;
  }
  return out;
}
