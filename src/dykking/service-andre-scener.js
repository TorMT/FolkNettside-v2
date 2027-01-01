// What the scenes of the second stages with a shuttle valve share (ATX, Legend LX): the valve body along x,
// the hose towards -X, the knob towards +X and the diaphragm towards +Z, lying on the same mat as the rest
// of the service guide. Each model gives its GLB, its parts and where each one is laid.
import {scene,tool,thread,add,names,up,left,right} from "./service-scener.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {progress} from "./montering.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

export const TOOLSET="dykking-service-apeks-verktoy";
/* The mat, the block and the gauge. Not the small parts of the XTX50: some have the same names as ours. */
const KIT="+dykking-service-verktoy";
/* Where the valve body lies on the mat when it is out of the case. */
export const OUT=[0,-.083,.14];
export const at=(x,y=0,z=0)=>add([x,y,z],OUT);
export const gone=(...groups)=>groups.flat();
export const greased=(text,part)=>({part,text,kind:"fett"});
export const dry=(text,part)=>({part,text,kind:"torr"});

/* A move is given as a function of the time and written out as points, walked with the same easing as `progress`. */
const eased=e=>e<.5?Math.cbrt(e/4):1-Math.cbrt(2*(1-e))/2;
export const track=(part,fn,n=121)=>({part,at:[0,1],points:Array.from({length:n},(_,i)=>fn(eased(i/(n-1))))});
export const ramp=(u,span)=>progress(u,span);
/** Turns by `angle` about `axis` over `out`, and back over `back`. */
export const there=(part,axis,angle,out,back)=>[{part,axis,turns:angle/(Math.PI*2),at:out},...back?[{part,axis,turns:-angle/(Math.PI*2),at:back}]:[]];
const turnY=(p,h,a)=>{const x=p[0]-h[0],z=p[2]-h[2];return [h[0]+x*Math.cos(a)+z*Math.sin(a),p[1],h[2]-x*Math.sin(a)+z*Math.cos(a)]};
/* The lever and its hinge, as modelled. */
const ARM=[-.012,0,.0059],HINGE=[.0042,0,.0112];
export const DIP=.13;
/** Where the lever's middle moves when it is pushed down by `angle`. */
export const dipped=angle=>{const p=turnY(ARM,HINGE,-angle);return [p[0]-ARM[0],0,p[2]-ARM[2]]};

export const INNER=["Ventil","Sete","O-ring ventil","Fjær","Motvektssylinder"];
export const SHUTTLE=["Ventil","Sete","O-ring ventil"];
export const CROWN=["Krone","O-ring krone"];
/** The inline tool sits between the hose and the valve body. */
export const ADJUST=["Justeringsverktøy","Justeringsring","Justeringsblad"];
export const GAUGE=["Sugemåler rør","Sugemåler vann","Sugemåler skala"];

/** spec: {glb, parts, cuts, lie:{name:[x, half its height, z]}} */
export function bench(spec){
  const MODEL=`${spec.glb}+${TOOLSET}${KIT}`;
  const SPEC={model:MODEL,parts:[...spec.parts,"Klosse"],cuts:spec.cuts,bench:{"Matte":[.005,-.105,.1]},box:[[-.17,-.1,.02],[.19,-.01,.25]]};
  const lay=list=>Object.fromEntries(list.filter(name=>spec.lie[name]).map(name=>[name,[spec.lie[name][0],-.101+spec.lie[name][1],spec.lie[name][2]]]));
  /** `laid` lies on the mat, `apart` has been taken out of the valve body; with `open` that is on the mat too.
   *  `held` move but are not laid down: they stay at their `off`. */
  const made=({laid=[],apart=[],open=false}={},{items=[],off={},held=[],...options}={})=>{
    const moving=items.flatMap(item=>[item.parts||[]].flat());
    const bundle=open?spec.bundle.filter(name=>!apart.includes(name)&&!moving.includes(name)&&!laid.includes(name)&&!(name in off)):[];
    // With the exhaust cover off, the block comes up to the case.
    const lifted=laid.includes(spec.exhaustCover)&&!options.without?.includes("Klosse")?{"Klosse":[0,spec.lift,0]}:{};
    // A box chosen for a step is what the camera looks at; without one it follows what comes loose.
    if(options.cam?.box)options={...options,cam:{min:.1,...options.cam},extra:{keys:[],...options.extra}};
    return scene(SPEC,{place:lay([...laid,...apart,...moving].filter(name=>!held.includes(name))),off:{...Object.fromEntries(bundle.map(name=>[name,OUT])),...lifted,...off},items,...options});
  };
  return {MODEL,made,lay};
}

