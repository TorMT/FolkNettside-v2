import test from "node:test";
import assert from "node:assert/strict";
import {LENGTH,pose,reachTo,anchors,toWorld,toLocal,capsule,diverSVG} from "../src/dykking/teknikk-dykker.js";
import {KICKS,loop,phaseAt,phaseMiddle,anglesAt} from "../src/dykking/teknikk-spark.js";
import {holdTask,TASK,airToHover,netLift,fill,swing,drift,balance,POSES,VEST_MAX} from "../src/dykking/teknikk-fysikk.js";

import {readFileSync} from "node:fs";
import {pageHTML} from "../src/dykking/teknikk.js";
import {createDiver} from "../src/dykking/dykker3d.js";
import {poseDiver,goalFor,approach,restLegs} from "../src/dykking/teknikk-poser.js";
import * as T from "../src/vendor/three/three-full.min.js";

const near=(a,b,slack=1e-6)=>assert.ok(Math.abs(a-b)<=slack,`${a} is not ${b}`);
const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));

test("bones keep their length in every kick, and the legs mirror each other",()=>{
  for(const kick of KICKS)for(let u=0;u<1;u+=.05){
    const p=pose(anglesAt(kick,u));
    for(const leg of p.legs){near(length(leg.hip,leg.knee),LENGTH.thigh);near(length(leg.knee,leg.ankle),LENGTH.shank);near(length(leg.ankle,leg.toe),LENGTH.foot)}
    if(kick.id!=="flutter"){const [r,l]=p.legs;near(r.toe[0],l.toe[0]);near(r.toe[1],l.toe[1]);near(r.toe[2],-l.toe[2])}
  }
});

test("a straight leg points back and a bent knee lifts the heel",()=>{
  const flat={f:0,a:0,k:0,r:0,p:90,o:0},[leg]=pose({legs:[flat,flat]}).legs;
  assert.ok(leg.toe[0]<-200);near(leg.toe[1],leg.hip[1]);
  const [bent]=pose({legs:[{...flat,k:90},flat]}).legs;
  assert.ok(bent.ankle[1]<bent.knee[1]-70);
});

test("the frog kick draws in, turns out, spreads and closes",()=>{
  const kick=KICKS[0],foot=u=>pose(anglesAt(kick,u)).legs[0];
  const glide=foot(0),drawn=foot(.22),swept=foot(.48),closed=foot(.62);
  assert.ok(drawn.ankle[0]>glide.ankle[0]+80,"heels come toward the body");
  assert.ok(swept.ankle[2]>drawn.ankle[2]+20,"feet go out");
  assert.ok(closed.ankle[2]<glide.ankle[2]+15,"legs close");
});

test("the flutter legs take turns and the back kick starts straight",()=>{
  const flutter=KICKS[2];
  assert.ok(pose(anglesAt(flutter,.25)).legs[0].ankle[1]>pose(anglesAt(flutter,.25)).legs[1].ankle[1]+50);
  assert.equal(phaseAt(flutter,0),0);assert.equal(phaseAt(flutter,.5),1);
  const back=KICKS[3],x=u=>pose(anglesAt(back,u)).legs[0].ankle[0];
  assert.ok(x(.5)>x(0)+80);assert.equal(back.direction,-1);
});

test("every kick loops without a jump",()=>{
  for(const kick of KICKS){
    let before=pose(anglesAt(kick,0));
    for(let i=1;i<=400;i++){
      const now=pose(anglesAt(kick,i/400));
      now.legs.forEach((leg,side)=>assert.ok(length(leg.toe,before.legs[side].toe)<12,`${kick.id} at ${i/400}`));
      before=now;
    }
    for(const curve of [kick.thrust,kick.glide])near(loop(curve,0),loop(curve,1));
    kick.phases.forEach((phase,i)=>assert.equal(phaseAt(kick,phaseMiddle(kick,i)),i));
  }
});

test("a hand reaches the point asked for, and placing can be undone",()=>{
  for(const [x,y,side] of [[190,25,0],[160,40,1],[124,-42,0],[150,0,1]]){
    const arms=[reachTo(x,y,0),reachTo(x,y,1)],[hx,hy]=anchors({arms}).hands[side];
    near(hx,x,.5);near(hy,y,.5);
  }
  const place={x:30,y:-10,scale:.6,rotate:25,mirror:true},[x,y]=toLocal(toWorld([40,50],place),place);
  near(x,40);near(y,50);
});

test("loose parts can be taken off or moved, and nothing draws as NaN",()=>{
  const bare=diverSVG({},{regulator:false,mask:false});
  assert.ok(!/data-part="(regulator|hose|mask)"/.test(bare));
  assert.match(diverSVG({},{regulator:[200,20],suit:"#abcdef",mirror:true}),/translate\(200 20\)/);
  for(const view of ["side","top"])assert.doesNotMatch(diverSVG({},{view,air:12}),/NaN|undefined/);
  assert.doesNotMatch(capsule([0,0],[1,0],10,4),/NaN/);
});

