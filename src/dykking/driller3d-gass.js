// Gas sharing in 3D. Diver a gives, diver b is out of gas. The texts come from driller-gass.js.
import {diver,at,hand,look,cam,SUITS,comma} from "./driller3d-felles.js";

// Distance from the middle to each diver's hips: apart at the start, close enough to hand over.
const FAR=1.22,NEAR=.93;
const where=d=>({aPos:[-d,0,.03],bPos:[d,0,-.03]});
// Holding each other, the two right shoulders are in line.
const lined=(d,y)=>({aPos:[-d,y,-.11],bPos:[d,y,.11]});

export const gass3d={
  id:"gassdeling",crew:SUITS,
  base:{...diver("a",{x:-FAR,yaw:90}),...diver("b",{x:FAR,yaw:-90}),aLook:look("other"),bLook:look("other"),
    cam:cam("mid",0,7,3.8),slice:0,ok:0,vent:0,water:0,purge:0},
  steps:[
    {keys:[{}]},
    {keys:[{...where(1.04),bR:hand("throat"),slice:1,cam:cam({bThroat:.75,aMouth:.25},-30,-2,1.9)}],move:1.6},
    {keys:[
      {...where(NEAR),slice:0,bR:hand("rest"),aR:hand("main"),cam:cam({aMouth:.6,bMouth:.4},-4,8,2)},
      {aMain:at("out")},
      {aMain:at({out:.35,other:.65}),aR:hand("give"),bMain:at("hang"),cam:cam({aMouth:.4,bMouth:.6},8,7,1.85)},
    ],move:1.3},
    {keys:[{aMain:at("other"),cam:cam("bMouth",20,6,1.7)},{bR:hand("their")}],move:1.3},
    {keys:[
      {cam:cam({aMouth:.7,bMouth:.3},-18,7,2.1)},
      {aR:hand("back")},
      {aR:hand("back"),aBack:at("out")},
      {aBack:at("mouth")},
    ],move:.95},
    {keys:[
      {aR:hand("rest"),bR:hand("rest"),...lined(NEAR,0),cam:cam("mid",0,14,2.7)},
      {aR:hand("clasp"),bR:hand("clasp")},
      {ok:1,aL:hand("ok"),bL:hand("ok"),cam:cam("mid",-6,19,2.6)},
    ],move:1.2,hold:3.4},
    {keys:[
      {ok:0,aL:hand("infl"),bL:hand("infl"),vent:1,cam:cam("mid",12,2,3.4)},
      {...lined(NEAR,.7)},
      {...lined(NEAR,1.45),cam:cam("mid",18,-7,3.6)},
    ],move:2},
  ],
  hud:s=>`Dybde ${comma(5-s.aPos[1]*.95)} m`,
};
