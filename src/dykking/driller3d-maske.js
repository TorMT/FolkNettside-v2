// Clearing a half full mask in 3D. The water is a body of its own inside the mask with a level surface.
// The texts come from driller-maske.js.
import {diver,hand,look,cam,SUITS} from "./driller3d-felles.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

export const maske3d={
  id:"maske",crew:[SUITS[0]],
  base:{...diver("a",{yaw:0,pitch:30}),cam:cam("face",-28,12,.62),slice:0,ok:0,vent:0,water:0,purge:0,blow:0},
  // The left hand holds the mask, and the camera stands to the right, so the arm never comes in front.
  steps:[
    {see:["mask"],keys:[{water:.55}],move:2.2},
    {see:["mask"],keys:[{aL:hand("maskTop"),cam:cam("face",-36,15,.75)}],move:1.6},
    {see:["mask"],keys:[{aLook:look("up"),cam:cam("face",-30,34,.66)}],move:1.8},
    {see:["mask"],keys:[{blow:1,cam:cam("face",-20,30,.5)},{water:.22},{water:0}],move:1.7,hold:2},
    {see:["mask"],keys:[{blow:0,aLook:look("ahead"),cam:cam("face",-28,12,.66)},{aL:hand("rest"),cam:cam("face",-34,10,1.5)}],move:1.3},
  ],
  hud:s=>s.water>.01?`Vann i masken: ${s.blow>.5?"på vei ut":s.water>.4?"halvfull":"renner inn"}`:"Masken er tom",
};

// ---- The water inside the mask ----
// Outline of the space behind the glass, as [across, up] in metres in the head's rest frame.
const OUTLINE=[[-.061,.093],[-.053,.114],[-.02,.118],[.02,.118],[.053,.114],[.061,.093],[.052,.07],[.024,.065],[0,.078],[-.024,.065],[-.052,.07]];
const BACK=.822,FRONT=.858;
/** Faces of the water space as lists of points in the head's rest frame. Split in two halves at the nose, so each part is convex. */
export function maskSpace(){
  const top=[0,.118];
  const halves=[[OUTLINE[0],OUTLINE[1],OUTLINE[2],top,OUTLINE[8],OUTLINE[9],OUTLINE[10]],[top,...OUTLINE.slice(3,9)]];
  return halves.map(ring=>{
    const near=ring.map(([x,y])=>[x,y,BACK]),far=ring.map(([x,y])=>[x,y,FRONT]);
    return [near,far,...ring.map((_,i)=>{const j=(i+1)%ring.length;return [near[i],near[j],far[j],far[i]]})];
  });
}
/** The part of each face below y = level, and the surface polygons that close them. Points are [x,y,z]. */
export function waterUnder(parts,level){
  const faces=[],tops=[];
  for(const part of parts){
    const cut=[];
    for(const face of part){
      const out=[];
      face.forEach((a,i)=>{
        const b=face[(i+1)%face.length];
        if(a[1]<=level)out.push(a);
        if((a[1]<=level)!==(b[1]<=level)){
          const t=(level-a[1])/(b[1]-a[1]),p=[a[0]+(b[0]-a[0])*t,level,a[2]+(b[2]-a[2])*t];
          out.push(p);cut.push(p);
        }
      });
      if(out.length>2)faces.push(out);
    }
    if(cut.length>2){
      const cx=cut.reduce((s,p)=>s+p[0],0)/cut.length,cz=cut.reduce((s,p)=>s+p[2],0)/cut.length;
      tops.push(cut.sort((a,b)=>Math.atan2(a[2]-cz,a[0]-cx)-Math.atan2(b[2]-cz,b[0]-cx)));
    }
  }
  return {faces,tops};
}
