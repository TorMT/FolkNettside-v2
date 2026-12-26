// The sums behind the diving pages. Sea water, metric units, 1 bar per 10 m, ideal gas.
const AIR_O2=.21;
const clean=value=>Math.round(value*1e9)/1e9;

/** Pressure in bar at a depth in metres. */
export const pressureAt=depth=>clean(1+Math.max(0,depth)/10);
/** What a volume of gas from the surface shrinks to at a depth. */
export const volumeAt=(litres,depth)=>clean(litres/pressureAt(depth));
/** Litres of surface gas in a cylinder. */
export const gasIn=(bar,cylinder)=>clean(bar*cylinder);
/** Use per minute at the surface, from what the gauge showed. */
export const surfaceRate=({start,end,cylinder,minutes,depth})=>clean((start-end)*cylinder/minutes/pressureAt(depth));
/** Minutes a pressure lasts at a depth, for a use per minute at the surface. */
export const minutesFor=({bar,cylinder,rate,depth})=>clean(bar*cylinder/(rate*pressureAt(depth)));
/** Pressure two divers need to get up from the bottom, never under 50 bar, rounded up to 5. */
export function minimumPressure({rate,divers=2,averageDepth,minutes,cylinder}){
  const litres=clean(rate*divers*pressureAt(averageDepth)*minutes),bar=clean(litres/cylinder);
  return {litres,bar,use:Math.max(50,Math.ceil(bar/5)*5)};
}
/** When to turn: share 2 for half of the usable gas, 3 for a third. Rounded up to 5 (the safe way). */
export function turnPressure({start,minimum,share}){
  const usable=Math.max(0,start-minimum),part=clean(usable/share);
  return {usable,part,turn:Math.min(start,Math.ceil((start-part)/5)*5)};
}
/** Oxygen pressure and the greatest depth for a mix. Depth is rounded down to a whole metre. */
export const oxygenPressure=(o2,depth)=>clean(o2*pressureAt(depth));
export const maxDepth=(o2,limit=1.4)=>Math.max(0,Math.floor(clean((limit/o2-1)*10)));
/** The air depth with the same nitrogen pressure as a mix. */
export const equivalentAirDepth=(o2,depth)=>Math.max(0,clean((1-o2)/(1-AIR_O2)*(depth+10)-10));
/** Partial pressure blending on paper: oxygen to add before topping with air. Negative means the mix cannot be made by adding. */
export function blend({target,end,start=0,startO2=AIR_O2}){
  const oxygen=clean(((target-AIR_O2)*end-(startO2-AIR_O2)*start)/(1-AIR_O2)),air=clean(end-start-oxygen);
  return {oxygen,air,possible:oxygen>=0&&air>=0};
}
/** The mix after topping a cylinder with air. */
export const topWithAir=({start,o2,end})=>clean((start*o2+(end-start)*AIR_O2)/end);
