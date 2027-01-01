// Pure rules behind the drawings on the equipment page.
import {pressureAt,minutesFor} from "./dive-physics.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

/** Body angle in degrees: 90 is upright, 0 is flat, negative is head down.
 *  Gas in the vest gathers at the shoulders, along the back, or at the lower end. */
export const FLAT=15;
export const airPlace=angle=>angle>FLAT?"top":angle< -FLAT?"bottom":"back";

export const VALVES=["inflator","shoulder","bottom"];
/** The bottom valve sits low on the back side of the vest, so it also reaches the gas when the diver is flat. */
export const valveWorks=(valve,angle)=>valve==="bottom"?airPlace(angle)!=="top":airPlace(angle)==="top";

export const LEAKS=["none","post-left","post-right","neck-left"];
/** Twin set with a manifold. `left`, `iso` and `right` are true when the valve is open.
 *  A post valve only shuts off its regulator; the isolator only separates the two cylinders.
 *  Returns which cylinders are losing gas and which regulators still have gas once the leak has run its course. */
export function twinset({left,iso,right},leak="none"){
  const from={left:false,right:false};
  if(leak==="post-left"&&left)from.left=true;
  if(leak==="post-right"&&right)from.right=true;
  if(leak==="neck-left")from.left=true;
  const draining={left:from.left||(iso&&from.right),right:from.right||(iso&&from.left)};
  return {draining,gas:{left:left&&!draining.left,right:right&&!draining.right}};
}

/** How far off a set course the diver is swimming, -180 to 180 degrees. Positive means too far to the right. */
export const courseError=(heading,course)=>((heading-course)%360+540)%360-180;
/** The pressure gauge after some minutes at a depth. */
export const gaugeAfter=({start,cylinder,rate,depth,minutes})=>Math.max(0,start*(1-minutes/minutesFor({bar:start,cylinder,rate,depth})));
