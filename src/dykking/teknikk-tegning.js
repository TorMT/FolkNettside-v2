// The flat drawings of the technique page, shown when the browser cannot draw 3D.
import {num} from "./dive-part.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {volumeAt} from "./dive-physics.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {anchors,diverSVG,pose,project,toWorld} from "./teknikk-dykker.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {KICKS,phaseAt,anglesAt,loop} from "./teknikk-spark.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {balance,driftState,netLift,trimAngles} from "./teknikk-fysikk.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const n=v=>Math.round(v*10)/10;
// ---- Drawings ----
// Streaks in the water; where they are tells which way the diver is going.
const water=(offset,dir="x")=>`<path class="dy-teknikk-water" d="${Array.from({length:14},(_,i)=>{
  if(dir==="x")return `M${n(((i*97+offset)%620+620)%620-320)} ${(i*67%320)-160}h26`;
  return `M${(i*131%500)-270} ${n(((i*53+offset)%360+360)%360-180)}v18`;
}).join("")}"/>`;

export function buoySVG(state,clock,calm){
  const net=netLift(state),move=driftState(net),lift=Math.max(-3,Math.min(3,net));
  const bob=-lift*14+(calm?0:Math.sin(clock*1.3)*2),x=250,here=n(state.depth*10-150);
  const arrow=move==="still"?"":`<path class="dy-teknikk-arrow" d="${move==="up"?"M-215 30V-40M-233 -20L-215 -42L-197 -20":"M-215 -30V40M-233 20L-215 42L-197 20"}"/>`;
  const depths=[0,10,20,30];
  return water(move==="still"?0:clock*lift*40,"y")+`<path class="dy-teknikk-scale" d="M${x} -150V150${depths.map(d=>`M${x-7} ${d*10-150}h14`).join("")}"/>
    ${depths.map(d=>`<text class="dy-teknikk-num" x="${x-16}" y="${d*10-142}">${num(d)} m</text>`).join("")}<circle class="dy-teknikk-here" cx="${x}" cy="${here}" r="9"/>${arrow}
    <g transform="translate(-34 ${n(bob)}) scale(.78)">${diverSVG(trimAngles({arms:5,knees:80,head:40}),{air:volumeAt(state.air,state.depth)})}</g>`;
}
export function trimSVG(state,angle){
  const {g,b}=balance(state),turn=angle*Math.PI/180,c=Math.cos(turn),s=Math.sin(turn);
  const bx=n((b[0]-g[0])*c-(b[1]-g[1])*s),by=n((b[0]-g[0])*s+(b[1]-g[1])*c);
  return `<path class="dy-teknikk-level" d="M-290 0H290"/><g transform="rotate(${n(angle)}) translate(${n(-g[0])} ${n(-g[1])})">${diverSVG(trimAngles(state),{air:4})}</g>
    <path class="dy-teknikk-plumb" d="M0 0L${bx} ${by}"/><g class="dy-teknikk-g"><circle r="11"/><path d="M-11 0H11M0 -11V11"/></g>
    <g class="dy-teknikk-b" transform="translate(${bx} ${by})"><circle r="11"/><path d="M0 6V-6M-5 -1L0 -6L5 -1"/></g>`;
}
function pushMarks(kick,u,view){
  const power=loop(kick.thrust,u);
  if(power<.06)return "";
  const legs=pose(anglesAt(kick,u)).legs,flow=(u*kick.seconds*1.6)%1;
  // In the flutter kick only the leg on its way down is pushing.
  const working=kick.id==="flutter"?[legs[phaseAt(kick,u)]]:legs;
  return working.map((leg,i)=>{
    const tip=project(view,[0,1,2].map(j=>leg.ankle[j]+leg.foot[j]*70));
    const dx=kick.push[0],dy=view==="side"?kick.push[1]:kick.id==="flutter"?0:i?-.3:.3;
    const turn=n(Math.atan2(dy,dx)*180/Math.PI);
    return [0,1,2].map(step=>{
      const far=26+(step+flow)*24;
      return `<path class="dy-teknikk-push" opacity="${n(Math.max(0,Math.min(1,power)*(1-(step+flow)/3.4)))}" transform="translate(${n(tip[0]+dx*far)} ${n(tip[1]+dy*far)}) rotate(${turn}) scale(${n(.8+step*.25)})" d="M-5 -15Q10 0 -5 15"/>`;
    }).join("");
  }).join("");
}
function bottomSVG(kick,u){
  const floor=`<path class="dy-teknikk-floor" d="M-290 148C-220 140 -160 154 -90 147S60 142 130 150S220 143 270 148V170H-290Z"/>`;
  if(kick.id!=="flutter")return floor;
  return floor+[0,.5].map(shift=>{
    const age=((u+shift-.1)%1+1)%1,size=10+age*34;
    return `<g class="dy-teknikk-silt" opacity="${n(Math.max(0,.75-age))}"><circle cx="${n(-200-age*55)}" cy="${n(146-age*16)}" r="${n(size*.7)}"/><circle cx="${n(-170-age*50)}" cy="${n(148-age*8)}" r="${n(size*.5)}"/><circle cx="${n(-230-age*50)}" cy="${n(150-age*6)}" r="${n(size*.55)}"/></g>`;
  }).join("");
}
export const kickSVG=(kick,u,view,travel)=>water(-travel)+(view==="side"?bottomSVG(kick,u):"")+
  `<g transform="translate(14 0) scale(.93)">${pushMarks(kick,u,view)}${diverSVG(anglesAt(kick,u),{view,air:3})}</g>`;

