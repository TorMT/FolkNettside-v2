// Trim and the star and nail drill in 3D: how the shape of the body tips and rolls a diver.
// The texts come from driller-andre.js.
import {diver,hand,cam,SUITS} from "./driller3d-felles.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {mirror} from "./driller3d-spark.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {createArrow,createBend,createDashes,createLabel} from "./driller3d-effekt.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

const DEG=Math.PI/180;
const leg=(knee,ankle,toe,sole)=>[...knee,...ankle,...toe,...sole,0];
const bent=leg([.11,-.01,-.495],[.1,.3,-.52],[0,.2,-.98],[0,.98,.2]);
const long=leg([.1,-.01,-.495],[.085,.02,-.815],[0,.02,-1],[0,1,0]);
const apart=leg([.22,-.01,-.47],[.37,.01,-.735],[.45,0,-.89],[0,1,0]);

/** A hand at a point in the chest's frame. */
const reach=(d,V,side,p,fingers,palm,elbow,w)=>{
  const turn=d.quat("Bryst"),dir=a=>V(...a).applyQuaternion(turn),x=side==="L"?1:-1;
  return {w,p:d.from("Bryst",x*p[0],p[1],p[2]),fingers:dir([x*fingers[0],fingers[1],fingers[2]]),palm:dir([x*palm[0],palm[1],palm[2]]),
    elbow:V(x*elbow[0],elbow[1],elbow[2]).applyQuaternion(d.q),shape:"flat"};
};

// ---- Trim ----
/** Distance between the two points that are drawn, in metres. */
const APART=.82;
/** Where the weight must lie, ahead of the lift, for the diver to rest at this tilt. */
export const balanced=tip=>-APART*Math.tan(tip*DEG);

function trimProps(T){
  const group=new T.Group(),V=T.Vector3;
  const ball=(colour,ring)=>{
    const material=new T.MeshBasicMaterial({color:colour,depthTest:false,transparent:true,toneMapped:false});
    const mesh=new T.Mesh(new T.SphereGeometry(.05,24,16),material);mesh.renderOrder=7;
    const edge=new T.Mesh(new T.TorusGeometry(.066,.009,10,32),new T.MeshBasicMaterial({color:ring,depthTest:false,transparent:true,toneMapped:false}));
    edge.renderOrder=7;mesh.add(edge);group.add(mesh);return mesh;
  };
  const lift=ball("#ffb35c","#ffffff"),weight=ball("#ffffff","#8fc3d8");
  const up=createArrow(T,"#ffb35c",{radius:.014,head:.09}),down=createArrow(T,"#ffffff",{radius:.014,head:.09});
  const plumb=createDashes(T,{over:true,opacity:.85,count:20}),level=createDashes(T,{opacity:.55,count:40});
  const turn=createBend(T,"#ffffff",{radius:.016,head:.11});
  const labels=[createLabel(T,"Oppdrift",{height:.13,colour:"#ffd9ae"}),createLabel(T,"Tyngde",{height:.13})];
  group.add(up.group,down.group,plumb.mesh,level.mesh,turn.group,...labels.map(l=>l.sprite));
  const Y=new V(0,1,0),Z=new V(0,0,1);
  return {group,
    update(pose,s,clock,camera){
      const {lift:b,weight:g,centre}=pose.extra;
      lift.position.copy(b);weight.position.copy(g);
      for(const m of [lift,weight])m.quaternion.copy(camera.quaternion);
      up.update(b,b.clone().addScaledVector(Y,.24));down.update(g,g.clone().addScaledVector(Y,-.24));
      // Straight down from the lift: the weight rests here when the diver is still.
      plumb.update(b,new V(b.x,g.y-.12,b.z));
      level.update(new V(centre.x,centre.y,-1.5),new V(centre.x,centre.y,1.45));
      labels[0].sprite.position.set(b.x,b.y+.34,b.z);labels[1].sprite.position.set(g.x,g.y-.34,g.z);
      // The end that goes down, and which way.
      const off=g.z-b.z,amount=Math.min(1,Math.abs(off)/.12);
      if(off>0)turn.update(centre,Z,Y,1.33,.2,.2-.42*amount);
      else turn.update(centre,Z,Y,1.38,Math.PI-.05,Math.PI-.05+.4*amount);
      if(amount<.2)turn.group.visible=false;
    },
    dispose(){
      for(const m of [lift,weight])m.traverse(o=>{o.geometry.dispose();o.material.dispose()});
      [up,down,plumb,level,turn,...labels].forEach(o=>o.dispose());
    },
  };
}
export const trim3d={
  id:"trim",crew:[SUITS[0]],
  legs:s=>{const l=bent.map((v,i)=>v+(long[i]-v)*s.straight);return [l,mirror(l)]},
  fit:([d])=>[d.from("Hode",0,.1,.9),d.at("FotV"),d.from("Hofte",0,0,-1.25),d.from("Hofte",0,0,1.2)],
  own(s,{divers,V}){
    const d=divers[0];
    const hands={};
    for(const side of ["R","L"]){
      if(s.ahead>.001)hands[side]=reach(d,V,side,[.09,-.09,1.03],[-.1,0,1],[0,-1,0],[.8,-.5,0],s.ahead);
      else if(s.along>.001)hands[side]=reach(d,V,side,[.25,-.07,-.04],[0,0,-1],[-1,0,0],[1,0,-.2],s.along);
    }
    const centre=d.from("Hofte",0,0,0),ahead=d.from("Hofte",0,0,1).sub(centre),over=d.from("Hofte",0,1,0).sub(centre);
    const lift=centre.clone().addScaledVector(ahead,.1).addScaledVector(over,APART*.44);
    const weight=centre.clone().addScaledVector(ahead,.1+s.shift).addScaledVector(over,-APART*.56);
    return {hands:[hands],places:{body:{p:d.from("Hofte",0,0,0).add(V(0,-.02,-.08))}},extra:{lift,weight,centre}};
  },
  props:trimProps,
  views:[{id:"siden",name:"Fra siden",on:"centre",az:-90,el:2,d:3.7},{id:"foran",name:"Skrått foran",on:"centre",az:-45,el:12,d:3.6}],
  base:{...diver("a",{yaw:0,pitch:0}),aR:hand("rest"),aL:hand("rest"),cam:cam("body",-90,2,3.7),slice:0,ok:0,vent:0,water:0,purge:0,
    ahead:0,along:0,straight:0,shift:0,fog:.07},
  steps:[
    {see:[],keys:[{}],move:1},
    {see:[],keys:[{ahead:1,shift:balanced(-10)},{aPitch:-10}],move:1.4},
    {see:[],keys:[{ahead:0},{along:1,shift:balanced(12)},{aPitch:12}],move:1.1},
    {see:[],keys:[{straight:1,shift:balanced(22)},{aPitch:22}],move:1.5},
    {see:[],keys:[{along:0,straight:0,shift:0},{aPitch:0}],move:1.5},
  ],
  hud:s=>Math.abs(s.aPitch)<3?"Vannrett":s.aPitch>0?"Beina synker":"Hodet synker",
};

