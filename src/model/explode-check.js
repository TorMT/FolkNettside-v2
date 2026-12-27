// Do parts go through each other while a model is taken apart? Works from the triangles, apart from the planner,
// which works from depth maps: a mistake in one is not repeated in the other. Pure, no three.js.
//
// How deep two parts are in each other: the farthest any point of one surface lies inside the other solid,
// measured to that solid's surface. What already overlaps in the assembled model (threads, press fits) is the
// baseline of that pair; only what goes deeper than it by more than the tolerance is a collision.
//
// The slider is not sampled at fixed places. Each pair is followed along the way the two move in relation to each
// other, and looked at every time that has grown by one step (from the thinner of the two parts), or skipped ahead
// by the gap between their surfaces. Depth changes no faster than the parts move, so a collision deeper than
// tolerance + step / 2 cannot fall between two looks, however fast the pass is on the slider.

const LEAF=4;
const RAYS=[[1,.0137,.0071],[.0093,1,.0151],[.0117,.0089,1]];

/** Triangles of a part as a tree of boxes. */
function buildTree(positions,index){
  const count=Math.floor((index?index.length:positions.length/3)/3);
  const raw=new Float64Array(count*9),centres=new Float64Array(count*3),order=[];
  for(let t=0;t<count;t++){
    for(let c=0;c<3;c++){
      const v=index?index[t*3+c]:t*3+c;
      for(let k=0;k<3;k++)raw[t*9+c*3+k]=positions[v*3+k];
    }
    const [ax,ay,az,bx,by,bz,cx,cy,cz]=raw.subarray(t*9,t*9+9);
    const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    if(!(Math.hypot(nx,ny,nz)>0))continue;
    for(let k=0;k<3;k++)centres[t*3+k]=(raw[t*9+k]+raw[t*9+3+k]+raw[t*9+6+k])/3;
    order.push(t);
  }
  const boxes=[],first=[],size=[],child=[];
  const make=(from,to)=>{
    const node=first.length,box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    const mid=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    for(let i=from;i<to;i++){
      const t=order[i];
      for(let k=0;k<3;k++){
        for(let c=0;c<3;c++){const v=raw[t*9+c*3+k];if(v<box[k])box[k]=v;if(v>box[k+3])box[k+3]=v}
        const v=centres[t*3+k];if(v<mid[k])mid[k]=v;if(v>mid[k+3])mid[k+3]=v;
      }
    }
    boxes.push(...box);first.push(from);size.push(to-from);child.push(-1,-1);
    if(to-from>LEAF){
      const spread=[mid[3]-mid[0],mid[4]-mid[1],mid[5]-mid[2]],axis=spread.indexOf(Math.max(...spread));
      const slice=order.slice(from,to).sort((a,b)=>centres[a*3+axis]-centres[b*3+axis]);
      for(let i=0;i<slice.length;i++)order[from+i]=slice[i];
      const half=(from+to)>>1;
      const left=make(from,half),right=make(half,to);
      child[node*2]=left;child[node*2+1]=right;
    }
    return node;
  };
  if(order.length)make(0,order.length);
  const tri=new Float64Array(order.length*9);
  order.forEach((t,i)=>tri.set(raw.subarray(t*9,t*9+9),i*9));
  return {tri,count:order.length,boxes:Float64Array.from(boxes),first:Int32Array.from(first),size:Int32Array.from(size),child:Int32Array.from(child)};
}

