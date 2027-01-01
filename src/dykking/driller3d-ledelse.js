// The leading drills in 3D: where everyone is. The texts, routes and keys come from driller-ledelse.js,
// and what else is in the water or on the quay from driller3d-ledelse-scene.js.
import {diver,at,hand,look,cam,SUITS} from "./driller3d-felles.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {mirror} from "./driller3d-spark.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {kompass,sok,beredskap,lag,COURSE,CURRENT,LANES,circleAt,heading,degrees} from "./driller-ledelse.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {compassProps,searchProps,shoreProps,teamProps} from "./driller3d-ledelse-scene.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const clamp=v=>Math.min(1,Math.max(0,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/** The keys of the drawn steps, with the camera of each step added to its first key. */
const filmed=(steps,cams)=>steps.map((s,i)=>({see:[],keys:s.keys.map((k,j)=>j?k:{...k,cam:cams[i]})}));
const source=(drill,id="riktig")=>drill.variants?drill.variants.find(v=>v.id===id):drill;
const common={slice:0,ok:0,vent:0,water:0,purge:0};

// ---- Compass ----
const HIGH=-1.45;
const whole=el=>cam("span",0,el,11),close=cam("legs",112,40,3.7);
const courseSteps=filmed(source(kompass).steps,[close,whole(46),whole(50),whole(58),whole(50)]);
const driftSteps=filmed(source(kompass,"strom").steps,[cam("line",0,54,12.4),cam("line",0,62,12.4),cam("line",0,62,12.4),cam("line",0,66,12.4)]);
const compassBase=flow=>({...diver("a",{pitch:6}),...common,go:0,yaw:180,flow,cam:flow?cam("line",0,54,12.4):whole(46),fog:.028});

export const kompass3d={
  id:"kompass",crew:[SUITS[0]],surface:16,
  base:compassBase(0),steps:courseSteps,
  variants:{riktig:{base:compassBase(0),steps:courseSteps},strom:{base:compassBase(1),steps:driftSteps}},
  derive(s){
    const [x,z]=(s.flow?CURRENT:COURSE).at(s.go);
    return {...s,aPos:[x,HIGH,z],aYaw:s.yaw};
  },
  eyes:(s,{d})=>d.from("Bryst",0,-.12,1.5),
  // Both hands hold the compass level, straight ahead.
  own(s,{divers,V}){
    const d=divers[0],turn=d.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn);
    const grip=x=>({w:1,p:d.from("Bryst",x*.085,-.2,.98),fingers:dir(-x*.4,.05,.9),palm:dir(-x,.25,0),elbow:V(x*.9,-.6,-.2).applyQuaternion(d.q),shape:"grep"});
    const centre=d.from("Hofte",0,0,0);
    return {hands:[{L:grip(1),R:grip(-1)}],places:{legs:{p:centre.clone()},span:{p:V(1,-2.1,.3)},line:{p:V(.4,-2.1,-.3)}},
      extra:{compass:d.from("Bryst",0,-.165,1.02),over:V(1,-2.1,0)}};
  },
  views:[{id:"over",name:"Ovenfra",on:"over",az:0,el:80,d:12}],
  fit:()=>null,
  props:compassProps,
  hud:s=>`Kurs ${degrees(heading(s.yaw))}`,
};

// ---- Search ----
const searchCam=el=>cam("span",14,el,10),laneCam=el=>cam("span",0,el,10.6);
// The diver turns at every corner, so in 3D the searching takes a little longer than on the map.
const slower=(steps,moves)=>steps.map((s,i)=>moves[i]?{...s,move:moves[i]}:s);
const circleSteps=slower(filmed(source(sok).steps,[cam("legs",34,36,4.6),searchCam(52),searchCam(56),searchCam(62),searchCam(58)]),{3:13});
const laneSteps=slower(filmed(source(sok,"linje").steps,[laneCam(48),laneCam(56),laneCam(62),laneCam(58)]),{1:14,2:10,3:7});
const searchBase=lanes=>({...diver("a",{pitch:10}),...common,go:0,lanes,cam:lanes?laneCam(48):searchCam(52),fog:.028});

export const sok3d={
  id:"sok",crew:[SUITS[0]],surface:16,
  base:searchBase(0),steps:circleSteps,
  variants:{riktig:{base:searchBase(0),steps:circleSteps},linje:{base:searchBase(1),steps:laneSteps}},
  derive(s){
    let x,z,yaw;
    if(s.lanes){
      [x,z]=LANES.at(s.go);
      // The heading is taken over a stretch of the path, so a corner is a turn and not a jump.
      const [ax,az]=LANES.at(s.go-.8),[bx,bz]=LANES.at(s.go+.8);
      yaw=Math.atan2(bx-ax,bz-az)*180/Math.PI;
      if(s.go<.01)yaw=90;
    }else{
      [x,z]=circleAt(s.go);yaw=-s.go*360;
    }
    return {...s,aPos:[x,-1.5,z],aYaw:yaw};
  },
  eyes:(s,{d})=>d.from("Bryst",0,-1.4,1.4),
  own(s,{divers,V}){
    const d=divers[0],turn=d.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn);
    const places={legs:{p:d.from("Hofte",0,0,0)},span:{p:V(0,-2.3,.2)}};
    // In the circle search the right hand, toward the middle, holds the line.
    const holds={w:s.lanes?0:1,p:d.from("Bryst",-.3,-.14,.72),fingers:dir(0,0,1),palm:dir(1,0,0),elbow:V(-.9,-.6,-.2).applyQuaternion(d.q),shape:"grep"};
    return {hands:[{R:holds}],places,extra:{grip:holds.p,over:V(0,-2.3,0)}};
  },
  views:[{id:"over",name:"Ovenfra",on:"over",az:0,el:80,d:10}],
  // On a narrow screen the whole area is still in the picture.
  fit:([d])=>[d.V(-3.8,-2.5,.5),d.V(3.8,-2.5,.5)],
  props:searchProps,
  hud:()=>"",
};