test("lead, air and depth balance",()=>{
  near(airToHover({lead:7,depth:20}),0);
  // One kilo too much needs one litre in the vest at the depth, which is three at the surface at 20 m.
  near(airToHover({lead:8,depth:20}),3);
  near(netLift({lead:8,depth:20,air:3}),0);
  assert.ok(netLift({lead:8,depth:10,air:3})>0,"the air grows on the way up");
  assert.ok(netLift({lead:8,depth:25,air:3})<0);
  assert.ok(swing({lead:13,depth:10}).change>swing({lead:9,depth:10}).change);
  near(swing({lead:7,depth:10}).change,0);
  near(fill(0,.5,10),1);near(fill(0,-1,10),0);near(fill(0,99,10),VEST_MAX*2);
  const up=drift({lead:7,air:4,depth:10,breath:0},1);assert.ok(up.depth<10);
  near(drift({lead:7,air:0,depth:10,breath:0},1).depth,10);
});

test("the level posture lies flat and the standing posture hangs head up",()=>{
  near(balance(POSES.level).angle,0,3);
  assert.ok(balance(POSES.standing).angle<-65);
  for(const state of [POSES.level,POSES.standing,{arms:50,knees:40,head:20}]){
    const {g,b,angle}=balance(state),t=angle*Math.PI/180,dx=b[0]-g[0],dy=b[1]-g[1];
    near(dx*Math.cos(t)-dy*Math.sin(t),0,.1);assert.ok(dx*Math.sin(t)+dy*Math.cos(t)<0,"lift sits above weight");
  }
});

test("the task counts only while the diver lies still near 8 m",()=>{
  assert.equal(holdTask(3,{depth:8.3,net:.1},1),4);
  assert.equal(holdTask(3,{depth:9,net:0},1),0);
  assert.equal(holdTask(3,{depth:8,net:.6},1),0);
  assert.equal(holdTask(TASK.seconds,{depth:8,net:0},1),TASK.seconds);
});

const file=readFileSync(new URL("../assets/models/dykking-dykker-rigg.glb",import.meta.url));
const diver=await createDiver({T,data:file.buffer.slice(file.byteOffset,file.byteOffset+file.length)});
const spec={pos:[0,0,0],pitch:0,yaw:0,arms:.5,head:30,legs:restLegs(60),flex:[0,0]};
const finite=v=>assert.ok(v.toArray().every(Number.isFinite),v.toArray().join());

test("the 3D legs follow the kick angles and keep their length",()=>{
  const shin=diver.rest.LeggV.distanceTo(diver.rest.FotV);
  for(const kick of KICKS)for(let u=0;u<1;u+=.1){
    poseDiver(T,diver,{...spec,legs:kick.legs(u)});
    for(const s of ["V","H"]){near(diver.at(`Legg${s}`).distanceTo(diver.at(`Fot${s}`)),shin,1e-3);finite(diver.at(`Finne${s}`))}
  }
  const straight=restLegs(0);poseDiver(T,diver,{...spec,legs:straight});
  const low=diver.at("FotV");assert.ok(low.z<diver.at("LeggV").z-.3,"a straight leg points back");
  poseDiver(T,diver,{...spec,legs:restLegs(90)});
  assert.ok(diver.at("FotV").y>low.y+.3,"a bent knee lifts the foot");
});

test("the arms reach forward at one end and along the sides at the other",()=>{
  poseDiver(T,diver,{...spec,arms:0});const front=diver.at("HandV").z;
  poseDiver(T,diver,{...spec,arms:1});assert.ok(diver.at("HandV").z<front-.7);
  finite(diver.at("HandH"));
});

test("goals are numbers for every tab, and a glide ends up at the goal",()=>{
  const state=mode=>({mode,torch:false,way:"against",deep:20,buoy:{depth:10,lift:0},swim:{kick:KICKS[2],u:.2},trim:{arms:80,knees:10,head:10,angle:-30},kick:{kick:KICKS[0],u:.3,view:"back"}});
  for(const mode of ["buoy","trim","kick","deep","current","night","wreck"]){
    const goal=goalFor(state(mode));
    assert.doesNotMatch(JSON.stringify(goal),/null/,mode);
    let now=goalFor(state("buoy"));for(let i=0;i<60;i++)now=approach(now,goal,.3);
    near(now.pitch,goal.pitch,1e-3);near(now.legs[0].k,goal.legs[0].k,1e-3);
  }
});

test("seven tabs, one shown at a time, with every control and point",()=>{
  const html=pageHTML();
  assert.deepEqual([...html.matchAll(/data-dy-tab="([a-z]+)"/g)].map(m=>m[1]),["buoy","trim","kick","deep","current","night","wreck"]);
  assert.equal((html.match(/role="tabpanel"[^>]*hidden/g)||[]).length,6);
  for(const text of ["Start oppgaven","Finn balansen","Prøv selv","Virvler det opp bunnen?","Hvorfor for mye bly gjør deg urolig",
    "Dybderus","Planlegg så du slipper å svømme mot strømmen.","Ha med reservelykt.","ikke gå inn i vraket uten opplæring","Ut mot strømmen","Tenn lykta"])
    assert.ok(html.includes(text),text);
});
