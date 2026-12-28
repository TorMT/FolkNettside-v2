// The buddy check, the lift and the tow in 3D. The texts come from driller-redning.js.
import {diver,hand,at,cam,SUITS,comma} from "./driller3d-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createQuay,legsFor,limpLegs,createLights,createRings,showGear,createManikin,createOxygen} from "./driller3d-redning-scene.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createArrow,createMarks,createLabel} from "./driller3d-effekt.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

/** Bends neck and head toward the belly after the pose is set, and keeps the mouth with them. */
function nod(d,V,spot,angle){
  const X=V(1,0,0),q=d.group.quaternion.clone();
  d.bones.Hals.quaternion.premultiply(q.clone().setFromAxisAngle(X,angle*.4));
  d.bones.Hode.quaternion.premultiply(q.clone().setFromAxisAngle(X,angle*.6));
  d.group.updateMatrixWorld(true);
  spot.mouth.p.copy(d.at("Feste munn"));spot.mouth.q.copy(d.quat("Hode"));
  spot.out.p.set(-.015,-.035,.15).applyQuaternion(spot.mouth.q).add(spot.mouth.p);
}

// ---- Buddy check ----
const DECK=.32,HIPS=DECK+.99,APART=.47;
const NAMES=["Vest","Vekter","Spenner","Gass","Reserve","Klare"];
const PARTS={vest:["Vinge","Inflator","Inflatorknapp","Utventil"],weights:["Vektlommer","Vekthandtak"],
  straps:["Stropper","Spenner"],gas:["Flaske","Forstetrinn","Computer","Computerskjerm"]};

/**
 * Where the hands are for each part, in the model frame of the diver: [x, y, z] with the belly toward -y
 * and the head toward +z, and how the fingers and the palm point. V is the left hand, H the right.
 */
const TOUCH={
  idle:{V:[[.3,-.03,-.06],[0,0,-1],[-1,0,0]],H:[[-.3,-.03,-.06],[0,0,-1],[1,0,0]]},
  vest:{V:[[.14,-.21,.4],[-.4,0,.9],[-1,0,0]],H:[[-.23,-.14,.3],[.3,.3,.9],[1,0,0]]},
  weights:{V:[[.24,-.09,.08],[-.2,-.5,-.8],[-1,0,0]],H:[[-.24,-.09,.08],[.2,-.5,-.8],[1,0,0]]},
  straps:{V:[[.1,-.18,.42],[-.8,0,.5],[0,1,0]],H:[[-.1,-.18,.3],[.8,0,.5],[0,1,0]]},
  // The left wrist is turned up to be read; the right hand points at it.
  gas:{V:[[.1,-.3,.5],[-.9,-.2,.3],[0,1,.2]],H:[[-.03,-.33,.44],[.9,.2,.25],[0,1,0]]},
  ok:{V:[[.3,-.03,-.06],[0,0,-1],[-1,0,0]],H:[[-.2,-.33,.55],[0,-.2,1],[0,-1,0]]},
};

