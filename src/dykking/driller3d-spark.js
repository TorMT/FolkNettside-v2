// The frog kick and the flutter kick in 3D, over a sand bottom. The texts come from driller-andre.js.
import {diver,cam,SUITS} from "./driller3d-felles.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {createWash,createSilt,createDashes,createLabel} from "./driller3d-effekt.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

/** How high the diver's hips are: about half a metre over the bottom. */
const HEIGHT=-1.8;
const HIP=[.08,-.005,-.03],THIGH=.466,SHIN=.321;

// One leg is [knee, ankle, where the fin points, where the sole faces, bend of the blade], written for
// the left leg. The right one is its mirror image.
export const mirror=l=>l.map((v,i)=>i%3===0&&i<12?-v:v);
const leg=(knee,ankle,toe,sole,flex=0)=>[...knee,...ankle,...toe,...sole,flex];
const both=l=>({lL:l,lR:l});
const glide=leg([.1,-.01,-.495],[.07,.02,-.815],[0,.02,-1],[0,1,0]);
// Heels toward the seat, thighs almost still.
const tuck=leg([.17,-.06,-.485],[.14,.25,-.36],[.05,.35,-.94],[0,.94,.35],.05);
// Feet turned out with the toes up: the soles face backward.
const turned=leg([.19,-.07,-.48],[.25,.22,-.36],[.93,.2,-.3],[.05,.5,-.87]);
const swept=leg([.23,-.05,-.485],[.43,.09,-.68],[.6,.05,-.8],[-.55,.4,-.73],-.55);
const joined=leg([.1,-.01,-.495],[.082,.05,-.81],[.015,.03,-1],[-1,.1,.02],-.2);

/** Turns knee and ankle down about the hip, as when the hips are bent. */
export function dropped(l,angle){
  const out=[...l],c=Math.cos(angle),s=Math.sin(angle);
  for(const i of [0,3]){
    const y=l[i+1]-HIP[1],z=l[i+2]-HIP[2];
    out[i+1]=HIP[1]+y*c+z*s;out[i+2]=HIP[2]-y*s+z*c;
  }
  return out;
}

const wake={
  fit:([d])=>[d.from("Hode",0,.1,.86),d.at("FotV"),d.at("FotH")],
  own(s,{divers}){
    const d=divers[0],at=(x,y,z)=>d.from("Hofte",x,y,z);
    const from=at(0,.03,-1.12);
    const back=at(0,0,-1).sub(at(0,0,0)).normalize();
    back.y-=s.down*.85;back.normalize();
    const body=at(0,.05,-.3);
    return {places:{body:{p:body},legs:{p:at(0,.02,-.75)},wake:{p:at(0,-.15,-1.25)}},extra:{from,back,body,wake:at(0,-.1,-1.1)}};
  },
  props(T,{sea}){
    const group=new T.Group(),wash=createWash(T),silt=createSilt(T,sea.floor);
    group.add(wash.mesh,silt.group);
    // How far the glide has carried the diver: a measuring line from where the kick ended.
    const line=createDashes(T,{colour:"#ffffff",radius:.012,opacity:.95,count:40,over:true}),post=createDashes(T,{radius:.012,opacity:.95,count:8,over:true}),label=createLabel(T,"Glid",{height:.17});
    group.add(line.mesh,post.mesh,label.sprite);
    return {group,
      update(pose,s,clock){
        const hips=pose.extra.body.z,start=.65,shown=(s.glide||0)>.05&&hips-start>.1;
        line.mesh.visible=post.mesh.visible=label.sprite.visible=shown;
        if(shown){
          const V=T.Vector3,y=HEIGHT-.42,x=-.3;
          line.update(new V(x,y,start),new V(x,y,hips));post.update(new V(x,y-.12,start),new V(x,y+.12,start));
          label.sprite.position.set(x,y-.17,(start+hips)/2);
        }
        const {from,back}=pose.extra;
        wash.update({from,back,jet:s.jet,drift:s.drift},clock);
        silt.update({x:from.x,z:from.z,amount:s.silt},clock);
      },
      dispose(){[wash,silt,line,post,label].forEach(o=>o.dispose())},
    };
  },
  views:[{id:"siden",name:"Fra siden",on:"body",az:-90,el:3,d:3.4},{id:"bak",name:"Skrått bak",on:"body",az:-148,el:20,d:3.4},{id:"over",name:"Ovenfra",on:"body",az:-90,el:82,d:3.4}],
};