// ---- The dive leader on shore ----
export const DECK=.32;
// Straight legs for standing on the quay, and the bent ones of a swimmer.
const stand=[.11,-.02,-.45,.12,0,-.87,0,-1,0,0,0,-1,0],swim=[.11,-.01,-.495,.1,.3,-.52,0,.2,-.98,0,.98,.2,0];
const along=(points,t)=>{const x=clamp(t)*(points.length-1),i=Math.min(points.length-2,Math.floor(x));return mix(points[i],points[i+1],x-i)};
// Sitting on a crate, thighs level and feet on the planks.
const sit=[.12,-.42,-.06,.13,-.46,-.47,0,-1,0,0,0,-1,0];
/** Where the standby diver sits (x, z) and which way, in degrees from the reader. */
export const SEAT=[.72,1.02],SEAT_TURN=35*Math.PI/180;
// The standby diver: ready on the quay, over the edge, out toward the bubbles.
const OUT=[[SEAT[0],DECK+.57,SEAT[1]],[.68,.95,.25],[.66,.6,-.45],[.65,-.4,-1.4],[.65,-.4,-2.4],[.62,-.4,-3.5],[.6,-.4,-4.6]];
export const PAR1=[.6,-5.8];
const HOME=[[[3.1,-1.9,-4.2],[2,-.55,-1.6]],[[4.3,-1.9,-4.9],[3,-.55,-2]]];
const shore=cam("station",-8,17,6.3);

export const beredskap3d={
  // The standby diver puts the fins on in the water.
  join:[/^Finne/],
  id:"beredskap",crew:[SUITS[0],SUITS[1],SUITS[1]],surface:0,
  base:{...diver("a",{yaw:180}),...diver("b",{yaw:-35}),...diver("c",{yaw:-35}),...common,aMain:at("hang"),kl:40,look:0,call:0,send:0,o2:0,home:0,cam:shore,fog:.02},
  steps:filmed(beredskap.steps,[shore,cam("span",-6,24,8.2),cam("station",-10,18,6.2),cam("span",14,24,8),cam("station",-16,25,4.6),cam("span",-4,21,8.4)])
    .map((s,i)=>i===3?{...s,move:4.2,keys:[s.keys[0],{...s.keys[1],aMain:at("mouth")}]}:s),
  derive(s){
    const up=smooth(0,.5,s.home),out={...s,aPos:along(OUT,s.send),aYaw:35+145*smooth(0,.3,s.send),aPitch:90+(28-90)*smooth(.15,.55,s.send)};
    ["b","c"].forEach((p,i)=>{
      out[`${p}Pos`]=mix(HOME[i][0],HOME[i][1],s.home);
      out[`${p}Pitch`]=10+62*up;
    });
    return out;
  },
  legs:(s,clock,i)=>{
    if(i)return null;
    const up=mix(sit,stand,smooth(0,.14,s.send)),l=mix(up,swim,smooth(.15,.55,s.send));
    return [l,mirror(l)];
  },
  // Level with the horizon while upright, ahead along the body once swimming.
  eyes:(s,{d,i})=>{const u=i?1:smooth(.15,.55,s.send);return d.from("Bryst",0,-2.4*(1-u)+.05*u,.72*(1-u)+2.5*u)},
  own(s,{divers,V}){
    const d=divers[0],turn=d.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn);
    // Hands resting on the thighs while waiting.
    const hang=x=>({w:1-smooth(0,.34,s.send),p:d.from("Hofte",x*.14,-.27,.06),fingers:dir(-x*.15,-1,-.35),palm:dir(0,0,-1),elbow:dir(x,.5,.1),shape:"apen"});
    const emit=[{id:"par1",p:V(PAR1[0],-1.9,PAR1[1]),rate:34,size:.03,spread:.3,life:6}];
    return {hands:[{L:hang(1),R:hang(-1)}],emit,places:{span:{p:V(.2,.5,-1.2)},station:{p:V(.1,.5,.5)}}};
  },
  props:shoreProps,
  fit:()=>null,
  hud:s=>`Klokka 11:${String(Math.round(s.kl)).padStart(2,"0")}`,
};