/** Squared distance from a point to triangle i of the tree (Ericson, Real-Time Collision Detection 5.1.5). */
function triangleDistance(tri,i,px,py,pz){
  const o=i*9,ax=tri[o],ay=tri[o+1],az=tri[o+2];
  const abx=tri[o+3]-ax,aby=tri[o+4]-ay,abz=tri[o+5]-az,acx=tri[o+6]-ax,acy=tri[o+7]-ay,acz=tri[o+8]-az;
  const apx=px-ax,apy=py-ay,apz=pz-az;
  const d1=abx*apx+aby*apy+abz*apz,d2=acx*apx+acy*apy+acz*apz;
  let u=0,v=0;
  if(!(d1<=0&&d2<=0)){
    const bpx=apx-abx,bpy=apy-aby,bpz=apz-abz,d3=abx*bpx+aby*bpy+abz*bpz,d4=acx*bpx+acy*bpy+acz*bpz;
    const cpx=apx-acx,cpy=apy-acy,cpz=apz-acz,d5=abx*cpx+aby*cpy+abz*cpz,d6=acx*cpx+acy*cpy+acz*cpz;
    const vc=d1*d4-d3*d2,vb=d5*d2-d1*d6,va=d3*d6-d5*d4;
    if(d3>=0&&d4<=d3)u=1;
    else if(vc<=0&&d1>=0&&d3<=0)u=d1/(d1-d3);
    else if(d6>=0&&d5<=d6)v=1;
    else if(vb<=0&&d2>=0&&d6<=0)v=d2/(d2-d6);
    else if(va<=0&&d4-d3>=0&&d5-d6>=0){v=(d4-d3)/(d4-d3+(d5-d6));u=1-v}
    else{const sum=va+vb+vc;u=vb/sum;v=vc/sum}
  }
  const x=apx-abx*u-acx*v,y=apy-aby*u-acy*v,z=apz-abz*u-acz*v;
  return x*x+y*y+z*z;
}

const stack=new Int32Array(256);
/** The squared distance to the surface, or -1 as soon as something lies within the squared distance "near". */
function surfaceDistance(tree,x,y,z,near){
  const {boxes,first,size,child,tri}=tree;
  let best=Infinity,top=0;
  stack[top++]=0;
  const away=node=>{
    const o=node*6;
    const dx=Math.max(boxes[o]-x,0,x-boxes[o+3]),dy=Math.max(boxes[o+1]-y,0,y-boxes[o+4]),dz=Math.max(boxes[o+2]-z,0,z-boxes[o+5]);
    return dx*dx+dy*dy+dz*dz;
  };
  while(top){
    const node=stack[--top];
    if(away(node)>=best)continue;
    const left=child[node*2];
    if(left<0){
      for(let i=first[node],end=i+size[node];i<end;i++){
        const d=triangleDistance(tri,i,x,y,z);
        if(d<=near)return -1;
        if(d<best)best=d;
      }
      continue;
    }
    const right=child[node*2+1];
    if(away(left)<away(right)){stack[top++]=right;stack[top++]=left}
    else{stack[top++]=left;stack[top++]=right}
  }
  return best;
}

/** How many times the surface is wound round a point, counted along one ray: out +1, in -1. */
function winding(tree,x,y,z,d){
  const {boxes,first,size,child,tri}=tree,ix=1/d[0],iy=1/d[1],iz=1/d[2];
  let turns=0,top=0;
  stack[top++]=0;
  while(top){
    const node=stack[--top],o=node*6;
    // All ray directions are positive along every axis.
    const enter=Math.max((boxes[o]-x)*ix,(boxes[o+1]-y)*iy,(boxes[o+2]-z)*iz,0);
    const leave=Math.min((boxes[o+3]-x)*ix,(boxes[o+4]-y)*iy,(boxes[o+5]-z)*iz);
    if(leave<enter)continue;
    if(child[node*2]>=0){stack[top++]=child[node*2];stack[top++]=child[node*2+1];continue}
    for(let i=first[node],end=i+size[node];i<end;i++){
      const at=i*9,ax=tri[at],ay=tri[at+1],az=tri[at+2];
      const abx=tri[at+3]-ax,aby=tri[at+4]-ay,abz=tri[at+5]-az,acx=tri[at+6]-ax,acy=tri[at+7]-ay,acz=tri[at+8]-az;
      const hx=d[1]*acz-d[2]*acy,hy=d[2]*acx-d[0]*acz,hz=d[0]*acy-d[1]*acx;
      const det=abx*hx+aby*hy+abz*hz;
      if(det===0)continue;
      const sx=x-ax,sy=y-ay,sz=z-az,u=(sx*hx+sy*hy+sz*hz)/det;
      if(u<0||u>1)continue;
      const qx=sy*abz-sz*aby,qy=sz*abx-sx*abz,qz=sx*aby-sy*abx,v=(d[0]*qx+d[1]*qy+d[2]*qz)/det;
      if(v<0||u+v>1)continue;
      // det is -(d · normal).
      if((acx*qx+acy*qy+acz*qz)/det>0)turns+=det<0?1:-1;
    }
  }
  return turns;
}
function inside(tree,x,y,z){
  const a=winding(tree,x,y,z,RAYS[0])!==0,b=winding(tree,x,y,z,RAYS[1])!==0;
  return a===b?a:winding(tree,x,y,z,RAYS[2])!==0;
}