const at=(z,pitch=2)=>({aPos:[0,HEIGHT,z],aPitch:pitch});
const base=(pitch=2)=>({...diver("a",{y:HEIGHT,pitch}),...both(glide),cam:cam("body",-90,6,3.4),
  slice:0,ok:0,vent:0,water:0,purge:0,jet:0,drift:0,down:0,silt:0,behind:0,glide:0,fog:.07});

// ---- Frog kick ----
const froskRight=[
  {see:[],keys:[{...both(glide),...at(0),jet:0,drift:0,silt:0,glide:0,cam:cam("body",-90,6,3.4)}],move:1.2,hold:2.2},
  {see:[],keys:[{...both(tuck),cam:cam("body",-96,9,3.1)}],move:2,hold:1.8},
  {see:[],keys:[{...both(turned),cam:cam("legs",-152,30,2.7)}],move:1.5,hold:2},
  {see:[],keys:[{...both(swept),jet:.8,cam:cam("legs",-90,80,3.7)},{...both(joined),...at(.3),jet:1,drift:.15}],move:1.1,hold:1.4},
  // The long glide: the kick is over and the diver sails on, so the bottom and the weed slide past.
  {see:[],keys:[{...both(glide),...at(1.2),glide:1,drift:.45,cam:cam("body",-90,13,3.9)},{...at(1.9),jet:.65,drift:.8},{...at(2.3),jet:0}],move:1.7,hold:2.4},
];
// The same kick with the hips bent: everything hangs lower and the water goes down.
const low=(l,a=.36)=>both(dropped(l,a));
const froskWrong=[
  {see:[],keys:[{...low(glide),...at(0,11),jet:0,drift:0,silt:0,down:1,cam:cam("body",-90,6,3.4)}],move:1.2,hold:2.4},
  {see:[],keys:[{...both(leg([.19,-.36,-.3],[.15,-.15,-.55],[.05,.2,-.98],[0,.98,.2])),cam:cam("body",-96,8,3.1)}],move:2,hold:1.8},
  {see:[],keys:[{...low(turned),cam:cam("legs",-140,24,2.8)}],move:1.5,hold:2},
  {see:[],keys:[{...low(swept,.5),jet:.9,silt:.35,cam:cam("body",-100,9,3.5)},{...low(joined,.55),...at(.25,12),jet:1,silt:.8}],move:1.1,hold:1.6},
  {see:[],keys:[{...low(glide),...at(.5,11),jet:.3,drift:.5,silt:.9,cam:cam("wake",-122,15,4)},{jet:0,silt:1.05}],move:1.3,hold:3},
];

export const frosk3d={
  id:"frosk",crew:[SUITS[0]],...wake,
  legs:s=>[s.lL,mirror(s.lR)],
  variants:{riktig:{base:base(2),steps:froskRight},feil:{base:{...base(11),...low(glide),down:1},steps:froskWrong}},
  base:base(2),steps:froskRight,
  hud:s=>s.silt>.3?"Slam virvles opp":"Klar bunn",
};

