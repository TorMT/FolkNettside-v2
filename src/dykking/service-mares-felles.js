// What the 3D of the two Mares second stages share (service-abyss-scener.js,
// service-prestige-scener.js):
// both are unbalanced downstream poppets on the same axis, modelled by scripts/dive-models/service-andre-mares.mjs.
import {KIT,scene,tool,thread,names,left,right,front} from "./service-scener.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {progress} from "./montering.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

export const TOOLSET="dykking-service-mares-verktoy";
export const LEVER=["Arm","Skive","Låsemutter"],POPPET=["Stamme","Gummipute","Fjær"],SEAT=["Sete","Setekant","O-ring sete"],
  HOSE=["Slange","Mutter 1. trinn","O-ring slange","Slangebeskytter"],FACE=["Membran","Membranskive"];
export const greased=(text,part,pos)=>({part,text,kind:"fett",...pos&&{pos}});

const eased=e=>e<.5?Math.cbrt(e/4):1-Math.cbrt(2*(1-e))/2;
/** A move given as a function of the time, written out as points the engine walks. */
export const track=(part,fn,n=121)=>({part,at:[0,1],points:Array.from({length:n},(_,i)=>fn(eased(i/(n-1))))});
export const there=(part,axis,angle,out,back)=>[{part,axis,turns:angle/(Math.PI*2),at:out},...back?[{part,axis,turns:-angle/(Math.PI*2),at:back}]:[]];

/** `laid` lies on the mat, `gone` has been moved by `held` (parts taken off and kept in the hand). */
export const maker=(spec,lie)=>{
  const MAT=-.101;
  const at=name=>[lie[name][0],MAT+lie[name][1],lie[name][2]];
  return ({laid=[],inside={}}={},{items=[],...options}={})=>{
    const moving=items.flatMap(item=>[item.parts||[]].flat());
    return scene(spec,{place:Object.fromEntries([...laid,...moving].filter(name=>lie[name]).map(name=>[name,inside[name]||at(name)])),items,...options});
  };
};
export const specOf=(model,parts,cuts,{tools=TOOLSET,deep=.22}={})=>({model:`${model}+${tools}${KIT}`,parts,cuts,bench:{"Matte":[.005,-.105,.1]},box:[[-.17,-.1,-.04],[.19,-.01,deep]]});

/** Where the seat's parts are when they lie on the mat inside the connector. */
export const inSeat=lie=>{
  const [x,h,z]=lie.Kobling,y=-.101+h;
  return {"Sete":[x+.0056,y,z],"Setekant":[x+.0138,y,z],"O-ring sete":[x+.0007,y,z]};
};

/* ---------- how it works ---------- */
/* The lever turns on its heel, on the end of the valve housing below the stem: pushing the paddle in draws the stem
   away from the seat. The stem's travel is drawn larger than it is. */
const ARM=[-.0024,0,.0022],HINGE=[-.0178,0,-.0095],TRAVEL=.002,TILT=.2;
const turnY=(p,h,a)=>{const x=p[0]-h[0],z=p[2]-h[2];return [h[0]+x*Math.cos(a)+z*Math.sin(a),p[1],h[2]-x*Math.sin(a)+z*Math.cos(a)]};
export function works({model,have,cut,air,tags,fx,moving=["Stamme","Gummipute","Skive","Låsemutter"],arm=ARM,up=0,hinge=HINGE,arrows}){
  const open=[.24,.38],close=[.68,.82],lift=u=>progress(u,open)-progress(u,close);
  const swap=[.31,.75],AWAY=[0,-9,0];
  return {model,have:names([...have,"Fjær","Fjær trykket",...air]),studio:true,keys:[],subject:["Stamme"],cut,
    // Cut along the valve and seen from above, with the diaphragm at the top and the hose from the right.
    slice:[0,-1,0,0],cam:{az:180,el:86,pad:1,min:.1,box:[[-.077,-.002,-.035],[.024,.002,.027+up*1.6]]},narrow:{box:[[-.067,-.002,-.035],[.016,.002,.027+up*1.6]]},
    path:[...moving.map(name=>track(name,u=>[TRAVEL*lift(u),0,0])),
      ...["Membran","Membranskive"].map(name=>track(name,u=>[0,0,-.0052*lift(u)])),
      track("Arm",u=>{const p=turnY(arm,hinge,TILT*lift(u));return [p[0]-arm[0],0,p[2]-arm[2]]}),
      // The spring is two parts, one for each length; the one that is not there is moved out of sight.
      track("Fjær",u=>u>swap[0]&&u<swap[1]?AWAY:[0,0,0]),track("Fjær trykket",u=>u>swap[0]&&u<swap[1]?[0,0,0]:AWAY)],
    spin:there("Arm",[0,1,0],TILT,open,close),
    fx:{type:"luft",size:.09,n:40,speed:.9,spread:.003,from:.34,to:.76,...fx},
    // The spring pushes the holder of the pad towards the seat; the air in the inlet pushes the pad the other way.
    arrow:arrows||[{size:.45,from:[-.026,0,0],to:[-.0395,0,0],show:[0,.23]},{size:.45,from:[-.07,0,0],to:[-.0512,0,0],show:[0,.23]},{size:.45,from:[-.01,0,.027+up],to:[-.01,0,.016+up],show:[.2,.45]},{size:.45,from:[-.014,0,.001],to:[.002,0,.001],show:[.4,.66]}],
    tag:tags,glow:[],red:[],green:[],in:[],place:{},off:{},hold:9,calm:.5};
}
export const WORK_TAGS=[
  {part:"Fjær",text:"Fjæra lukker",pos:[-.031,0,-.0046],show:[0,.23]},{part:"Trykkluft",text:"Lufttrykket vil åpne",pos:[-.066,0,.001],show:[0,.23]},
  {part:"Trykkluft",text:"Mellomtrykk inn",pos:[-.072,0,0],show:[.24,1]},{part:"Gummipute",text:"Gummipute",pos:[-.048,0,.0045],side:[-.8,-.7]},{part:"Sete",text:"Sete",pos:[-.054,0,-.004],side:[0,1]},
  {part:"Membran",text:"Pust inn: membranen går inn",pos:[-.008,0,.022],show:[.2,.66]},{part:"Membran",text:"Membran",pos:[.022,0,.019],show:[.67,1]},
  {part:"Arm",text:"Armen drar stammen",pos:[.001,0,.001],show:[.4,.66]},{part:"Arm",text:"Arm",pos:[.008,0,.0125],show:[0,.39]}
];

