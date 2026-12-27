// Out, in, over to the backup, clear it and back, in 3D. The texts come from driller-andre.js.
import {diver,at,hand,look,cam,SUITS} from "./driller3d-felles.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";

export const ventil3d={
  id:"ventil",crew:[SUITS[0]],
  base:{...diver("a",{yaw:0,pitch:16}),cam:cam("chest",-48,10,2.3),slice:0,ok:0,vent:0,water:0,purge:0},
  steps:[
    {see:["valve:0:0"],keys:[{aR:hand("main"),aLook:look("hand"),cam:cam("aMain",-34,8,1.3)}],move:1.4},
    {see:["valve:0:0"],keys:[{aMain:at("out"),cam:cam({aMouth:.4,aMain:.6},-62,8,1.4)},{aMain:at("away")}],move:1},
    {see:["valve:0:0"],keys:[{aMain:at("out")},{aMain:at("mouth"),cam:cam("aMain",-30,8,1.25)}],move:.9},
    {see:["valve:0:1"],keys:[
      {aMain:at("out"),cam:cam({aMouth:.6,chest:.4},-40,10,1.6)},
      {aMain:at("hang")},
      {aR:hand("back")},
      {aBack:at("out"),cam:cam("aBack",-40,10,1.5)},
    ],move:.85},
    {see:["valve:0:1"],keys:[{aBack:at("mouth"),cam:cam("aBack",-28,6,1.25)},{purge:1}],move:1.2},
    {see:["valve:0:1"],keys:[{purge:0,aR:hand("rest"),aLook:look("ahead"),cam:cam({aMouth:.6,chest:.4},-66,9,1.9)}],move:1.6},
    {see:["valve:0:0"],keys:[
      {aR:hand({rest:.5,low:.5}),aLook:look("hand")},
      {aR:hand("main"),cam:cam({aMouth:.6,chest:.4},-40,10,1.6)},
      {aMain:at("away")},
      {aMain:at("out"),aBack:at("out")},
      {aBack:at("reserve"),aMain:at("mouth"),cam:cam("aMain",-34,8,1.3)},
      {aR:hand("rest"),aLook:look("ahead")},
    ],move:.8},
  ],
  hud:(s,env)=>env.breathing[0]?"Ventil i munnen: pust rolig":"Ventil ute: små bobler",
};