export function conditionSVG(id,time){
  const sway=Math.sin(time*.9),relaxed=trimAngles({arms:5,knees:85,head:40});
  // The diver, and where the near hand ends up in the drawing.
  const diver=(angles,place)=>({svg:diverSVG(angles,{air:3,...place}),hand:toWorld(anchors(angles).hands[0],place).map(n)});
  if(id==="deep"){
    const d=diver(relaxed,{x:-20,y:n(18+sway*6),scale:.82});
    return `<path class="dy-teknikk-rope" d="M${d.hand[0]} -170V170"/><path class="dy-teknikk-scale" d="${[-100,0,100].map(y=>`M${n(d.hand[0]-14)} ${y}h28`).join("")}"/>${d.svg}`+
      [0,1,2].map(i=>{const age=(time*.25+i/3)%1;return `<circle class="dy-teknikk-bubble" cx="${n(96+Math.sin(age*9+i)*7)}" cy="${n(10-age*170)}" r="${n(4+age*6)}"/>`}).join("");
  }
  if(id==="current"){
    const d=diver(anglesAt(KICKS[2],time/1.8),{y:n(34+sway*4),scale:.82}),[x,y]=d.hand;
    return water(-time*110)+`<path class="dy-teknikk-rope" d="M${x} ${y}C${n(x-10)} ${n(y-50)} 100 -60 108 -106"/><path class="dy-teknikk-buoy" d="M90 -106C84 -132 92 -160 108 -160S130 -132 124 -106Q108 -98 90 -106Z"/>${d.svg}`;
  }
  if(id==="night"){
    const d=diver(relaxed,{x:-40,y:n(sway*4),scale:.82}),[x,y]=d.hand;
    return `<rect class="dy-teknikk-dark" x="-290" y="-170" width="580" height="340"/><g transform="translate(${x} ${y}) rotate(${n(sway*6)})"><path class="dy-teknikk-beam" d="M26 -7L170 -80Q196 0 170 84L26 7Z"/></g>${d.svg}
      <g transform="translate(${x} ${y}) rotate(${n(sway*6)})"><path class="dy-teknikk-lamp" d="M-8 -5H12L24 -10Q29 0 24 10L12 5H-8Q-11 0 -8 -5Z"/></g>`;
  }
  const d=diver(relaxed,{y:n(-44+sway*5),scale:.7});
  return `<path class="dy-teknikk-wreck" d="M-236 160C-226 128 -214 104 -196 84C-150 96 -100 88 -62 94L-48 112L-30 98L-14 118L8 104C50 112 110 98 186 62C182 104 166 140 140 168Z"/>
    <path class="dy-teknikk-rail" d="M-140 90L-156 36M-153 46L-118 60M42 104L66 38M64 46L30 54"/>
    <path class="dy-teknikk-hole" d="M-150 118a11 11 0 1 0 .1 0M-100 122a11 11 0 1 0 .1 0M60 128a11 11 0 1 0 .1 0M110 116a11 11 0 1 0 .1 0"/>
    <path class="dy-teknikk-net" d="M42 100C90 118 120 130 130 160M64 52C90 90 130 100 176 74M70 110L96 80M96 130L126 90M118 150L156 82"/>
    <path class="dy-teknikk-floor" d="M-290 152C-180 142 -60 164 60 150S220 144 280 152V170H-290Z"/>${d.svg}`;
}
