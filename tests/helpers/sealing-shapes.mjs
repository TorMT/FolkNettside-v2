// Closed test shapes with known volume, and the ways real exports damage them.
export const soup=()=>({positions:[],indices:[]});
function add(mesh,a,b,c){
  const n=mesh.positions.length/3;mesh.positions.push(...a,...b,...c);mesh.indices.push(n,n+1,n+2);
}
const quad=(mesh,a,b,c,d)=>{add(mesh,a,b,c);add(mesh,a,c,d)};
/** Flat face divided in a grid; the corners run counter-clockwise seen from outside. */
function patch(mesh,a,b,c,d,nu,nv){
  const at=(u,v)=>[0,1,2].map(k=>(1-v)*((1-u)*a[k]+u*b[k])+v*((1-u)*d[k]+u*c[k]));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)
    quad(mesh,at(i/nu,j/nv),at((i+1)/nu,j/nv),at((i+1)/nu,(j+1)/nv),at(i/nu,(j+1)/nv));
}
/** Box barge. `faces` picks sides: z0 z1 x0 x1 y0 y1. */
export function box({L=10,B=4,D=2,x=0,y=-2,z=0,n=4,skip=[]}={}){
  const mesh=soup(),X=[x,x+L],Y=[y,y+B],Z=[z,z+D];
  const v=(i,j,k)=>[X[i],Y[j],Z[k]];
  const sides={z0:[v(0,0,0),v(0,1,0),v(1,1,0),v(1,0,0)],z1:[v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)],
    x0:[v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],x1:[v(1,0,0),v(1,1,0),v(1,1,1),v(1,0,1)],
    y0:[v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1)],y1:[v(0,1,0),v(0,1,1),v(1,1,1),v(1,1,0)]};
  for(const [name,[a,b,c,d]] of Object.entries(sides))if(!skip.includes(name))patch(mesh,a,b,c,d,n,n);
  return mesh;
}
export const boxVolume=({L=10,B=4,D=2}={})=>L*B*D;
/** Triangular prism: a wedge with a flat deck, keel along x. */
export function wedge({L=8,B=4,T=2,n=8}={}){
  const mesh=soup(),h=B/2;
  for(let i=0;i<n;i++){
    const a=L*i/n,b=L*(i+1)/n;
    quad(mesh,[a,0,0],[a,h,T],[b,h,T],[b,0,0]);
    quad(mesh,[a,0,0],[b,0,0],[b,-h,T],[a,-h,T]);
    quad(mesh,[a,-h,T],[b,-h,T],[b,h,T],[a,h,T]);
  }
  add(mesh,[0,0,0],[0,-h,T],[0,h,T]);add(mesh,[L,0,0],[L,h,T],[L,-h,T]);
  return mesh;
}
export const wedgeVolume=({L=8,B=4,T=2}={})=>L*B*T/2;
/** Wigley hull, keel at z = 0 and deck at z = T. `deck:false` leaves it open. */
export function wigley({L=10,B=1,T=.625,nx=80,nz=40,deck=true,sides=[1,-1]}={}){
  const mesh=soup();
  const y=(i,k)=>{const x=2*i/nx-1,s=1-k/nz;return B/2*(1-x*x)*(1-s*s)};
  const p=(i,k,side)=>[L*i/nx-L/2,side*y(i,k),T*k/nz];
  const tri=(a,b,c)=>{
    const u=b.map((v,d)=>v-a[d]),w=c.map((v,d)=>v-a[d]);
    if(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>1e-12)add(mesh,a,b,c);
  };
  for(const side of sides)for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
    const a=p(i,k,side),b=p(i+1,k,side),c=p(i+1,k+1,side),d=p(i,k+1,side);
    if(side>0){tri(a,c,b);tri(a,d,c)}else{tri(a,b,c);tri(a,c,d)}
  }
  if(deck)for(let i=0;i<nx;i++){
    const a=p(i,nz,-1),b=p(i+1,nz,-1),c=p(i+1,nz,1),d=p(i,nz,1);
    if(sides.length===2){tri(a,b,c);tri(a,c,d)}
    else{const s=sides[0];const o=[a[0],0,T],q=[b[0],0,T];
      if(s>0){tri(o,q,c);tri(o,c,d)}else{tri(a,b,q);tri(a,q,o)}}
  }
  return mesh;
}
export const wigleyVolume=({L=10,B=1,T=.625}={})=>4*L*B*T/9;
export function sphere({r=1,n=48,m=24,x=0,y=0,z=0}={}){
  const mesh=soup();
  const p=(i,j)=>{
    const th=Math.PI*j/m,ph=2*Math.PI*(i%n)/n;
    return j===0?[x,y,z+r]:j===m?[x,y,z-r]:[x+r*Math.sin(th)*Math.cos(ph),y+r*Math.sin(th)*Math.sin(ph),z+r*Math.cos(th)];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    if(j<m-1)add(mesh,p(i,j),p(i,j+1),p(i+1,j+1));
    if(j>0)add(mesh,p(i,j),p(i+1,j+1),p(i+1,j));
  }
  return mesh;
}
/** Volume of the triangulated sphere is a little under 4πr³/3; with n=96, m=48 by 0.2 %. */
export const sphereVolume=({r=1}={})=>4*Math.PI*r**3/3;

export function merge(...meshes){
  const out=soup();
  for(const mesh of meshes){
    const offset=out.positions.length/3;
    for(const v of mesh.positions)out.positions.push(v);
    for(const i of mesh.indices)out.indices.push(offset+i);
  }
  return out;
}
export const flipped=(mesh,every=1)=>({positions:mesh.positions.slice(),indices:mesh.indices.map((v,i)=>{
  const t=Math.floor(i/3);if(t%every)return v;
  return mesh.indices[3*t+[0,2,1][i%3]];
})});
/** Every triangle gets its own corners moved by a deterministic small offset. */
export function cracked(mesh,amount){
  return {indices:mesh.indices.slice(),positions:mesh.positions.map((v,i)=>v+amount*Math.sin(i*12.9898)*.5)};
}
/** Drops the triangles whose corners all satisfy `test`. */
export function without(mesh,test){
  const indices=[];
  for(let t=0;t<mesh.indices.length;t+=3){
    const corners=[0,1,2].map(k=>{const i=mesh.indices[t+k];return mesh.positions.slice(3*i,3*i+3)});
    if(!corners.every(test))indices.push(...mesh.indices.slice(t,t+3));
  }
  return {positions:mesh.positions,indices};
}
