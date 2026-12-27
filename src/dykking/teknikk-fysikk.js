// Buoyancy and balance on the technique page. A simple model: one litre of displaced water lifts one kilo.
import {pressureAt,volumeAt} from "./dive-physics.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {pose} from "./teknikk-dykker.js?v=ec32913da418ec9165942448f548648e677b90a4";

export const NEED_LEAD=7,VEST_MAX=15;
const round=v=>Math.round(v*1e6)/1e6;
/** Net lift in kilos. air is what is in the vest, in litres at the surface; breath is litres from a normal breath. */
export const netLift=({lead,need=NEED_LEAD,air,depth,breath=0})=>round(volumeAt(air,depth)+breath-(lead-need));
/** Vest air (surface litres) that makes the diver hang still with a normal breath. Never below zero. */
export const airToHover=({lead,need=NEED_LEAD,depth})=>round(Math.max(0,lead-need)*pressureAt(depth));
/** Adds or lets out litres counted at the depth you are at. The vest holds VEST_MAX litres; more goes out of the relief valve. */
export const fill=(air,litres,depth)=>round(Math.min(VEST_MAX*pressureAt(depth),Math.max(0,air+litres*pressureAt(depth))));
/** How much the vest air grows when a neutral diver goes `up` metres shallower. */
export function swing({lead,need=NEED_LEAD,depth,up=3}){
  const air=airToHover({lead,need,depth}),here=volumeAt(air,depth),above=volumeAt(air,Math.max(0,depth-up));
  return {here:round(here),above:round(above),change:round(above-here)};
}
export const driftState=net=>Math.abs(net)<.25?"still":net>0?"up":"down";
/** One step of free movement. Returns the new depth, and the air after the relief valve. */
export function drift({lead,need,air,depth,breath},seconds){
  const net=netLift({lead,need,air,depth,breath});
  if(driftState(net)==="still")return {depth,air};
  const next=Math.min(30,Math.max(0,depth-Math.max(-.6,Math.min(.6,net*.2))*seconds*2));
  return {depth:next,air:Math.min(air,VEST_MAX*pressureAt(next))};
}

export const POSES={standing:{arms:100,knees:0,head:0},level:{arms:0,knees:90,head:40}};
/** Arms 0 is stretched forward and 100 is along the sides. Knees and head are in degrees. */
export function trimAngles({arms,knees,head}){
  const a=arms/100,leg={f:0,a:6,k:knees,r:0,p:68,o:0};
  return {head,arm:30+142*a,elbow:32-26*a,legs:[leg,leg]};
}
// Kilos of each piece, to find where the weight sits.
function weightCentre(angles){
  const p=pose(angles),mid=(a,b)=>(a[0]+b[0])/2;
  let mass=0,moment=0;
  const put=(kg,x)=>{mass+=kg;moment+=kg*x};
  put(34,56);put(6,p.head[0]);put(13,70);put(6,20);
  for(const leg of p.legs){put(8,mid(leg.hip,leg.knee));put(4,mid(leg.knee,leg.ankle));put(2,leg.ankle[0]+leg.foot[0]*40)}
  for(const arm of p.arms){put(2.2,mid(arm.shoulder,arm.elbow));put(1.8,mid(arm.elbow,arm.hand))}
  return moment/mass;
}
const LEVEL_X=weightCentre(trimAngles(POSES.level)),APART=22;
/** Centre of weight g and of lift b in the diver's own frame, and the angle where b is straight over g.
 *  Negative angle is head up. The distance is drawn larger than it is, so it can be seen. */
export function balance(state){
  const g=[62+(weightCentre(trimAngles(state))-LEVEL_X)*3,8];
  let angle=0,b;
  // The air in the vest runs to the highest end, which moves the point of lift again.
  for(let i=0;i<30;i++){
    b=[62-13*Math.sin(angle),g[1]-APART];
    angle+=(Math.atan2(g[0]-b[0],APART)-angle)*.5;
  }
  return {g,b,angle:angle*180/Math.PI};
}

export const TASK={depth:8,slack:.5,seconds:10};
/** The task "lie still at 8 m": how long it has been held after `seconds` more. It starts again if the diver leaves. */
export const holdTask=(held,{depth,net},seconds)=>Math.abs(depth-TASK.depth)<=TASK.slack&&driftState(net)==="still"?Math.min(TASK.seconds,held+seconds):0;
