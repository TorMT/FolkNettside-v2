// Timeline and drawing helpers for the animated drills. Pure: no DOM, so the tests can run every frame.
import {anchors,reachTo,toWorld,toLocal,diverSVG,regulatorSVG,hoseSVG,capsule} from "./teknikk-dykker.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";

export const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const lerp=(a,b,t)=>a+(b-a)*t;
/** Blends two states: numbers and lists move, everything else switches halfway. */
export function mix(a,b,t){
  if(t<=0)return a;if(t>=1)return b;
  if(typeof a==="number"&&typeof b==="number")return lerp(a,b,t);
  if(Array.isArray(b))return b.map((v,i)=>mix(a?.[i]??v,v,t));
  if(b&&typeof b==="object"){const out={};for(const key in b)out[key]=mix(a?.[key]??b[key],b[key],t);return out}
  return t<.5?a:b;
}
/** Fills in every key: each one only names what changes from the one before. */
export function compile(base,steps){
  let state=base;
  return steps.map(step=>{
    const keys=(step.keys||[{}]).map(key=>state={...state,...key});
    return {...step,keys,end:keys.at(-1),move:step.move??1.5,hold:step.hold??3.2};
  });
}
/** The state a fraction u (0 to 1) into a step that started at `from`. Each key gets an equal share. */
export function stateAt(step,u,from){
  const n=step.keys.length,x=Math.min(1,Math.max(0,u))*n,i=Math.min(n-1,Math.floor(x));
  return mix(i?step.keys[i-1]:from,step.keys[i],ease(x-i));
}
export const moveSeconds=step=>step.move*step.keys.length;

export const n1=v=>Math.round(v*10)/10;
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/** Breath: -1 to 1 over five seconds, and true while breathing out. */
export const breath=clock=>Math.sin(clock*Math.PI*2/5);
export const exhaling=clock=>Math.cos(clock*Math.PI*2/5)<-.25;

export const SUITS=[{suit:"#174862",far:"#0e3348"},{suit:"#7a3d52",far:"#562a3a"}];
export const PARK=[124,38];
const VALVE=[124,-42],BACKUP="#8fc3d8",ROUND='fill="none" stroke-linecap="round" stroke-linejoin="round"';
const placing=({x=0,y=0,scale=1,rotate=0,mirror=false})=>`translate(${n1(x)} ${n1(y)}) rotate(${n1(rotate)}) scale(${mirror?-scale:scale} ${scale})`;
export const placed=(place,inner)=>`<g transform="${placing(place)}">${inner}</g>`;

/** Two short fingers over what a hand holds, so the grip can be seen. Local coordinates. */
export const grip=([x,y],glove="#0c2c40")=>[[[x-5,y+5],[x+6,y+4]],[[x-4,y-1],[x+5,y-3]]].map(([a,b])=>{
  const d=capsule(a,b,3.4,2.8);return `<path d="${d}" fill="none" stroke="#e8f4fa" stroke-width="3"/><path d="${d}" fill="${glove}"/>`}).join("");

/** One diver with both second stages. Everything is in the diver's own coordinates:
 *  {place, angles, hands:[near,far] targets, main, backup ("mouth" or a point), air, tone, holds:[bool,bool]} */
export function rig(d){
  const tone=SUITS[d.tone||0],head=d.head??38,mouth=anchors({head}).mouth;
  const arms=d.hands?.map((h,i)=>h?reachTo(h[0],h[1],i):null);
  const angles={head,arms,...(d.legs&&{legs:d.legs})};
  const at=p=>p==="mouth"?mouth:p;
  const main=at(d.main??"mouth"),backup=at(d.backup??PARK);
  const spare=hoseSVG(backup,VALVE,BACKUP)+regulatorSVG(backup,-head);
  const front=d.backupFront;
  const holds=(d.holds||[]).map((on,i)=>on&&d.hands?.[i]?grip(d.hands[i],i?tone.far:"#0c2c40"):"");
  const real=anchors(angles),place=d.place;
  const world=p=>toWorld(p,place);
  return {
    svg:(front?"":placed(place,spare))+(holds[1]?placed(place,holds[1]):"")+
      diverSVG(angles,{...tone,air:d.air??2,regulator:main,mask:d.mask??true,...place})+
      placed(place,(front?spare:"")+(holds[0]||"")),
    mouth:world(mouth),main:world(main),backup:world(backup),mask:world(real.mask),
    hands:real.hands.map(world),valve:world(VALVE),
    breathing:dist(main,mouth)<9?main:dist(backup,mouth)<9?backup:null,
    local:p=>toLocal(p,place),world,
  };
}
/** Bubbles from one diver: bursts from the regulator on the way out, or a small steady stream with no
 *  regulator in the mouth, so nobody is ever drawn holding their breath. */
export function breathe(r,clock,id){
  if(r.breathing){const [x,y]=r.world(r.breathing);return exhaling(clock)?[{id,x,y:y+4,rate:14,size:7}]:[]}
  return [{id,x:r.mouth[0],y:r.mouth[1],rate:7,size:3.6}];
}

