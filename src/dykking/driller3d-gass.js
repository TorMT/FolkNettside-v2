// Gas sharing in 3D. Diver a gives, diver b is out of gas. The texts come from driller-gass.js.
import {diver,at,hand,look,cam,SUITS,comma} from "./driller3d-felles.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

// Distance from the middle to each diver's hips: apart at the start, an arm's length when handing over.
const FAR=1.11,NEAR=.967;
const where=d=>({aPos:[-d,0,.03],bPos:[d,0,-.03]});
// Holding each other, the two right shoulders are in line.
const lined=(d,y)=>({aPos:[-d,y,-.11],bPos:[d,y,.11]});
// The camera stands on the side, across the line between them: the faces in profile and no hose in front.
// `see` is what each step is about, and what nothing else may hide.
export const gass3d={
  id:"gassdeling",crew:SUITS,long:0,
  // On a narrow screen the camera goes further round and back, so neither diver is cut at the sides.
  narrowTurn:-32,
  // The signal itself is shown close, also on a narrow screen.
  fitShare:s=>1-(s.slice||0),
  // Two arrowheads and a stroke under the hand show which way it is drawn.
  props(T){
    const group=new T.Group(),material=new T.MeshBasicMaterial({color:"#ffb35c",depthTest:false,transparent:true,toneMapped:false});
    const parts=[new T.CylinderGeometry(.006,.006,.3,8).rotateZ(Math.PI/2),new T.ConeGeometry(.024,.055,16).rotateZ(-Math.PI/2),new T.ConeGeometry(.024,.055,16).rotateZ(Math.PI/2)];
    parts.forEach((g,i)=>{const mesh=new T.Mesh(g,material);mesh.position.x=[0,.17,-.17][i];mesh.renderOrder=7;group.add(mesh)});
    return {group,
      update(pose,s){
        const d=pose.divers[1];
        group.visible=(s.slice||0)>.05;material.opacity=s.slice||0;
        group.position.copy(d.from("Bryst",0,-.215,.71));group.quaternion.copy(d.quat("Bryst"));
      },
      dispose(){parts.forEach(g=>g.dispose());material.dispose()},
    };
  },
  fit:divers=>divers.flatMap(d=>[d.from("Hode",0,.07,.85),d.from("Hofte",0,0,0),d.from("Bryst",0,.3,0),d.at("LeggV"),d.at("LeggH")]),
  base:{...diver("a",{x:-FAR,yaw:90,pitch:20}),...diver("b",{x:FAR,yaw:-90,pitch:20}),aLook:look("other"),bLook:look("other"),
    cam:cam("mid",180,9,2.95),slice:0,ok:0,vent:0,water:0,purge:0},
  steps:[
    {see:["mouth:0","mouth:1"],keys:[{}]},
    {see:["hand:1:R"],keys:[{...where(1.06),bR:hand("throat"),slice:1,cam:cam({bThroat:.85,aMouth:.15},232,-20,1.6)}],move:1.6},
    {see:["valve:0:0"],keys:[
      {...where(NEAR),slice:0,bR:hand("rest"),aR:hand("main"),cam:cam({aMain:.8,bMouth:.2},182,9,1.9)},
      {aMain:at("out")},
      {aMain:at({out:.35,other:.65}),aR:hand("give"),bMain:at("hang"),cam:cam({aMain:.8,bMouth:.2},192,9,1.8)},
    ],move:1.3},
    {see:["valve:0:0"],keys:[{aMain:at("other"),cam:cam("aMain",196,8,1.7)},{bR:hand("their")}],move:1.3},
    {see:["valve:0:1"],keys:[
      {cam:cam({aMouth:.7,bMouth:.3},164,9,2.1)},
      {aR:hand("back")},
      {aR:hand("back"),aBack:at("out")},
      {aBack:at("mouth"),cam:cam({aMouth:.75,bMouth:.25},158,8,1.8)},
    ],move:.95},
    {see:["hand:0:L","hand:1:L","hand:1:R","face:0","face:1"],keys:[
      {aR:hand("rest"),bR:hand("rest"),...lined(NEAR,0),cam:cam("mid",180,16,2.7)},
      {aR:hand("clasp"),bR:hand("clasp")},
      {ok:1,aL:hand("ok"),bL:hand("ok"),cam:cam("mid",180,22,2.6)},
    ],move:1.2,hold:3.4},
    {see:["mouth:0","mouth:1"],keys:[
      {ok:0,aL:hand("infl"),bL:hand("infl"),vent:1,cam:cam("mid",180,4,3.5)},
      {...lined(NEAR,.7)},
      {...lined(NEAR,1.45),cam:cam("mid",172,-7,3.7)},
    ],move:2},
  ],
  hud:s=>`Dybde ${comma(5-s.aPos[1]*.95)} m`,
};
