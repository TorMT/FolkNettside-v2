// Small made-up assemblies with closed triangle meshes, for the tests of the planner.
/** An axis-aligned box from corner a to corner b. */
export function box(id,a,b,more={}){
  const p=[];
  for(let i=0;i<8;i++)p.push(i&1?b[0]:a[0],i&2?b[1]:a[1],i&4?b[2]:a[2]);
  const index=[0,2,1,1,2,3, 4,5,6,5,7,6, 0,1,4,1,5,4, 2,6,3,3,6,7, 0,4,2,2,4,6, 1,3,5,3,7,5];
  return {id,name:id,positions:new Float32Array(p),index:new Uint32Array(index),...more};
}
/** Several boxes as one part. */
export const boxes=(id,list,more={})=>list.map(([a,b])=>box(id,a,b,more));
/** A closed tube (r0>0) or cylinder (r0=0) along axis from z0 to z1. gap: leaves so many radians out, for a clip. */
export function tube(id,r0,r1,z0,z1,{axis=2,centre=[0,0,0],n=32,gap=0,gapAt=0,...more}={}){
  const p=[],index=[];
  const put=(r,angle,z)=>{
    const v=[0,0,0];
    v[axis]=z;v[(axis+1)%3]=r*Math.cos(angle);v[(axis+2)%3]=r*Math.sin(angle);
    p.push(v[0]+centre[0],v[1]+centre[1],v[2]+centre[2]);
    return p.length/3-1;
  };
  const span=2*Math.PI-gap,start=gapAt+gap/2,rings=[];
  for(let i=0;i<=n;i++){
    if(i===n&&!gap){rings.push(rings[0]);continue}
    const a=start+span*i/n;
    rings.push([put(r1,a,z0),put(r1,a,z1),put(r0,a,z1),put(r0,a,z0)]);
  }
  const quad=(a,b,c,d)=>index.push(a,b,c,a,c,d);
  for(let i=0;i<n;i++){
    const A=rings[i],B=rings[i+1];
    for(let k=0;k<4;k++)quad(A[k],B[k],B[(k+1)%4],A[(k+1)%4]);
  }
  if(gap){quad(...rings[0]);const e=rings[n];quad(e[3],e[2],e[1],e[0])}
  return {id,name:id,positions:new Float32Array(p),index:new Uint32Array(index),...more};
}
