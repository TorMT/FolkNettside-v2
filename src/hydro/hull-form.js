// Form data of a closed hull at one even-keel draught, taken from the mesh itself (x forward, z up).
import {analyzeHydrostatics,trianglePlaneSegment} from "./hydrostatics.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {sectionalAreaAtStation} from "./sac-curve.js?v=71310071537ab16ed64798d79eac7598647afd19";

const triangles=({positions,indices})=>{
  const at=i=>[positions[3*i],positions[3*i+1],positions[3*i+2]],out=[];
  for(let t=0;t<indices.length;t+=3)out.push([at(indices[t]),at(indices[t+1]),at(indices[t+2])]);
  return out;
};
function clipBelow(polygon,z){
  const out=[];
  polygon.forEach((a,i)=>{
    const b=polygon[(i+1)%polygon.length];
    if(a[2]<=z)out.push(a);
    if((a[2]<=z)!==(b[2]<=z)){const t=(z-a[2])/(b[2]-a[2]);out.push(a.map((v,k)=>v+t*(b[k]-v)))}
  });
  return out;
}
function area(polygon){
  let x=0,y=0,z=0;
  for(let i=1;i+1<polygon.length;i++){
    const a=polygon[i].map((v,k)=>v-polygon[0][k]),b=polygon[i+1].map((v,k)=>v-polygon[0][k]);
    x+=a[1]*b[2]-a[2]*b[1];y+=a[2]*b[0]-a[0]*b[2];z+=a[0]*b[1]-a[1]*b[0];
  }
  return Math.hypot(x,y,z)/2;
}

/**
 * Wetted area excludes the deck and the flat transom (x = smallest x); the immersed transom is given apart.
 * fpX is where the bulb section is taken.
 */
export function hullForm(geometry,draft,{fpX,stations=80}={}){
  const all=triangles(geometry),xs=all.flatMap(t=>t.map(p=>p[0]));
  const aft=Math.min(...xs.filter(Number.isFinite));
  let wetted=0,transomArea=0,minX=Infinity,maxX=-Infinity,maxY=0,minZ=Infinity;
  for(const triangle of all){
    const clipped=clipBelow(triangle,draft);
    for(const p of triangle)minZ=Math.min(minZ,p[2]);
    const cut=trianglePlaneSegment(triangle,draft);
    for(const [x,y] of cut||[]){minX=Math.min(minX,x);maxX=Math.max(maxX,x);maxY=Math.max(maxY,Math.abs(y))}
    if(clipped.length<3)continue;
    const part=area(clipped);
    if(triangle.every(p=>Math.abs(p[0]-aft)<1e-3))transomArea+=part;else wetted+=part;
  }
  const hydro=analyzeHydrostatics(geometry,draft);
  const length=maxX-minX,breadth=2*maxY,volume=hydro.volume;
  const section=x=>sectionalAreaAtStation([geometry],x,draft).area;
  let midshipArea=0;
  for(let i=1;i<stations;i++)midshipArea=Math.max(midshipArea,section(minX+length*i/stations));
  let bulbArea=0,bulbHeight=0;
  if(fpX!==undefined){
    bulbArea=section(fpX);
    // Height of the centroid of the bulb section, from the areas at a series of waterlines.
    let moment=0,below=0;
    for(let i=1;i<=40;i++){
      const z=minZ+(draft-minZ)*i/40,a=sectionalAreaAtStation([geometry],fpX,z).area;
      moment+=(a-below)*(z-(draft-minZ)/80);below=a;
    }
    bulbHeight=below>0?moment/below:0;
  }
  return {
    draft,length,breadth,aft:minX,forward:maxX,volume,
    lcbPercent:(hydro.centerOfBuoyancy[0]-(minX+maxX)/2)/length*100,
    lcb:hydro.centerOfBuoyancy[0],
    wettedSurface:wetted,transomArea,midshipArea,bulbArea,bulbHeight,
    waterplaneArea:hydro.waterplane.area,
    blockCoefficient:volume/(length*breadth*draft),
    midshipCoefficient:midshipArea/(breadth*draft),
    prismaticCoefficient:volume/(midshipArea*length),
    waterplaneCoefficient:hydro.waterplane.area/(length*breadth)
  };
}
