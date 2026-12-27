// The buddy check, the lift and the tow in 3D. The texts come from driller-redning.js.
import {diver,hand,at,cam,SUITS} from "./driller3d-felles.js";
import {createQuay,legsFor,createLights,createRings,showGear} from "./driller3d-redning-scene.js";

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

export const REDNING_3D={buddysjekk:buddysjekk3d};