/** The valve cut lengthwise and seen from above, one breath. */
export function works({MODEL},{have,cut,extra=[]}){
  const open=[.2,.36],close=[.66,.82],lift=u=>ramp(u,open)-ramp(u,close);
  return {model:MODEL,have,studio:true,keys:[],subject:["Ventilrør"],cut,slice:[0,-1,0,0],
    cam:{az:180,el:86,pad:1,min:.1,box:[[-.04,-.002,-.014],[.034,.002,.022]]},narrow:{box:[[-.033,-.002,-.014],[.029,.002,.022]]},
    path:[...["Ventil","Sete","O-ring ventil","Trykkluft ventil"].map(name=>track(name,u=>[.002*lift(u),0,0])),
      track("Membran",u=>[0,0,-.0036*lift(u)]),...extra.map(name=>track(name,u=>[0,0,-.0036*lift(u)])),
      track("Arm",u=>dipped(DIP*lift(u)))],
    spin:there("Arm",up,-DIP,open,close),
    fx:{type:"luft",pos:[-.0085,-.001,-.006],dir:[.25,0,-1],length:.026,spread:.004,size:.09,n:40,speed:.9,from:.3,to:.74},
    tag:[{part:"Trykkluft",text:"Mellomtrykk inn",pos:[-.03,0,0]},{part:"Krone",text:"Krone",pos:[-.018,0,-.0062]},{part:"Arm",text:"Arm",pos:[-.022,0,.0146]},{part:"Sete",text:"Gummisete",pos:[-.008,0,-.005]},
      {part:"Membran",text:"Pust inn: membranen går inn",show:[.2,.66]},{part:"Membran",text:"Membran",show:[0,.199]},{part:"Membran",text:"Membran",show:[.661,1]},
      {part:"Motvektssylinder",text:"Balansekammer",pos:[.025,0,-.007]}],
    glow:[],red:[],green:[],arrow:[],tools:[],in:[],place:{},off:{},hold:8,calm:.5};
}

/* ---------- the valve body out of the case, or in: the lever pressed flat while it goes through ---------- */
const PRESS=DIP*1.6;
const way=(u,out)=>{
  // Out: press the lever, draw towards the knob, then lay it on the mat. In runs the same backwards.
  const t=out?u:1-u,a=.11*ramp(t,[.3,.72]),b=ramp(t,[.74,1]);
  return {move:[a+(OUT[0]-.11)*b,OUT[1]*b,OUT[2]*b],dip:PRESS*(ramp(t,[.08,.24])-ramp(t,[.74,.9]))};
};
export const slide=(bundle,out)=>({
  path:bundle.map(name=>track(name,u=>{
    const {move,dip}=way(u,out);
    if(name!=="Arm")return move;
    const d=dipped(dip);
    return [d[0]+move[0],d[1]+move[1],d[2]+move[2]];
  })),
  spin:there("Arm",up,-PRESS,...out?[[.08,.24],[.74,.9]]:[[.1,.26],[.76,.92]]),
  arrow:[{from:[.075,0,out?-.0:.0],to:[.115,0,0],show:[.3,.72]}].map(arrow=>out?{...arrow,from:[.075,.02,0],to:[.125,.02,0]}:{from:[.125,.02,0],to:[.075,.02,0],show:[.28,.7]})
});

/** The second stage whole, seen with the inline tool: the hose moved out by the tool's length. */
export const hoseOff={"Slange":[-.035,0,0],"O-ring slange":[-.035,0,0]};
export {scene,tool,thread,add,names,up,left,right};