export const buddysjekk3d={
  id:"buddysjekk",crew:SUITS,surface:0,mainHose:1.3,reserveHose:.9,
  lift:()=>HIPS,
  legs:()=>legsFor(88),
  eyes:(s,{d,V})=>{
    // Each looks at the part on the other.
    const z=[.45,.08,.35,.5,.4,.75][Math.round(s.part)],other=Math.sign(-d.group.position.x);
    return V(-d.group.position.x*.7,HIPS+z-.06,d.group.position.z+.08*other);
  },
  own(s,{divers,V,spots}){
    // The head of the model looks along the body, as in trim; standing it must be bent down to look ahead.
    divers.forEach((d,i)=>nod(d,V,spots[i],.5));
    const hands=divers.map(d=>{
      const out={},dir=a=>V(...a).applyQuaternion(d.quat("Bryst"));
      for(const [key,side] of [["R","H"],["L","V"]]){
        const p=V(),fingers=V(),palm=V();let sum=0;
        const add=(name,w)=>{
          if(!(w>0))return;
          const [at,f,m]=TOUCH[name][side];
          sum+=w;p.addScaledVector(d.from("Bryst",...at),w);fingers.addScaledVector(dir(f),w);palm.addScaledVector(dir(m),w);
        };
        for(const name of ["vest","weights","straps","gas","ok"])add(name,s[name]);
        add("idle",Math.max(0,1-sum));
        // The reserve is held with the ordinary grip on the second stage, so only the other hand is set here.
        out[key]=key==="R"&&s.reserve>0?{w:1-s.reserve,p:p.multiplyScalar(1/sum),fingers:fingers.normalize(),palm:palm.normalize(),shape:"apen"}
          :{w:1,p:p.multiplyScalar(1/sum),fingers:fingers.normalize(),palm:palm.normalize(),elbow:V(key==="R"?-1:1,-.3,-.3).applyQuaternion(d.q),
            shape:key==="R"&&s.ok>.5?"ok":key==="R"&&s.gas>.5?"peker":s.weights>.5||s.straps>.5?"grep":"apen"};
      }
      return out;
    });
    // While the breathing is tried, the reserve is at the mouth and the other one waits on the chest.
    return {hands,places:{
      mid:{p:V(0,HIPS+.3,0)},chest:{p:V(0,HIPS+.36,.05)},body:{p:V(0,HIPS+.08,.05)},
      station:{p:V(0,HIPS+.12,0)},face:{p:V(0,HIPS+.62,0)},line:{p:V(0,HIPS+.45,.05)},
    }};
  },
  fit:divers=>divers.flatMap(d=>[d.from("Hofte",0,0,0),d.from("Bryst",0,.3,.4),d.from("Hode",0,.08,.9)]),
  fitShare:s=>s.wide,
  after(pose){for(const d of pose.divers)showGear(d,false,/^Finne/)},
  props(T,{sea,cast}){
    const group=new T.Group(),quay=createQuay(T,sea,{x0:-1.6,x1:1.6,top:DECK,z0:-.9,z1:.75});
    group.add(quay.group);
    const lights=cast.divers.map(d=>createLights(T,d,{...PARTS,reserve:[d.valves[1]]}));
    // The reserve and the computer are too small for a glow to be noticed.
    const rings=createRings(T,2,.075);
    group.add(rings.group);
    return {group,
      update(pose,s,clock,camera){
        lights.forEach(l=>l.set(s,clock));
        const reserve=s.reserve>=s.gas;
        rings.set(cast.divers.map((d,i)=>reserve?d.valves[1].position.clone().add(new T.Vector3(0,0,.045).applyQuaternion(d.valves[1].quaternion))
          :d.from("UnderarmV",.18,0,.845)),reserve?s.reserve:s.gas,camera,clock);
      },
      dispose(){quay.dispose();rings.dispose()},
    };
  },
  base:{...diver("a",{x:-APART,yaw:52,pitch:88}),...diver("b",{x:APART,yaw:-52,pitch:88}),
    cam:cam("station",0,7,3.6),slice:0,ok:0,vent:0,water:0,purge:0,fog:0,wide:1,part:0,vest:0,weights:0,straps:0,gas:0,reserve:0},
  steps:[
    {see:[],keys:[{vest:1,wide:.4,cam:cam("chest",0,8,2.3)}],move:1.6},
    {see:[],keys:[{vest:0,weights:1,part:1,cam:cam("body",0,5,2.1)}],move:1.5},
    {see:[],keys:[{weights:0,straps:1,part:2,cam:cam("chest",-10,6,2.1)}],move:1.5},
    {see:[],keys:[{straps:0,gas:1,part:3,wide:.5,cam:cam("chest",12,24,2.4)}],move:1.5},
    // Breathe from it, then hold it up so the other one sees where it sits.
    {see:[],keys:[{gas:0,reserve:1,part:4,aR:hand("back"),bR:hand("back"),aMain:at("reserve"),bMain:at("reserve"),cam:cam("line",0,8,1.9)},
      {aBack:at("mouth"),bBack:at("mouth")},{},{aBack:at("out"),bBack:at("out")}],move:1.1},
    {see:[],keys:[{aBack:at("reserve"),bBack:at("reserve")},
      {reserve:0,aR:hand("rest"),bR:hand("rest"),ok:1,part:5,wide:1,aMain:at("mouth"),bMain:at("mouth"),cam:cam("station",0,8,3.4)}],move:1.2},
  ],
  hud:s=>NAMES[Math.round(s.part)],
};

