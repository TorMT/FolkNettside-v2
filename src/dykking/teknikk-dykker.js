// The diver used by every animated drawing in the diving pages. No imports and no CSS: all paint is in the markup.
//
// Body frame (also the local drawing coordinates, seen from the side): x toward the head, y down, z toward the
// diver's right. The diver lies flat facing +x, hips at (0,0), about 260 units back to the fin tips and 180 forward.
// viewBox "-290 -170 560 340" fits one level diver with the legs in any position.
//
//   pose(angles)                  angles in degrees -> joint positions in 3D (pure)
//   diverSVG(angles, options)     the drawing as SVG markup
//   drawDiver(g, angles, options) the same, drawn into an existing SVG <g>
//   reachTo(x, y, side)           {arm, elbow} that puts that hand at a local point (side 0 right/near, 1 left/far)
//   anchors(angles)               local side-view points: mouth, mask, valve, hands, elbows, wrists
//   toWorld / toLocal(point, o)   between local points and the drawing around a placed, turned or mirrored diver
//   regulatorSVG([x,y]), hoseSVG(from, to, colour), maskSVG([x,y], tilt)   loose parts, e.g. a spare regulator
//
// angles: {head, arm, elbow, legs:[right,left], arms:[right,left]}. head is degrees lifted. arm is 0 straight
//   ahead, 90 down, 180 along the side; elbow is how much it bends. arms overrides arm/elbow per side with
//   {arm,elbow}. legs: see REST_LEG.
// options: {view:"side"|"top", air (litres in the wing), suit (wetsuit colour), far (colour of the far limbs),
//   x, y, scale, rotate, mirror, regulator, hose, mask}. regulator: true in the mouth, false none, or [x,y] local
//   point where it is held (the hose follows). mask: true on the face, false none, or [x,y] to hold it there.
//   The loose parts are marked data-part="regulator", "hose" and "mask"; hands data-part="hand" / "hand-far".
const rad=deg=>deg*Math.PI/180;
const add=(...v)=>v.reduce((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]);
const mul=(v,s)=>[v[0]*s,v[1]*s,v[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>mul(v,1/(Math.hypot(...v)||1));

export const LENGTH={torso:112,thigh:84,shank:80,foot:92,upper:62,fore:54};
/** Leg angles in degrees: f hip bent (knee down), a knees apart, k knee bent, r heels swung outward,
 *  p toes pointed (90 along the shin), o feet turned out. */
export const REST_LEG={f:0,a:3,k:12,r:0,p:72,o:0};
export const BASE={head:38,arm:48,elbow:46,legs:[REST_LEG,REST_LEG]};

function legPoints({f,a,k,r,p,o},side){
  const hip=[0,2,side*13];
  const t=unit([-Math.cos(rad(f))*Math.cos(rad(a)),Math.sin(rad(f))*Math.cos(rad(a)),side*Math.sin(rad(a))]);
  const knee=add(hip,mul(t,LENGTH.thigh));
  // Which way the knee folds: straight up from a flat diver, swung outward by r.
  const up=unit(add([0,-1,0],mul(t,t[1])));
  let out=add([0,0,side],mul(t,-t[2]*side));out=unit(add(out,mul(up,-dot(out,up))));
  const fold=add(mul(up,Math.cos(rad(r))),mul(out,Math.sin(rad(r))));
  const shin=unit(add(mul(t,Math.cos(rad(k))),mul(fold,Math.sin(rad(k)))));
  const ankle=add(knee,mul(shin,LENGTH.shank));
  const front=unit(add(mul(t,Math.sin(rad(k))),mul(fold,-Math.cos(rad(k)))));
  let lateral=unit(cross(shin,front));if(dot(lateral,out)<0)lateral=mul(lateral,-1);
  const flat=add(mul(front,Math.cos(rad(p))),mul(shin,Math.sin(rad(p))));
  const foot=unit(add(mul(flat,Math.cos(rad(o))),mul(lateral,Math.sin(rad(o)))));
  const wide=unit(add(mul(lateral,Math.cos(rad(o))),mul(flat,-Math.sin(rad(o)))));
  return {hip,knee,ankle,foot,wide,thick:unit(cross(foot,wide)),toe:add(ankle,mul(foot,LENGTH.foot))};
}
function armPoints(arm,elbow,side){
  const shoulder=[LENGTH.torso-8,0,side*25];
  const at=add(shoulder,mul(unit([Math.cos(rad(arm)),Math.sin(rad(arm)),side*.12]),LENGTH.upper));
  const wrist=add(at,mul(unit([Math.cos(rad(arm-elbow)),Math.sin(rad(arm-elbow)),-side*.22]),LENGTH.fore));
  return {shoulder,elbow:at,wrist,hand:add(wrist,mul(unit(add(wrist,mul(at,-1))),11))};
}
/** Joint positions from angles. legs are [right, left]; side 1 is the diver's right. */
export function pose(angles=BASE){
  const a={...BASE,...angles},neck=[LENGTH.torso+4,-5,0];
  return {neck,head:add(neck,[Math.cos(rad(a.head*.45))*24,-Math.sin(rad(a.head*.45))*24,0]),headTilt:a.head,
    legs:a.legs.map((leg,i)=>legPoints(leg,i?-1:1)),arms:[1,-1].map((side,i)=>{const own=a.arms?.[i]||a;return armPoints(own.arm,own.elbow,side)})};
}

// ---- Drawing ----
const n=v=>Math.round(v*10)/10;
export const project=(view,p)=>view==="top"?[p[0],p[2]]:[p[0],p[1]+p[2]*.2];
/** A rounded, tapered piece between two points. All pieces wind the same way, so they merge when filled. */
export function capsule([x1,y1],[x2,y2],r1,r2){
  const d=Math.hypot(x2-x1,y2-y1);
  if(d<=Math.abs(r1-r2)+.5){
    const [x,y,r]=r1>r2?[x1,y1,r1]:[x2,y2,r2];
    return `M${n(x+r)} ${n(y)}A${r} ${r} 0 1 0 ${n(x-r)} ${n(y)}A${r} ${r} 0 1 0 ${n(x+r)} ${n(y)}Z`;
  }
  const t=Math.atan2(y2-y1,x2-x1),b=Math.acos((r1-r2)/d);
  const at=(x,y,r,a)=>`${n(x+r*Math.cos(a))} ${n(y+r*Math.sin(a))}`;
  return `M${at(x1,y1,r1,t+b)}L${at(x2,y2,r2,t+b)}A${r2} ${r2} 0 ${2*b>Math.PI?1:0} 0 ${at(x2,y2,r2,t-b)}L${at(x1,y1,r1,t-b)}A${r1} ${r1} 0 ${2*b<Math.PI?1:0} 0 ${at(x1,y1,r1,t+b)}Z`;
}
function hull(points){
  const list=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=src=>{const out=[];for(const p of src){while(out.length>1&&turn(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p)}out.pop();return out};
  return half(list).concat(half([...list].reverse()));
}
const LINE="#e8f4fa",FAR_LINE="#86adc0";
const FILL={fin:"#2b7896",finfar:"#195267",tank:"#8fb0c0",vest:"#0a2636",wing:"#ffb35c",belt:"#5d7886",face:"#d7e6ee",glass:"#8fdcf5",reg:"#5d7886"};
const OPEN={rib:["#9fd0e0",1.5],strap:["#9fbccb",3],hose:["#c4d9e3",4]};
const ROUND='stroke-linejoin="round" stroke-linecap="round"';
// The outline is drawn first and the fill on top, so overlapping pieces read as one limb.
const shape=(d,fill,line=LINE)=>`<path d="${d}" fill="none" stroke="${line}" stroke-width="4" ${ROUND}/><path d="${d}" fill="${fill}"/>`;
const one=(d,kind)=>OPEN[kind]?`<path d="${d}" fill="none" stroke="${OPEN[kind][0]}" stroke-width="${OPEN[kind][1]}" ${ROUND}/>`
  :`<path d="${d}" fill="${FILL[kind]}" stroke="${kind==="finfar"?FAR_LINE:LINE}" stroke-width="2" ${ROUND}/>`;
const limb=(d,o,far,glove)=>shape(d,glove?(far?o.far:"#0c2c40"):far?o.far:o.suit,far?FAR_LINE:LINE);

function legSVG(leg,view,far,o){
  const at=p=>project(view,p);
  const [hip,knee,ankle]=[leg.hip,leg.knee,leg.ankle].map(at),ball=at(add(leg.ankle,mul(leg.foot,24)));
  const corner=(along,half,depth)=>[-1,1].flatMap(w=>[-1,1].map(t=>at(add(leg.ankle,mul(leg.foot,along),mul(leg.wide,w*half),mul(leg.thick,t*depth)))));
  const blade=hull([...corner(20,8,6),...corner(62,14,4.5),...corner(90,18,3),at(add(leg.ankle,mul(leg.foot,LENGTH.foot+3)))]);
  const rib=`M${at(add(leg.ankle,mul(leg.foot,28))).map(n)}L${at(add(leg.ankle,mul(leg.foot,80))).map(n)}`;
  return `<g data-part="${far?"leg-far":"leg"}">${one(`M${blade.map(p=>p.map(n).join(" ")).join("L")}Z`,far?"finfar":"fin")}${one(rib,"rib")}
    ${limb(capsule(hip,knee,18,12)+capsule(knee,ankle,12.5,7),o,far)}${limb(capsule(ankle,ball,8.5,6.5),o,far,true)}</g>`;
}
function armSVG(arm,view,far,o){
  const [s,e,w,h]=[arm.shoulder,arm.elbow,arm.wrist,arm.hand].map(p=>project(view,p));
  return `<g data-part="${far?"arm-far":"arm"}">${limb(capsule(s,e,12,8.5)+capsule(e,w,8.5,5.5),o,far)}<g data-part="${far?"hand-far":"hand"}">${limb(capsule(w,h,5.5,6.5),o,far,true)}</g></g>`;
}

// ---- Loose parts ----
const move=(at,tilt=0)=>`translate(${n(at[0])} ${n(at[1])}) rotate(${n(tilt)})`;
/** A second stage centred on the point. */
export const regulatorSVG=(at,tilt=0)=>`<g data-part="regulator" transform="${move(at,tilt)}">${one("M-4 -7Q4 -9 7 -2Q8 7 -1 7Q-9 6 -8 -2Q-8 -5 -4 -7Z","reg")}</g>`;
/** A hose with some slack, from one point to another. */
export function hoseSVG([x1,y1],[x2,y2],colour){
  const sag=Math.min(46,12+Math.hypot(x2-x1,y2-y1)*.25),d=`M${n(x1)} ${n(y1)}C${n(x1-18)} ${n(y1+sag)} ${n(x2-28)} ${n(y2+sag)} ${n(x2-8)} ${n(y2+2)}Q${n(x2+4)} ${n(y2-12)} ${n(x2)} ${n(y2)}`;
  return `<g data-part="hose">${colour?`<path d="${d}" fill="none" stroke="${colour}" stroke-width="4" ${ROUND}/>`:one(d,"hose")}</g>`;
}
/** A mask seen from the side, centred on the point. tilt 0 is on the face of a diver looking down. */
export const maskSVG=(at,tilt=0)=>`<g data-part="mask" transform="${move(at,tilt)}">${one("M-10 -6Q-10 -10 -5 -10L5 -10Q10 -9 9 -3L7 5Q6 8 2 7L-5 6Q-9 5 -9 1Z","glass")}</g>`;

// Where things sit on the head, which turns as it lifts.
function onHead(p,[x,y]){
  const head=project("side",p.head),t=rad(-p.headTilt);
  return [head[0]+x*Math.cos(t)-y*Math.sin(t),head[1]+x*Math.sin(t)+y*Math.cos(t)];
}
const MOUTH=[-10,25],FACE=[12,21],VALVE=[124,-42];
export function anchors(angles){
  const p=pose(angles),flat=v=>project("side",v);
  return {mouth:onHead(p,MOUTH),mask:onHead(p,FACE),valve:[...VALVE],
    hands:p.arms.map(a=>flat(a.hand)),elbows:p.arms.map(a=>flat(a.elbow)),wrists:p.arms.map(a=>flat(a.wrist))};
}
/** Angles for one arm so the hand reaches the point. Points out of reach give a straight arm toward them. */
export function reachTo(x,y,side=0){
  const upper=LENGTH.upper*.993,lower=(LENGTH.fore+11)*.977;
  let tx=x,ty=y,best={arm:0,elbow:0};
  // A few rounds make up for the arm also pointing a little out to the side.
  for(let i=0;i<6;i++){
    const dx=tx-(LENGTH.torso-8),dy=ty-(side?-5:5),d=Math.max(Math.abs(upper-lower),Math.min(upper+lower,Math.hypot(dx,dy)));
    const bend=Math.acos(Math.max(-1,Math.min(1,(d*d-upper*upper-lower*lower)/(2*upper*lower))));
    best={arm:(Math.atan2(dy,dx)+Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend)))*180/Math.PI,elbow:bend*180/Math.PI};
    const hand=project("side",armPoints(best.arm,best.elbow,side?-1:1).hand),far=Math.hypot(x-(LENGTH.torso-8),y)>upper+lower;
    if(far)break;
    tx+=x-hand[0];ty+=y-hand[1];
  }
  return best;
}

const TORSO="M-8 -16C14 -21 38 -17 60 -20C86 -24 108 -27 120 -15C129 -6 126 9 112 17C96 27 78 24 60 18C44 13 30 14 14 18C0 21 -15 16 -16 3C-17 -7 -15 -14 -8 -16Z";
function sideBody(air,o){
  // The wing swells with the air in it; air is litres.
  const h=9+Math.min(15,Math.max(0,air))*1.5,top=-19-h;
  const wing=`M34 -18C32 ${n(top+h*.3)} 44 ${n(top)} 66 ${n(top)}C90 ${n(top)} 108 ${n(top+h*.2)} 108 -23C104 -17 90 -18 72 -17C56 -16 36 -12 34 -18Z`;
  return `<g data-part="body">${limb(TORSO,o)}
    ${one("M38 -40C38 -48 44 -52 52 -52L104 -52C114 -52 118 -46 118 -40C118 -33 114 -28 104 -28L52 -28C44 -28 38 -32 38 -40Z","tank")}
    ${one("M118 -45L126 -45Q130 -40 126 -35L118 -35Z","tank")}
    <g data-part="vest">${one(wing,air>.05?"wing":"vest")}${one("M96 -22C106 -10 108 6 100 21M42 -15C40 -2 40 6 44 14M46 6C66 10 84 14 102 16","strap")}</g>
    <g data-part="weights">${one("M13 -18Q20 -20 27 -18L28 16Q21 19 14 18Z","belt")}</g></g>`;
}
function headSVG(p,o){
  // Local frame: x toward the top of the head, y toward the face.
  return `<g transform="${move(project("side",p.head),-p.headTilt)}" data-part="head">
    ${limb("M-22 -6C-22 -22 -6 -26 6 -24C20 -21 27 -10 25 3C24 12 20 19 12 22C2 25 -10 23 -18 18C-24 12 -22 4 -22 -6Z",o)}
    ${one("M-14 14C-8 9 4 8 14 11C19 15 16 21 9 22C0 24 -9 21 -14 14Z","face")}
    ${o.mask===true?one("M-22 -2C-8 2 4 4 13 8","strap"):""}</g>`;
}
function sideSVG(p,o){
  const reg=o.regulator===true?onHead(p,MOUTH):o.regulator;
  const mask=o.mask===true?maskSVG(onHead(p,FACE),-p.headTilt):o.mask?maskSVG(o.mask,-p.headTilt):"";
  return armSVG(p.arms[1],"side",true,o)+legSVG(p.legs[1],"side",true,o)+sideBody(o.air,o)+legSVG(p.legs[0],"side",false,o)+headSVG(p,o)+mask+
    (reg&&o.hose?hoseSVG(reg,VALVE):"")+(reg?regulatorSVG(reg,-p.headTilt):"")+armSVG(p.arms[0],"side",false,o);
}
function topSVG(p,o){
  const h=project("top",p.head)[0],w=4+Math.min(15,Math.max(0,o.air))*.9;
  const torso="M-12 -20C10 -28 30 -20 52 -21C78 -24 96 -36 112 -34C126 -30 126 -12 126 0C126 12 126 30 112 34C96 36 78 24 52 21C30 20 10 28 -12 20C-19 8 -19 -8 -12 -20Z";
  const lobe=s=>`M36 ${s*9}C40 ${n(s*(14+w))} 62 ${n(s*(16+w))} 80 ${n(s*(15+w))}C98 ${n(s*(14+w))} 108 ${s*18} 106 ${s*10}Z`;
  return p.arms.map(arm=>armSVG(arm,"top",false,o)).join("")+p.legs.map(leg=>legSVG(leg,"top",false,o)).join("")+`<g data-part="body">${limb(torso,o)}
    <g data-part="vest">${one(lobe(-1)+lobe(1),o.air>.05?"wing":"vest")}</g>${one("M13 -24L27 -23L27 23L13 24Z","belt")}
    ${one("M38 0C38 -10 44 -14 52 -14L104 -14C114 -14 118 -8 118 0C118 8 114 14 104 14L52 14C44 14 38 10 38 0Z","tank")}${one("M118 -5L127 -5L127 5L118 5Z","tank")}</g>
    ${o.regulator&&o.hose?`<g data-part="hose">${one("M127 2C136 6 134 30 150 28C162 26 166 14 166 4","hose")}</g>`:""}
    <g data-part="head">${limb(capsule([h-4,0],[h+10,0],19,19),o)}${o.mask?`<g data-part="mask">${one(`M${n(h+24)} -15Q${n(h+37)} -15 ${n(h+37)} -6L${n(h+34)} 0L${n(h+37)} 6Q${n(h+37)} 15 ${n(h+24)} 15Z`,"glass")}</g>`:""}${o.regulator?`<g data-part="regulator">${one(capsule([h+39,0],[h+40,0],6,6),"reg")}</g>`:""}</g>`;
}

// ---- Placing ----
export function toWorld([px,py],{x=0,y=0,scale=1,rotate=0,mirror=false}={}){
  const c=Math.cos(rad(rotate)),s=Math.sin(rad(rotate)),mx=(mirror?-px:px)*scale,my=py*scale;
  return [x+mx*c-my*s,y+mx*s+my*c];
}
export function toLocal([wx,wy],{x=0,y=0,scale=1,rotate=0,mirror=false}={}){
  const c=Math.cos(rad(rotate)),s=Math.sin(rad(rotate)),dx=wx-x,dy=wy-y,mx=(dx*c+dy*s)/scale;
  return [mirror?-mx:mx,(-dx*s+dy*c)/scale];
}
/** The diver as SVG markup. Placing is applied as mirror first, then scale, turn and move. */
export function diverSVG(angles,options={}){
  const o={view:"side",air:2,suit:"#174862",far:"#0e3348",x:0,y:0,scale:1,rotate:0,mirror:false,regulator:true,hose:true,mask:true,...options};
  const p=pose(angles),place=o.x||o.y||o.scale!==1||o.rotate||o.mirror;
  return `<g data-part="diver"${place?` transform="translate(${n(o.x)} ${n(o.y)}) rotate(${n(o.rotate)}) scale(${o.mirror?-o.scale:o.scale} ${o.scale})"`:""}>${o.view==="top"?topSVG(p,o):sideSVG(p,o)}</g>`;
}
export function drawDiver(g,angles,options){g.innerHTML=diverSVG(angles,options)}