/** Points spread over the surface, one for each small cube of side h/2 the surface passes, shuffled. */
function surfacePoints(tree,h,limit){
  for(;;){
    const seen=new Set(),points=[],cell=h/2,{tri}=tree;
    const add=(x,y,z)=>{
      const key=Math.round(x/cell)+","+Math.round(y/cell)+","+Math.round(z/cell);
      if(!seen.has(key)){seen.add(key);points.push(x,y,z)}
    };
    for(let i=0;i<tree.count&&points.length<=limit*3;i++){
      const o=i*9;
      const at=(u,v)=>add(...[0,1,2].map(k=>tri[o+k]*(1-u-v)+tri[o+3+k]*u+tri[o+6+k]*v));
      const edge=(a,b)=>Math.hypot(tri[o+a]-tri[o+b],tri[o+a+1]-tri[o+b+1],tri[o+a+2]-tri[o+b+2]);
      const n=Math.min(200,Math.max(1,Math.ceil(Math.max(edge(0,3),edge(3,6),edge(6,0))/h)));
      // The middles of the small triangles first: a point inside a face says more than one on its rim.
      for(let a=0;a<n;a++)for(let b=0;a+b<n;b++){
        at((a+1/3)/n,(b+1/3)/n);
        if(a+b<n-1)at((a+2/3)/n,(b+2/3)/n);
      }
      for(let a=0;a<=n;a++)for(let b=0;a+b<=n;b++)at(a/n,b/n);
    }
    if(points.length<=limit*3){
      const out=Float64Array.from(points);
      for(let i=out.length/3-1,seed=12345;i>0;i--){
        seed=(seed*48271)%2147483647;
        const j=seed%(i+1);
        for(let k=0;k<3;k++){const t=out[i*3+k];out[i*3+k]=out[j*3+k];out[j*3+k]=t}
      }
      return out;
    }
    h*=1.35;
  }
}

/**
 * Small cubes through a part: 0 wholly outside the material, 1 wholly inside it, 2 the surface may pass through.
 * Most points are settled by looking up their cube.
 */