// ---- Lifting an unconscious diver ----
// One unit of depth on the screen is 0.9 m of water, so six metres fit above the bottom.
const SURFACE=3.4,hipsAt=depth=>SURFACE-.55-depth*.9;

export const loft3d={
  id:"loft",crew:SUITS,surface:SURFACE,mainHose:1.44,reserveHose:.9,
  // Both wings full at the top lifts them a little higher out of the water.
  lift:s=>hipsAt(s.depth)+.22*s.wave,
  legs:(s,clock,i)=>i?limpLegs(s.bPitch,s.up):undefined,
  eyes:(s,{d,V})=>{
    // The one who is out looks at nothing; the rescuer watches the face.
    // The suit tells the two apart, from the very first frame.
    if(`#${d.meshes.Drakt[0].material.color.getHexString()}`===SUITS[1].suit)return V(d.group.position.x+2,d.group.position.y+.6,d.group.position.z);
    return V(s.bPos[0]+.15,hipsAt(s.depth)+s.bPos[1]+.1+.55*s.up,s.bPos[2]);
  },
  own(s,{divers,V,spots,clock}){
    const [a,b]=divers;
    // The head falls forward and to the side, and sways slowly with the water.
    nod(b,V,spots[1],.35+.6*s.up-.5*s.airway);
    const fwd=V(1,0,0),sway=k=>Math.sin(clock*.9+k)*.025;
    const limp={};
    for(const [key,side,x] of [["R","H",1],["L","V",-1]]){
      const from=b.from("Bryst",-x*.16,.01,.47);
      const p=from.clone().addScaledVector(fwd,.38+(.2-.38)*s.up+sway(x)).add(V(0,-.16+(-.47+.16)*s.up+sway(x+2),x*(.16-.02*s.up)));
      const fingers=V(.9-.7*s.up,-.3-.6*s.up,0).normalize();
      limp[key]={w:1,p,fingers,palm:V(-.2*s.up,-1+s.up,-x*s.up).normalize(),elbow:V(-.3,-.4,x),shape:"apen"};
    }
    const dir=(d,x,y,z)=>V(x,y,z).applyQuaternion(d.quat("Bryst"));
    const mouth=spots[1].mouth.p;
    // The rescuer's hands: a touch on the shoulder, then the mouthpiece and the inflator of the one who is out.
    const shoulder=b.from("Bryst",-.17,.03,.46).add(V(0,.03+Math.max(0,Math.sin(clock*5))*.02*s.tap,0));
    const hold=mouth.clone().add(V(.035,-.06,.09));
    const theirs=b.from("Bryst",.15,-.13,.42),mine=a.from("Bryst",.15,-.14,.45);
    const raised=a.from("Bryst",.24,-.06,.68).add(V(0,.22,0));
    const blend=(list)=>{
      const p=V();let sum=0;
      for(const [w,q] of list)if(w>0){p.addScaledVector(q,w);sum+=w}
      return {p:p.multiplyScalar(1/(sum||1)),sum};
    };
    const right=blend([[s.tap,shoulder],[s.grip,hold]]);
    const left=blend([[s.grip*(1-s.dump)*(1-s.wave),theirs],[s.dump,raised],[s.wave,a.from("Bryst",.3,-.05,.6).add(V(.1,.5,.1))],[s.tap*(1-s.grip),mine]]);
    const hands={};
    if(right.sum>0)hands.R={w:Math.min(1,right.sum),p:right.p,fingers:V(.95,.1,-.3).lerp(dir(a,.2,-.3,1),s.tap).normalize(),
      palm:V(0,.35,-1).lerp(V(0,-1,0),s.tap).normalize(),elbow:V(-.3,-.5,1),shape:"grep"};
    if(left.sum>0)hands.L={w:Math.min(1,left.sum),p:left.p,fingers:dir(a,-.3,-.3,.9),palm:dir(a,-1,0,0),elbow:V(-.2,-.4,-1),shape:s.wave>.5?"apen":"grep"};
    const chests=a.from("Bryst",0,-.05,.4).add(b.from("Bryst",0,-.05,.4)).multiplyScalar(.5);
    const emit=[];
    if(s.dump>.85)emit.push({id:"dump",p:raised.clone().add(V(0,.06,0)),rate:55,size:.015,spread:.025});
    if(s.let>.5)emit.push({id:"let",p:theirs.clone().add(V(0,.07,0)),rate:40,size:.014,spread:.02});
    return {hands:[hands,limp],emit,places:{
      body:{p:chests.clone().add(V(0,.06,0))},face:{p:mouth.clone().add(V(-.05,0,0))},chest:{p:b.from("Bryst",0,0,.5)},
    },extra:{chests,mouth:mouth.clone(),head:a.from("Hode",0,.1,.8),hips:b.at("Hofte")}};
  },
  fit:divers=>divers.flatMap(d=>[d.from("Hode",0,.08,.9),d.from("Hofte",0,0,0),d.at("FotV")]),
  fitShare:s=>s.wide,
  props(T,{cast}){
    const group=new T.Group(),V=T.Vector3;
    const marks=createMarks(T,[1,2,3,4,5,6].map(m=>({text:`${m} m`,y:hipsAt(m),x:1.05,z:-.5,dx:.12,dz:0})));
    const arrow=createArrow(T,"#ffffff",{radius:.018,head:.12});
    const shout=createLabel(T,"Hjelp! Ring 113",{height:.15});
    const rings=createRings(T,1,.1);
    group.add(marks.group,arrow.group,shout.sprite,rings.group);
    // Orange is air: the wing that holds it glows.
    const own=createLights(T,cast.divers[0],{wing:["Vinge"]}),theirs=createLights(T,cast.divers[1],{wing:["Vinge"]});
    return {group,
      update(pose,s,clock,camera){
        own.set({wing:s.mine},clock);theirs.set({wing:s.vest},clock);
        const {hips,head,mouth}=pose.extra,length=s.fart/8*.6;
        marks.keepIn(camera);
        arrow.update(hips.clone().add(new V(-.55,-.15,.1)),hips.clone().add(new V(-.55,-.15+length,.1)));
        shout.sprite.visible=s.wave>.5;shout.sprite.position.copy(head).add(new V(0,.3,0));
        // What the hand is doing just now.
        rings.set([mouth],s.mark,camera,clock);
      },
      dispose(){[marks,arrow,shout,rings,own,theirs].forEach(o=>o.dispose?.())},
    };
  },
  base:{...diver("a",{x:-1.5,y:1,z:.5,yaw:90,pitch:5}),...diver("b",{x:0,y:.14,yaw:90,pitch:0}),
    cam:cam("body",8,10,3.9),slice:0,ok:0,vent:0,water:0,purge:0,fog:.05,wide:1,
    depth:6,fart:0,up:0,airway:0,tap:0,grip:0,dump:0,let:0,wave:0,mine:0,vest:0,mark:0},
  steps:[
    {see:[],keys:[{aPos:[-.8,.75,.45],aPitch:12},{aPos:[-.45,.42,.34],aPitch:22,aYaw:80,cam:cam("body",4,12,3.1)}],move:1.6},
    {see:[],keys:[{aPos:[-.28,.36,.36],tap:1,cam:cam("chest",12,14,2.9),wide:.6},{}],move:1.3},
    {see:[],keys:[{tap:0,aPos:[-.6,.5,.34],bPos:[0,.1,0],bPitch:50,up:.6,aPitch:45},
      {grip:1,aPos:[-.43,.1,.2],bPos:[0,0,0],bPitch:78,up:1,aPitch:76,aYaw:82,mark:1,cam:cam("face",24,6,2.1)}],move:1.5},
    {see:[],keys:[{mark:0,vest:.6,cam:cam("body",20,4,3.2),wide:1},{vest:.8,depth:5.2,fart:6},{depth:4.6}],move:1.3},
    {see:[],keys:[{dump:1,cam:cam("body",2,6,3.2)},{depth:4,mine:0}],move:1.6},
    {see:[],keys:[{dump:0,vest:1},{let:1,vest:.7,depth:2.5,fart:8,cam:cam("body",24,4,3.2)},{vest:.55,depth:1,fart:6}],move:1.7},
    {see:[],keys:[{let:0,depth:0,fart:0,cam:cam("body",28,9,3.4)},{vest:1,mine:1,wave:1,aMain:at("out"),cam:cam("body",30,12,3.6)}],move:1.8},
  ],
  hud:s=>`Dybde ${comma(s.depth)} m${s.fart>.5?` · opp ${Math.round(s.fart)} m i minuttet`:""}`,
};

