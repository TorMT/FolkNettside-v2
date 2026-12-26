// Out, in, over to the backup, clear it and back, in 3D. The texts come from driller-andre.js.
import {diver,at,hand,look,cam,SUITS} from "./driller3d-felles.js";

export const ventil3d={
  id:"ventil",crew:[SUITS[0]],
  base:{...diver("a",{yaw:0}),cam:cam("chest",-48,10,2.3),slice:0,ok:0,vent:0,water:0,purge:0},
  steps:[
    {keys:[{aR:hand("main"),aLook:look("hand"),cam:cam({aMouth:.7,chest:.3},-40,7,1.3)}],move:1.4},
    {keys:[{aMain:at("out"),cam:cam({aMouth:.5,aR:.5},-70,6,1.2)},{aMain:at("away")}],move:1},
    {keys:[{aMain:at("out")},{aMain:at("mouth"),cam:cam({aMouth:.7,chest:.3},-32,6,1.2)}],move:.9},
    {keys:[
      {aMain:at("out"),cam:cam({aMouth:.6,chest:.4},-48,9,1.5)},
      {aMain:at("hang")},
      {aR:hand("back")},
      {aBack:at("out")},
    ],move:.85},
    {keys:[{aBack:at("mouth"),cam:cam({aMouth:.75,chest:.25},-30,6,1.2)},{purge:1}],move:1.2},
    {keys:[{purge:0,aR:hand("rest"),aLook:look("ahead"),cam:cam({aMouth:.5,chest:.5},-72,8,1.9)}],move:1.6},
    {keys:[
      {aR:hand({rest:.5,low:.5}),aLook:look("hand")},
      {aR:hand("main"),cam:cam({aMouth:.6,chest:.4},-46,9,1.5)},
      {aMain:at("away")},
      {aMain:at("out"),aBack:at("out")},
      {aBack:at("reserve"),aMain:at("mouth"),cam:cam("aMouth",-36,8,1.2)},
      {aR:hand("rest"),aLook:look("ahead")},
    ],move:.8},
  ],
  hud:(s,env)=>env.breathing[0]?"Ventil i munnen: pust rolig":"Ventil ute: små bobler",
};