// ---- Star and nail ----
function rollProps(T){
  const group=new T.Group(),V=T.Vector3;
  const bend=createBend(T,"#ffb35c",{radius:.018,head:.13}),plumb=createDashes(T,{opacity:.5,count:30});
  group.add(bend.group,plumb.mesh);
  const X=new V(1,0,0),Y=new V(0,1,0);
  return {group,
    update(pose,s){
      const {centre}=pose.extra;
      // The tank swings down from the side toward straight under.
      const rolled=s.aRoll-90;
      bend.update(centre,X,Y,.62,Math.PI,Math.PI+Math.max(0,rolled)*DEG*1.15);
      plumb.update(centre.clone().add(new V(-.95,0,0)),centre.clone().add(new V(.95,0,0)));
      plumb.mesh.visible=rolled>6;
    },
    dispose(){bend.dispose();plumb.dispose()},
  };
}
const spread=(s,a,b)=>a.map((v,i)=>v+(b[i]-v)*s);
export const stjerne3d={
  id:"stjerne",crew:[SUITS[0]],
  legs:s=>{
    const open=spread(Math.max(0,s.spread*2-1),long,apart),l=spread(Math.min(1,s.spread*2),long,open);
    const out=spread(s.formed,bent,s.spread>.5?spread((s.spread-.5)*2,long,apart):long);
    return [out,mirror(out)];
  },
  own(s,{divers,V}){
    const d=divers[0],hands={};
    for(const side of ["R","L"]){
      const t=s.spread;
      // Out to the sides for the star, along the body for the nail.
      const out=reach(d,V,side,[.66,-.04,.52],[1,0,.2],[0,-1,0],[0,-1,0],s.formed);
      const by=reach(d,V,side,[.23,-.05,-.04],[0,0,-1],[-1,0,0],[1,0,-.2],s.formed);
      // The hand swings round the shoulder, so the arm stays long on the way.
      const shoulder=d.from("Bryst",side==="L"?.16:-.16,0,.46);
      const a=by.p.clone().sub(shoulder),b=out.p.clone().sub(shoulder),length=a.length()+(b.length()-a.length())*t;
      const p=a.clone().normalize().lerp(b.clone().normalize(),t).normalize().multiplyScalar(length).add(shoulder);
      hands[side]={w:s.formed,p,fingers:by.fingers.lerp(out.fingers,t).normalize(),palm:by.palm.lerp(out.palm,t).normalize(),
        elbow:by.elbow.lerp(out.elbow,t),shape:"flat"};
    }
    const centre=d.from("Hofte",0,0,0);
    return {hands:[hands],places:{body:{p:d.from("Hofte",0,0,-.05)}},extra:{centre}};
  },
  props:rollProps,
  fit:([d])=>[d.from("Hode",0,.1,.9),d.from("Hofte",0,0,-1.3),d.at("HandV"),d.at("HandH")],
  views:[{id:"foran",name:"Forfra",on:"centre",az:90,el:6,d:3.7},{id:"hodet",name:"Fra hodet",on:"centre",az:4,el:8,d:3.2},{id:"over",name:"Ovenfra",on:"centre",az:90,el:80,d:3.7}],
  base:{...diver("a",{yaw:0,pitch:0}),aRoll:0,aR:hand("rest"),aL:hand("rest"),cam:cam("body",52,22,3.4),slice:0,ok:0,vent:0,water:0,purge:0,
    formed:0,spread:.5,fog:.07},
  steps:[
    {see:[],keys:[{aRoll:90,cam:cam("body",52,20,3.4)}],move:2},
    {see:[],keys:[{formed:1,spread:1,cam:cam("body",84,7,3.7)}],move:2},
    {see:[],keys:[{spread:0,cam:cam("body",84,7,3.7)}],move:2.2,hold:2.4},
    {see:[],keys:[{cam:cam("body",6,9,3.1)},{aRoll:158}],move:2.2,hold:2},
    {see:[],keys:[{spread:1},{aRoll:90},{cam:cam("body",70,14,3.7)}],move:1.6},
  ],
  hud:s=>s.aRoll-90>8?"Du ruller mot ryggen":s.formed<.5?"På siden":s.spread>.7?"Bred: stabil":s.spread<.2?"Smal: lett å velte":"På siden",
};