function cubes(tree,min,max){
  const sides=[0,1,2].map(k=>max[k]-min[k]),biggest=Math.max(...sides)||1;
  let cell=biggest/96;
  const counts=()=>sides.map(side=>Math.max(1,Math.ceil(side/cell)));
  while(counts().reduce((x,y)=>x*y)>Math.min(200000,Math.max(512,tree.count*24)))cell*=1.2;
  const n=counts(),state=new Uint8Array(n[0]*n[1]*n[2]).fill(3),{tri}=tree;
  const place=(v,k)=>Math.min(n[k]-1,Math.max(0,Math.floor((v-min[k])/cell)));
  const edge=cell*1e-6;
  for(let t=0;t<tree.count;t++){
    const o=t*9,low=[],high=[];
    for(let k=0;k<3;k++){
      low[k]=place(Math.min(tri[o+k],tri[o+3+k],tri[o+6+k])-edge,k);
      high[k]=place(Math.max(tri[o+k],tri[o+3+k],tri[o+6+k])+edge,k);
    }
    // Only the cubes the plane of the triangle cuts.
    const ux=tri[o+3]-tri[o],uy=tri[o+4]-tri[o+1],uz=tri[o+5]-tri[o+2],vx=tri[o+6]-tri[o],vy=tri[o+7]-tri[o+1],vz=tri[o+8]-tri[o+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,reach=(Math.abs(nx)+Math.abs(ny)+Math.abs(nz))*(cell/2+edge);
    for(let z=low[2];z<=high[2];z++)for(let y=low[1];y<=high[1];y++)for(let x=low[0];x<=high[0];x++){
      const d=nx*(min[0]+(x+.5)*cell-tri[o])+ny*(min[1]+(y+.5)*cell-tri[o+1])+nz*(min[2]+(z+.5)*cell-tri[o+2]);
      if(Math.abs(d)<=reach)state[(z*n[1]+y)*n[0]+x]=2;
    }
  }
  // Each stretch of cubes the surface does not pass is either all inside or all outside: ask once for each.
  const queue=[];
  for(let start=0;start<state.length;start++){
    if(state[start]!==3)continue;
    const x0=start%n[0],y0=Math.floor(start/n[0])%n[1],z0=Math.floor(start/n[0]/n[1]);
    const value=inside(tree,min[0]+(x0+.5)*cell,min[1]+(y0+.5)*cell,min[2]+(z0+.5)*cell)?1:0;
    state[start]=value;queue.push(start);
    while(queue.length){
      const at=queue.pop(),x=at%n[0],y=Math.floor(at/n[0])%n[1],z=Math.floor(at/n[0]/n[1]);
      const step=(ok,next)=>{if(ok&&state[next]===3){state[next]=value;queue.push(next)}};
      step(x>0,at-1);step(x<n[0]-1,at+1);step(y>0,at-n[0]);step(y<n[1]-1,at+n[0]);step(z>0,at-n[0]*n[1]);step(z<n[2]-1,at+n[0]*n[1]);
    }
  }
  return (x,y,z)=>state[(place(z,2)*n[1]+place(y,1))*n[0]+place(x,0)];
}

/** A part made ready to be tested. */
function prepare(part,longest,{spacing,maxPoints}){
  const tree=buildTree(part.positions,part.index);
  if(!tree.count)return null;
  const b=tree.boxes,min=[b[0],b[1],b[2]],max=[b[3],b[4],b[5]],sides=[0,1,2].map(i=>max[i]-min[i]);
  const thin=Math.min(...sides),big=Math.max(...sides);
  const h=spacing||Math.max(longest*.002,Math.min(thin/2,big/12,longest*.02));
  let points=null,cube=null;
  return {id:part.id,name:part.name||part.id,label:part.label||"",tree,min,max,thin,
    get points(){return points||=surfacePoints(tree,h,maxPoints)},
    get cube(){return cube||=cubes(tree,min,max)}};
}

/**
 * The deepest a point of a lies inside b, when b stands at (rx,ry,rz) from its place and a in its own.
 * Only depths above "floor" are looked for: 0 comes back when there is none.
 */
function reach(a,b,rx,ry,rz,floor){
  const p=a.points,x0=b.min[0]+floor,y0=b.min[1]+floor,z0=b.min[2]+floor,x1=b.max[0]-floor,y1=b.max[1]-floor,z1=b.max[2]-floor;
  let deep=floor,found=0;
  for(let i=0;i<p.length;i+=3){
    const x=p[i]-rx,y=p[i+1]-ry,z=p[i+2]-rz;
    // A point deeper than "deep" must be that far inside the box too.
    if(x<=x0||x>=x1||y<=y0||y>=y1||z<=z0||z>=z1)continue;
    const kind=b.cube(x,y,z);
    if(!kind)continue;
    const d=surfaceDistance(b.tree,x,y,z,deep*deep);
    if(d<0||kind===2&&!inside(b.tree,x,y,z))continue;
    found=deep=Math.sqrt(d);
  }
  return found;
}
/** How deep two parts are in each other, b moved by r in relation to a. 0 when not deeper than floor. */
function depthOf(a,b,r,floor){
  // reach(x,y,r) takes x in its place and y moved by r.
  const first=reach(a,b,r[0],r[1],r[2],floor);
  const second=reach(b,a,-r[0],-r[1],-r[2],Math.max(floor,first));
  return Math.max(first,second);
}

/** Is a bit of one part inside the other, however shallow? b moved by r. */
function nested(a,b,r){
  const some=(one,other,sign)=>{
    const p=one.points;
    for(let i=0;i<p.length&&i<15;i+=3)if(inside(other.tree,p[i]-sign*r[0],p[i+1]-sign*r[1],p[i+2]-sign*r[2]))return true;
    return false;
  };
  return some(a,b,1)||some(b,a,-1);
}

/** A lower bound of the gap between the two surfaces, never searched beyond "enough". */
function surfaceGap(a,b,r,enough){
  const A=a.tree,B=b.tree;
  let best=enough*enough;
  const pairs=[0,0];
  const apart=(i,j)=>{
    let sum=0;
    for(let k=0;k<3;k++){
      const d=Math.max(A.boxes[i*6+k]-(B.boxes[j*6+k+3]+r[k]),0,B.boxes[j*6+k]+r[k]-A.boxes[i*6+k+3]);
      sum+=d*d;
    }
    return sum;
  };
  let steps=0;
  while(pairs.length){
    const j=pairs.pop(),i=pairs.pop(),d=apart(i,j);
    if(d>=best)continue;
    const al=A.child[i*2],bl=B.child[j*2];
    if(++steps>4000)return 0;
    if(al<0&&bl<0){best=d;if(!best)return 0;continue}
    if(bl<0||al>=0&&A.size[i]>=B.size[j])pairs.push(al,j,A.child[i*2+1],j);
    else pairs.push(i,bl,i,B.child[j*2+1]);
  }
  return Math.sqrt(best);
}

/** Do the boxes overlap by more than "by" on every axis, b moved by r? */
const boxesMeet=(a,b,r,by)=>a.min[0]+by<b.max[0]+r[0]&&b.min[0]+r[0]+by<a.max[0]&&a.min[1]+by<b.max[1]+r[1]&&
  b.min[1]+r[1]+by<a.max[1]&&a.min[2]+by<b.max[2]+r[2]&&b.min[2]+r[2]+by<a.max[2];

const clamp01=value=>Math.min(1,Math.max(0,value));
/** Where a plan has a part, when the caller gives no way of its own: every leg is added, eased from "from" to "to". */
function legsAt(plan,id,value,out){
  out[0]=out[1]=out[2]=0;
  for(const {offset,from,to} of plan.legs[id]||[]){
    const t=to>from?clamp01((value-from)/(to-from)):value>=to?1:0,k=t*t*(3-2*t);
    for(let i=0;i<3;i++)out[i]+=offset[i]*k;
  }
  return out;
}

/** The longest side of everything together. */
export function longestSide(parts){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const {positions} of parts)for(let i=0;i<positions.length;i+=3)for(let k=0;k<3;k++){
    const v=positions[i+k];
    if(v<min[k])min[k]=v;
    if(v>max[k])max[k]=v;
  }
  return Math.max(max[0]-min[0],max[1]-min[1],max[2]-min[2])||1;
}