// ---- Tow, landing, resuscitation on a manikin and oxygen ----
// The water surface is at 0 and the quay reaches in from +X.
const QUAY=.3,EDGE=1.55,DOLL=2.55;
const RATE=110;

export const slep3d={
  id:"slep",crew:SUITS,surface:-.15,mainHose:1.55,reserveHose:.78,
  legs:(s,clock,i)=>i?limpLegs(s.bPitch,0):s.kneel>.5?legsFor(s.aPitch,1):undefined,
  eyes:(s,{d,V})=>{
    // The one who is out faces the sky.
    if(`#${d.meshes.Drakt[0].material.color.getHexString()}`===SUITS[1].suit)return V(d.group.position.x+.6,9,0);
    // Straight ahead in the helper's own frame, only higher or lower: a target off to the side or behind
    // would snap the head round, and jerk the hose at the mouth.
    return d.from("Bryst",0,-.45-.3*Math.min(1,s.press+s.o2)+.75*s.call,1.25);
  },
  own(s,{divers,V,spots,clock}){
    const [a,b]=divers;
    nod(b,V,spots[1],.25-.45*s.airway);
    nod(a,V,spots[0],.3*s.kneel+.35*s.breaths);
    const dirA=(x,y,z)=>V(x,y,z).applyQuaternion(a.quat("Bryst"));
    const sum=list=>{const p=V();let total=0;for(const [w,q] of list)if(w>0){p.addScaledVector(q,w);total+=w}return {p:p.multiplyScalar(1/(total||1)),total}};
    // The arms of the one who is out float beside the body.
    const limp={};
    for(const [key,side,x] of [["R","H",1],["L","V",-1]]){
      const from=b.from("Bryst",-x*.16,.01,.47);
      limp[key]={w:1,p:from.clone().add(V(-.4,-.12,x*.26+Math.sin(clock*.9+x)*.02)),fingers:V(-1,-.1,x*.3).normalize(),palm:V(0,1,0),
        elbow:V(0,-.5,x),shape:"apen"};
    }
    // Where the helper's hands go: under the head and on the chin in the water, on the chest or the face of the manikin.
    const head=b.from("Hode",0,.07,.7),chin=spots[1].mouth.p.clone().add(V(-.07,.01,0));
    const shoulder=side=>b.from("Bryst",side*.16,.02,.5);
    const press=s.press>.5?Math.max(0,Math.sin(clock*Math.PI*2*RATE/60)):0;
    const chest=V(DOLL+.1,QUAY+.235-press*.055,0);
    const brow=V(DOLL+.5,QUAY+.24,-.02),jaw=V(DOLL+.37,QUAY+.225,-.03),mask=V(DOLL+.42,QUAY+.29,-.04);
    const hands={};
    const both=(key,side,water,pressAt,breathAt,oxygenAt,shout)=>{
      const tow=Math.max(0,1-s.call-s.airway-s.lift-s.land);
      const {p,total}=sum([[tow,shoulder(side)],[s.airway*(1-s.call),water],[s.lift,shoulder(side)],[s.call*(1-s.land),shout],
        [s.press,pressAt],[s.breaths,breathAt],[s.o2,oxygenAt]]);
      if(total<=0)return;
      const down=s.press>.5,waving=s.call>.5&&s.land<.5&&side>0;
      hands[key]={w:Math.min(1,total),p,
        fingers:waving?V(0,1,0):down?V(side*.9,-.1,.45).normalize():s.land>.5?V(-side*.5,-.3,.8).normalize():dirA(side*.3,-.3,.9).normalize(),
        palm:waving?V(-1,0,0):down?V(0,-1,0):s.land>.5?V(side*.3,-1,0).normalize():dirA(side,0,0),elbow:V(side<0?-1:1,down?.2:-.4,-.2).applyQuaternion(a.q),
        shape:waving||s.land>.5?"flat":"grep"};
    };
    // R is the right hand of the helper, on model -x.
    // The left hand waves with the shout.
    both("R",-1,chin,chest,jaw,mask,a.from("Bryst",-.2,-.2,.5));
    both("L",1,head,chest.clone().add(V(0,.035,0)),brow,brow,a.from("Bryst",.28,-.05,.55).add(V(Math.sin(clock*6)*.12,.55,0)));
    const chests=a.from("Bryst",0,0,.4).add(b.from("Bryst",0,0,.4)).multiplyScalar(.5);
    const beat=Math.floor(clock*RATE/60)%30+1,puff=Math.floor(clock/1.6)%5+1;
    return {hands:[hands,limp],places:{
      body:{p:chests.clone().setY(.1)},face:{p:b.from("Hode",0,0,.75).add(V(.05,.05,0))},
      station:{p:V(DOLL+.1,QUAY+.4,-.1)},line:{p:V(DOLL+.3,QUAY+.34,-.15)},legs:{p:V(EDGE+.35,QUAY+.2,0)},
    },extra:{beat,puff,rise:s.breaths>.5?Math.max(0,Math.sin(clock*Math.PI*2/1.6)):0,press,chin:spots[1].mouth.p.clone().add(V(-.07,.02,0)),top:a.from("Hode",0,.1,.8)}};
  },
  fit:divers=>divers.flatMap(d=>[d.from("Hode",0,.08,.9),d.from("Hofte",0,0,-.6)]),
  fitShare:s=>s.wide,
  after(pose,s){
    const [a,b]=pose.divers,land=s.land>.5;
    showGear(a,!land);
    showGear(b,s.mask>.5,/^Mask/);
    b.group.visible=!land;
    pose.valves.forEach((list,i)=>list.forEach(v=>{v.visible=!land}));
    if(land)pose.hoses=[];
  },
  props(T,{sea,cast}){
    const group=new T.Group(),V=T.Vector3;
    const quay=createQuay(T,sea,{x0:EDGE,x1:4.6,top:QUAY});
    const doll=createManikin(T,sea);doll.group.position.set(DOLL,QUAY,0);
    const oxygen=createOxygen(T,sea,new V(DOLL+.95,QUAY,-.15),new V(DOLL+.42,QUAY+.235,0));
    const call=createLabel(T,"Ring 113",{height:.16}),name=createLabel(T,"Øvingsdukke",{height:.085});
    name.sprite.position.set(DOLL-.1,QUAY+.04,.45);
    const way=createArrow(T,"#ffffff",{radius:.022,head:.16}),rings=createRings(T,1,.11);
    // Orange is air: both wings glow while they are filled.
    const wings=cast.divers.map(d=>createLights(T,d,{wing:["Vinge"]}));
    group.add(quay.group,doll.group,oxygen.group,call.sprite,name.sprite,way.group,rings.group);
    return {group,ready:doll.ready,
      update(pose,s,clock,camera){
        wings.forEach(w=>w.set({wing:s.air},clock));
        way.group.visible=s.tow>.5;
        way.update(new V(-.1,.45,.1),new V(-.1+.95*s.tow+.001,.45,.1));
        rings.set([pose.extra.chin],Math.min(1,s.airway*2),camera,clock);
        const land=s.land>.5;
        doll.group.visible=name.sprite.visible=land;oxygen.group.visible=s.o2>.5;
        doll.set(pose.extra.press,pose.extra.rise);
        call.sprite.visible=s.call>.5;call.sprite.position.copy(pose.extra.top).add(new V(0,.62,0));
      },
      dispose(){[quay,doll,oxygen,call,name,way,rings].forEach(o=>o.dispose())},
    };
  },
  base:{...diver("a",{x:.48,y:-.3,yaw:-90,pitch:48}),...diver("b",{x:-.75,y:.02,yaw:90,pitch:6}),bRoll:180,
    cam:cam("body",12,30,3.4),slice:0,ok:0,vent:0,water:0,purge:0,fog:0,wide:1,
    mask:1,air:0,tow:0,call:0,airway:0,lift:0,land:0,kneel:0,breaths:0,press:0,o2:0},
  steps:[
    {see:[],keys:[{air:1}],move:1},
    {see:[],keys:[{air:0,call:1,aMain:at("out"),cam:cam("body",8,22,3.7)},{}],move:1.1},
    {see:[],keys:[{call:0,airway:.3,mask:0,bMain:at("hang"),aPos:[.66,-.46,0],aPitch:70,cam:cam("face",-20,56,1.8)},{airway:1}],move:1.2},
    {see:[],keys:[{airway:0,tow:1,aPos:[.48,-.3,0],aPitch:48,cam:cam("body",4,28,3.7)},{aPos:[1.45,-.3,0],bPos:[.22,.02,0]}],move:2},
    {see:[],keys:[{tow:0,lift:.5,aPos:[2.45,QUAY+.5,0],aPitch:62,kneel:1,aMain:at("away"),cam:cam("legs",14,22,3.4)},
      {lift:1,bPos:[1.55,QUAY+.14,0],bPitch:0}],move:1.6},
    {see:[],keys:[{lift:0,land:1,breaths:1,aPos:[DOLL+.42,QUAY+.5,-.72],aYaw:0,aPitch:-8,aMain:at("out"),cam:cam("line",52,20,2.4),wide:.6},{}],move:1.3,hold:6},
    {see:[],keys:[{breaths:0,press:1,aPos:[DOLL+.1,QUAY+.47,-.42],aPitch:52,cam:cam("station",62,16,2.6)},{}],move:1.1,hold:8},
    {see:[],keys:[{press:0,o2:1,aPos:[DOLL+.36,QUAY+.47,-.62],aPitch:34,cam:cam("station",28,28,2.8),wide:1},{}],move:1.1,hold:8},
  ],
  hud:(s,{extra})=>s.press>.5?`Kompresjon ${extra.beat} av 30 · ${RATE} i minuttet`:s.breaths>.5?`Innblåsning ${extra.puff} av 5`:s.o2>.5?"Oksygen tilkoblet":s.call>.5?"Varsle 113":"",
};

export const REDNING_3D={buddysjekk:buddysjekk3d,loft:loft3d,slep:slep3d};
