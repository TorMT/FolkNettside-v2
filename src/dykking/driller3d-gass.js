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
    cam:cam("mid",0,7,4.1),slice:0,ok:0,vent:0,water:0,purge:0},
  steps:[
    {keys:[{}]},
    {keys:[{...where(NEAR),bR:hand("throat"),slice:1,cam:cam("bThroat",-48,6,1.45)}],move:1.6},
    {keys:[
      {slice:0,bR:hand("rest"),aR:hand("main"),cam:cam({aMouth:.6,bMouth:.4},-8,9,1.6)},
      {aMain:at("out")},
      {aMain:at({out:.35,other:.65}),aR:hand("give"),bMain:at("hang"),cam:cam({aMouth:.35,bMouth:.65},14,10,1.45)},
    ],move:1.3},
    {keys:[{aMain:at("other"),cam:cam("bMouth",36,9,1.25)},{bR:hand("their")}],move:1.3},
    {keys:[
      {cam:cam({aMouth:.7,bMouth:.3},-30,8,1.7)},
      {aR:hand("back")},
      {aR:hand("back"),aBack:at("out")},
      {aBack:at("mouth")},
    ],move:.95},
    {keys:[
      {aR:hand("rest"),bR:hand("rest"),...lined(NEAR,0),cam:cam("mid",0,16,2.4)},
      {aR:hand("clasp"),bR:hand("clasp")},
      {ok:1,aL:hand("ok"),bL:hand("ok"),cam:cam("mid",-4,20,2.35)},
    ],move:1.2,hold:3.4},
    {keys:[
      {ok:0,aL:hand("infl"),bL:hand("infl"),vent:1,cam:cam("mid",12,2,3.1)},
      {...lined(NEAR,.7)},
      {...lined(NEAR,1.45),cam:cam("mid",18,-7,3.3)},
    ],move:2},
  ],
  hud:s=>`Dybde ${comma(5-s.aPos[1]*.95)} m`,
};