/**
 * parts: [{id,name,positions,index?}] in their assembled places. plan: {legs:{[id]:[{offset,from,to}]}}.
 * options:
 *   place(id,value,out)  where the plan has a part (the planner's placeAt); default: eased legs added up
 *   tolerance            depth that does not count; default 0.2 % of the model's longest side
 *   samples              values that are always looked at, besides those the motion asks for
 *   step                 relative travel between two looks, in model units; default from the parts
 *   grid                 places on the slider the ways are read from
 *   only                 [[idA,idB]] to check just these pairs
 *   end                  false skips the test of the opened state
 *   deadline             stop after this many milliseconds; the result then says complete: false
 * Returns {worst, collisions:[{a,b,names,value,depth,assembled}], apartAtEnd:{overlaps,together}, travel, ...}.
 */
export function checkExplode(parts,plan,options={}){
  const started=Date.now();
  const longest=longestSide(parts),tolerance=options.tolerance??longest*.002;
  const place=options.place||((id,value,out)=>legsAt(plan,id,value,out));
  const grid=Math.max(2,options.grid??1000);
  const list=parts.map(part=>prepare(part,longest,{spacing:options.spacing,maxPoints:options.maxPoints??6000})).filter(Boolean);
  const values=[...new Set([...Array.from({length:grid+1},(_,i)=>i/grid),...(options.samples||[]),
    // Where a leg starts or stops the way turns a corner.
    ...Object.values(plan?.legs||{}).flat().flatMap(leg=>[leg.from,leg.to]).filter(v=>v>0&&v<1),1])].sort((a,b)=>a-b);
  const out=[0,0,0];
  // The way of each part, and the box round everything it passes.
  const ways=list.map(part=>{
    const way=new Float64Array(values.length*3),low=[0,0,0],high=[0,0,0];
    values.forEach((value,i)=>{
      place(part.id,value,out);
      for(let k=0;k<3;k++){way[i*3+k]=out[k];low[k]=Math.min(low[k],out[k]);high[k]=Math.max(high[k],out[k])}
    });
    return {way,min:part.min.map((v,k)=>v+low[k]),max:part.max.map((v,k)=>v+high[k])};
  });
  const wanted=options.only&&new Set(options.only.map(pair=>[...pair].sort().join("\n")));
  const asked=new Set(options.samples||[]);
  const way=(wa,wb,at,k)=>wb[at*3+k]-wa[at*3+k];
  const collisions=[],overlaps=[],together=[];
  let looks=0,pairs=0,complete=true;
  // Pairs whose swept boxes meet, found by sorting on x.
  const byX=list.map((_,i)=>i).sort((i,j)=>ways[i].min[0]-ways[j].min[0]);
  search:for(let n=0;n<byX.length;n++){
    const i=byX[n];
    for(let m=n+1;m<byX.length;m++){
      const j=byX[m];
      if(ways[j].min[0]>ways[i].max[0])break;
      if([1,2].some(k=>ways[j].min[k]>ways[i].max[k]||ways[i].min[k]>ways[j].max[k]))continue;
      const a=list[i],b=list[j],wa=ways[i].way,wb=ways[j].way;
      if(wanted&&!wanted.has([a.id,b.id].sort().join("\n")))continue;
      if(options.deadline&&Date.now()-started>options.deadline){complete=false;break search}
      pairs++;
      const step=options.step??Math.max(tolerance,Math.min(5*tolerance,a.thin/2,b.thin/2));
      let baseline=null;
      const assembled=()=>baseline??=boxesMeet(a,b,[0,0,0],0)?depthOf(a,b,[0,0,0],tolerance*.25):0;
      let worst=null,floor=0;
      const r=[0,0,0],previous=[0,0,0],to=[0,0,0];
      // How much farther the two may move in relation to each other before the next look.
      let allowed=step,travelled=0;
      const look=value=>{
        travelled=0;
        allowed=step;
        if(Math.hypot(...r)<tolerance*.5)return;
        if(!boxesMeet(a,b,r,0)){
          // Apart: nothing can happen before the boxes have closed the gap between them.
          let sum=0;
          for(let k=0;k<3;k++){const d=Math.max(a.min[k]-(b.max[k]+r[k]),0,b.min[k]+r[k]-a.max[k]);sum+=d*d}
          allowed=Math.max(step,Math.sqrt(sum));
          return;
        }
        if(!boxesMeet(a,b,r,tolerance))return;
        looks++;
        const gap=surfaceGap(a,b,r,longest*.25);
        floor=Math.max(assembled()+tolerance,worst?worst.depth+assembled():0);
        const depth=depthOf(a,b,r,floor);
        if(depth)worst={a:a.id,b:b.id,names:[a.name,b.name],value,depth:depth-assembled(),assembled:assembled()};
        // Surfaces that are apart stay apart until the parts have covered that gap, and while they are
        // and neither is inside the other, they cannot get into each other.
        else if(gap>step&&!nested(a,b,r))allowed=gap;
      };
      for(let at=1;at<values.length;at++){
        for(let k=0;k<3;k++){previous[k]=way(wa,wb,at-1,k);to[k]=way(wa,wb,at,k)}
        const moved=Math.hypot(to[0]-previous[0],to[1]-previous[1],to[2]-previous[2]);
        // More than one look's worth in one place of the grid: go through it in pieces.
        let done=0;
        while(moved>0&&travelled+moved*(1-done)>=allowed){
          done=Math.min(1,done+Math.max(0,allowed-travelled)/moved);
          for(let k=0;k<3;k++)r[k]=previous[k]+(to[k]-previous[k])*done;
          look(values[at-1]+(values[at]-values[at-1])*done);
          if(done>=1)break;
        }
        travelled+=moved*(1-done);
        // Values that were asked for, and the last one, are looked at whatever the steps say.
        if(asked.has(values[at])||at===values.length-1&&travelled>0){r[0]=to[0];r[1]=to[1];r[2]=to[2];look(values[at])}
      }
      if(worst)collisions.push(worst);
      if(options.end!==false){
        for(let k=0;k<3;k++)r[k]=wb[wb.length-3+k]-wa[wa.length-3+k];
        if(boxesMeet(a,b,r,tolerance)){
          const depth=depthOf(a,b,r,tolerance);
          if(depth)overlaps.push({a:a.id,b:b.id,names:[a.name,b.name],depth,assembled:assembled()});
        }
        // Still as they were put together: they cannot be told apart.
        if(Math.hypot(...r)<tolerance&&boxesMeet(a,b,[0,0,0],-tolerance))together.push({a:a.id,b:b.id,names:[a.name,b.name]});
      }
    }
  }
  collisions.sort((x,y)=>y.depth-x.depth);
  overlaps.sort((x,y)=>y.depth-x.depth);
  let farthest=0,total=0;
  for(const {way} of ways){
    const k=way.length-3,d=Math.hypot(way[k],way[k+1],way[k+2]);
    total+=d;farthest=Math.max(farthest,d);
  }
  const whole=(end)=>Math.hypot(...[0,1,2].map(k=>Math.max(...list.map((p,i)=>p.max[k]+(end?ways[i].way[ways[i].way.length-3+k]:0)))
    -Math.min(...list.map((p,i)=>p.min[k]+(end?ways[i].way[ways[i].way.length-3+k]:0)))));
  return {worst:collisions[0]?.depth||0,collisions,apartAtEnd:{overlaps,together},
    travel:{max:farthest,mean:list.length?total/list.length:0,growth:list.length?whole(true)/whole(false):1},
    tolerance,longest,parts:list.length,pairs,looks,complete};
}

/** How deep two parts are in each other with b moved by offset. For tests and for finding out about one pair. */
export function pairDepth(partA,partB,offset=[0,0,0],options={}){
  const longest=longestSide([partA,partB]);
  const make=part=>prepare(part,longest,{spacing:options.spacing,maxPoints:options.maxPoints??6000});
  return depthOf(make(partA),make(partB),offset,(options.floor??longest*1e-6));
}