/* ---------- steps both have ---------- */
/** The seat is screwed in by hand to the stop and then back out, held in the connector beside the case. */
export function seating(made,laid,turns,depth,label){
  const HELD=[-.05,0,0],inn=[.06,.34],back=[.55,.9];
  const made_=made({},{without:[...laid,"Matte"],off:Object.fromEntries(["Kobling","O-ring kobling"].map(name=>[name,HELD])),cut:["Kobling","Sete","Setekant"],
    cam:{az:-14,el:24,min:.1,box:[[-.18,-.06,-.025],[-.08,.025,.025]]}});
  const move=u=>{const a=progress(u,inn),b=progress(u,back);return [HELD[0]-.035*(1-a)+depth*a-depth*b,0,0]};
  const tip=[-.116,0,0];
  return {...made_,have:names([...made_.have,...SEAT]),keys:[],path:SEAT.map(name=>track(name,move)),
    spin:SEAT.flatMap(name=>[...there(name,left,-Math.PI*2*3,inn),...there(name,left,Math.PI*2*turns,back)]),
    arrow:[{around:"Sete",axis:left,dir:-1,at:tip,radius:.015,show:inn},{around:"Sete",axis:left,dir:1,at:tip,radius:.015,show:back}],
    tag:[{part:"Sete",text:"1: inn til stopp",pos:[-.118,.017,0],show:[0,.45]},{part:"Sete",text:label,pos:[-.118,.017,0],show:[.46,1]}],hold:8,calm:.72};
}
/** Opening effort: the water column at the mouthpiece. */
export const effort=(made,value,tag)=>{
  const base=made({},{cut:false,keep:["Sugemåler rør","Sugemåler vann","Sugemåler skala"],without:["Matte","Munnstykke","Strips"],
    cam:{az:42,el:16,box:[[-.11,-.085,-.11],[.08,.055,.04]]}});
  return {...base,keys:[],tag:[{part:"Sugemåler skala",text:value},...tag||[]]};
};
/* Small parts taken apart in the hand: only `kept` in the picture, held at `at` without the mat behind, so the
   camera can go close. `moves` is [names,shift,[from,to]]; way -1 puts them back. */
export const apart=(made,parts,kept,{at:O=[0,0,0],moves=[],way=1,box,cam={},...options})=>{
  const by=p=>p.map((v,i)=>v+O[i]);
  const s=made({},{cut:false,...options,without:[...parts.filter(name=>!kept.includes(name)),"Matte"],cam:{min:.1,...cam,box:box.map(by)}});
  const path=moves.flatMap(([moved,shift,span=[.15,.75]])=>moved.map(name=>track(name,u=>by(shift.map(v=>v*(way>0?progress(u,span):1-progress(u,span)))))));
  const still=kept.filter(name=>!path.some(item=>item.part===name));
  return {...s,have:names([...s.have,...kept]),keys:[],off:Object.fromEntries(still.map(name=>[name,O])),path,hold:6,calm:.8};
};
export {KIT,scene,tool,thread,names,left,right,front,progress};
