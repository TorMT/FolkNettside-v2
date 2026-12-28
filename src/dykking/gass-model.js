// The sums of the gas page, all from dive-physics.
import {blend,topWithAir,oxygenPressure,maxDepth,equivalentAirDepth} from "./dive-physics.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

export const depthSums=({o2,limit,depth})=>({max:maxDepth(o2/100,limit),oxygen:oxygenPressure(o2/100,depth),air:equivalentAirDepth(o2/100,depth)});
// Rules of thumb for an empty cylinder, or a rest of the same mix: per cent of the pressure added.
export const RULES={32:14,50:37};

/** A fill on paper. Per cent in, bar out. `kind` says why it cannot be done. */
export function fill({target,end,rest,restO2}){
  if(rest>=end)return {kind:"full"};
  const mix={target:target/100,end,start:rest,startO2:restO2/100},{oxygen,air,possible}=blend(mix);
  if(!possible){
    // The highest rest of this mix that still works, so the reader sees how far off it is.
    let most=rest-1;
    while(most>=0&&!blend({...mix,start:most}).possible)most--;
    return {kind:oxygen<0?"rich":"lean",oxygen,air,most:most<0?null:most};
  }
  const mid=rest+oxygen,result=mid?topWithAir({start:mid,o2:(rest*restO2/100+oxygen)/mid,end}):topWithAir({start:0,o2:0,end});
  const percent=RULES[target],fits=percent&&(rest===0||restO2===target);
  return {kind:"ok",oxygen,air,result:result*100,rule:fits?{percent,of:end-rest,bar:percent*(end-rest)/100}:null};
}