// ---- Water, light and bottom ----
export function water(cam,clock,{surface,uid}){
  const {x,y,w,h}=cam,top=Math.max(y-20,surface);
  let out=`<rect x="${n1(x-20)}" y="${n1(y-20)}" width="${n1(w+40)}" height="${n1(h+40)}" fill="url(#${uid}-water)"/>`;
  // Light from the surface: soft slanted shafts that sway.
  const step=360;
  for(let i=Math.floor((x-400)/step);i*step<x+w+200;i++){
    const at=i*step+Math.sin(clock*.25+i*2.1)*40,wide=60+((i%3)+3)%3*34,len=Math.min(h*.95,900);
    out+=`<path d="M${n1(at)} ${n1(top)}h${wide}L${n1(at+wide*1.4-len*.28)} ${n1(top+len)}h${-wide*1.8}Z" fill="url(#${uid}-ray)"/>`;
  }
  if(y<surface){
    let wave=`M${n1(x-60)} ${surface}`;
    for(let at=Math.floor((x-60)/80)*80;at<x+w+80;at+=80)wave+=`Q${n1(at+20)} ${n1(surface-9+Math.sin(clock*1.7+at)*4)} ${at+40} ${surface}T${at+80} ${surface}`;
    out+=`<path d="M${n1(x-60)} ${n1(y-40)}H${n1(x+w+120)}V${surface}H${n1(x-60)}Z" fill="#b9dcea"/><path d="${wave}" fill="none" stroke="#e8f4fa" stroke-width="5" stroke-linecap="round"/>`;
  }
  return out;
}
const hill=x=>Math.sin(x*.011)*9+Math.sin(x*.027+2)*5;
/** The bottom with stones and weed. `scroll` slides it back under a swimming diver. */
export function bed(cam,clock,level,scroll=0){
  const {x,y,w,h}=cam;
  if(level-60>y+h)return "";
  let line=`M${n1(x-40)} ${n1(level+hill(x-40+scroll))}`;
  for(let at=x-40;at<=x+w+80;at+=40)line+=`L${n1(at)} ${n1(level+hill(at+scroll))}`;
  let out=`<path d="${line}V${n1(Math.max(y+h,level)+80)}H${n1(x-40)}Z" fill="#0a3040"/><path d="${line}" fill="none" stroke="#3f7386" stroke-width="3" stroke-linecap="round"/>`;
  const gap=250;
  for(let i=Math.floor((x+scroll-200)/gap);i*gap-scroll<x+w+200;i++){
    const at=i*gap-scroll+((i*73)%90+90)%90,base=level+hill(at+scroll)+4,k=((i%4)+4)%4;
    if(k<2){
      for(let j=0;j<3+k;j++){
        const from=at+j*17,tall=46+((i+j)%3+3)%3*24,sway=Math.sin(clock*.9+i+j*1.3)*13;
        out+=`<path d="M${n1(from)} ${n1(base)}C${n1(from-10)} ${n1(base-tall*.35)} ${n1(from+14+sway*.5)} ${n1(base-tall*.6)} ${n1(from+sway)} ${n1(base-tall)}C${n1(from+sway+6)} ${n1(base-tall*.6)} ${n1(from+2)} ${n1(base-tall*.4)} ${n1(from+7)} ${n1(base)}Z" fill="${j%2?"#1d5a50":"#256b58"}"/>`;
      }
    }
    const sx=at+110,sy=level+hill(sx+scroll)+10,r=20+k*9;
    out+=`<path d="M${n1(sx-r*1.5)} ${n1(sy)}C${n1(sx-r)} ${n1(sy-r)} ${n1(sx-r*.3)} ${n1(sy-r*1.2)} ${n1(sx+r*.4)} ${n1(sy-r*.8)}C${n1(sx+r*1.2)} ${n1(sy-r*.6)} ${n1(sx+r*1.4)} ${n1(sy)} ${n1(sx+r*1.5)} ${n1(sy+4)}Z" fill="#17495c" stroke="#3f7386" stroke-width="2"/>`;
  }
  return out;
}
export const line=(d,colour="#e8f4fa",width=4,extra="")=>`<path d="${d}" ${ROUND} stroke="${colour}" stroke-width="${width}" ${extra}/>`;
export const circle=([x,y],r,fill,extra="")=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" ${extra}/>`;
export const label=(x,y,text,size=30,anchor="start")=>`<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="650" fill="#e8f4fa" text-anchor="${anchor}" style="paint-order:stroke" stroke="#08324a" stroke-width="5">${text}</text>`;
/** A round window in a corner of the picture for a closer look. `inner` is drawn in -100..100. */
export function inset(cam,uid,[fx,fy,fr],inner,title){
  const r=fr*cam.h,x=cam.x+fx*cam.w,y=cam.y+fy*cam.h,id=`${uid}-inset`;
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(r/100*100)/100})"><clipPath id="${id}"><circle r="100"/></clipPath><g clip-path="url(#${id})"><circle r="100" fill="#0b4764"/>${inner}</g><circle r="100" fill="none" stroke="#e8f4fa" stroke-width="3"/>${title?`<text y="88" font-size="15" font-weight="650" fill="#e8f4fa" text-anchor="middle" style="paint-order:stroke" stroke="#0b4764" stroke-width="4">${title}</text>`:""}</g>`;
}