// ---- Three divers in a team ----
const MATE={suit:"#1f4f46",panel:"#c9a227",fins:"#d8d0b0"};
const team=cam("mid",-28,20,5.4);
const column=[[-1.3,0,0],[0,0,0],[1.3,0,0]],sharing=[[-.967,0,.03],[.967,0,-.03],[.1,.35,-1.7]];
/** The drawn steps, with the gas share spelled out as the second stages and hands that take part in it. */
function teamSteps(){
  const steps=filmed(lag.steps,[team,cam("mid",-36,18,5),cam("mid",26,14,5),cam("mid",0,18,5.6),team]);
  const [give,back]=[lag.steps[3].keys[0],lag.steps[4].keys[0]];
  steps[3].keys=[{...steps[3].keys[0],...give,share:.45,bR:hand("throat"),slice:1},
    {share:1,bR:hand("rest"),slice:0,aR:hand("main")},
    {aMain:at("out")},
    {aMain:at({out:.35,other:.65}),aR:hand("give"),bMain:at("hang")},
    {aMain:at("other"),aBack:at("mouth")}];
  steps[4].move=3.4;
  steps[4].keys=[{cam:team,aMain:at("out"),aBack:at("reserve")},{aMain:at("mouth"),bMain:at("mouth"),aR:hand("rest")},back];
  return steps;
}
export const lag3d={
  join:[],
  id:"lag",crew:[SUITS[0],SUITS[1],MATE],surface:5,long:0,
  base:{...diver("a"),...diver("b"),...diver("c"),...common,roles:"",valve:0,mask:0,share:0,cam:team,fog:.05},
  steps:teamSteps(),
  derive(s){
    // In the gas share the two turn to face each other, and the third moves back to watch.
    const turned=smooth(0,.45,s.share),out={...s};
    ["a","b","c"].forEach((p,i)=>{
      out[`${p}Pos`]=mix(column[i],sharing[i],turned);
      out[`${p}Yaw`]=[90,-90,0][i]*turned;
      out[`${p}Pitch`]=8+[12,12,0][i]*turned;
      out[`${p}Look`]=i<2?{...look("ahead"),ahead:1-turned,other:turned}:look("ahead");
    });
    out.cR={...hand("rest"),rest:1-s.mask,maskTop:s.mask};
    return out;
  },
  own(s,{divers,V}){
    const d=divers[0],turn=d.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn);
    // Reaching back over the shoulder for the valve.
    const reach={w:s.valve,p:d.from("Bryst",-.15,.17,.68),fingers:dir(.6,.3,-.7),palm:dir(0,-1,0),elbow:dir(-1,0,.5),shape:"grep"};
    const centre=divers.reduce((sum,x)=>sum.add(x.from("Hofte",0,0,.35)),V()).multiplyScalar(1/3);
    return {hands:[{R:s.valve>0?reach:null}],places:{mid:{p:centre}}};
  },
  fit:divers=>divers.flatMap(d=>[d.from("Hode",0,.1,1),d.at("FotV")]),
  props:teamProps,
  hud:()=>"",
};

export const LEDELSE_3D={kompass:kompass3d,sok:sok3d,beredskap:beredskap3d,lag:lag3d};