// ---- Flutter kick ----
/** One leg at a phase of the kick. `hip` 0 kicks from the knee, 1 from the hip with a stiff ankle. */
export function flutterLeg(phase,amp,hip,full=0){
  if(full>.5){
    // From the hip with a nearly straight leg: knee, ankle and blade each trail the thigh a little.
    const down=Math.cos(phase),thigh=.02+.12*Math.sin(phase)*amp,shin=thigh+.05+.045*(1-down)*amp,foot=shin-.11*down*amp;
    const knee=[.09,HIP[1]+Math.sin(thigh)*THIGH,HIP[2]-Math.cos(thigh)*THIGH];
    const ankle=[.085,knee[1]+Math.sin(shin)*SHIN,knee[2]-Math.cos(shin)*SHIN];
    return leg(knee,ankle,[0,Math.sin(foot),-Math.cos(foot)],[0,Math.cos(foot),Math.sin(foot)],-.55*Math.cos(phase-.3)*amp);
  }
  const mix=(a,b)=>a+(b-a)*hip;
  // Angles are from straight back, positive upward.
  const thigh=mix(.02+.1*Math.sin(phase)*amp,-.12+.42*Math.sin(phase)*amp);
  const shin=thigh+mix(.16+.3*(1+Math.cos(phase+1))*amp,.18);
  const foot=mix((thigh+shin)/2,shin-.95);
  const knee=[.09,HIP[1]+Math.sin(thigh)*THIGH,HIP[2]-Math.cos(thigh)*THIGH];
  const ankle=[.085,knee[1]+Math.sin(shin)*SHIN,knee[2]-Math.cos(shin)*SHIN];
  return leg(knee,ankle,[0,Math.sin(foot),-Math.cos(foot)],[0,Math.cos(foot),Math.sin(foot)],-.42*Math.cos(phase-.4)*amp*mix(1,.35));
}
const flutterRight=[
  {see:[],keys:[{...at(0),amp:0,behind:0,jet:0,cam:cam("body",-90,5,3.4)}],move:1.2,hold:2.4},
  {see:[],keys:[{amp:1,jet:.8},{...at(.35),cam:cam("body",-98,6,3.3)}],move:1.2,hold:4},
  {see:[],keys:[{amp:.85,cam:cam("legs",-90,4,2.4)},{...at(.6)}],move:1.2,hold:4},
  {see:[],keys:[{amp:.15,jet:.2,behind:1,cam:cam("wake",-126,17,4)},{amp:0,jet:0}],move:1.4,hold:4},
];
const flutterFull=[
  {see:[],keys:[{...at(0),amp:0,behind:0,jet:0,cam:cam("body",-90,3,3.5)}],move:1.2,hold:2.4},
  {see:[],keys:[{amp:1,jet:.8},{...at(.4),cam:cam("body",-90,3,3.4)}],move:1.2,hold:5},
  {see:[],keys:[{cam:cam("legs",-90,3,2.7)},{...at(.7)}],move:1.2,hold:5},
  {see:[],keys:[{amp:.3,jet:.4,behind:1,cam:cam("wake",-122,14,4.1)}],move:1.4,hold:4},
];
const flutterWrong=[
  {see:[],keys:[{...at(0,11),amp:0,behind:0,jet:0,silt:0,down:1,cam:cam("body",-90,6,3.4)}],move:1.2,hold:2.4},
  {see:[],keys:[{amp:1,jet:.9},{silt:.55,cam:cam("body",-98,7,3.5)}],move:1.3,hold:4},
  {see:[],keys:[{silt:.75,cam:cam("legs",-90,5,2.8)},{silt:.85,...at(.3,12)}],move:1.2,hold:4},
  {see:[],keys:[{amp:.2,jet:0,behind:1,silt:1.05,cam:cam("wake",-122,16,4.2)},{amp:0}],move:1.4,hold:4},
];
export const flutter3d={
  id:"flutter",crew:[SUITS[0]],...wake,
  legs:(s,clock)=>{
    const phase=clock*Math.PI*2/1.6+1.3;
    return [flutterLeg(phase,s.amp,s.hip,s.full),mirror(flutterLeg(phase+Math.PI,s.amp,s.hip,s.full))];
  },
  eyes:(s,{d,ahead})=>ahead.lerp(d.from("Bryst",1.2,-.45,.35),s.behind),
  variants:{riktig:{base:{...base(2),amp:0,hip:0,full:1},steps:flutterFull},bunn:{base:{...base(2),amp:0,hip:0,full:0},steps:flutterRight},
    feil:{base:{...base(11),amp:0,hip:1,full:0,down:1},steps:flutterWrong}},
  base:{...base(2),amp:0,hip:0,full:1},steps:flutterFull,
  hud:s=>s.silt>.3?"Slam virvles opp":"Klar bunn",
};
