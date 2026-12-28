// A free flow and a wing that fills itself, in 3D. The texts come from driller-noed.js.
import {diver,at,hand,look,cam,SUITS,comma} from "./driller3d-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {mirror} from "./driller3d-spark.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createInflator} from "./driller3d-dybde.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createArrow,createMarks} from "./driller3d-effekt.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

const bent=[.11,-.01,-.495,.1,.3,-.52,0,.2,-.98,0,.98,.2,0];
const apart=[.22,-.01,-.47,.37,.05,-.735,.45,0,-.89,0,1,0,0];

// ---- Free flow ----
const FAR=1.11,NEAR=.967;
const where=d=>({aPos:[-d,0,.03],bPos:[d,0,-.03]});
const lined=y=>({aPos:[-NEAR,y,-.11],bPos:[NEAR,y,.11]});

/** A pressure gauge: a dial with a needle, redrawn when the pressure changes. */
function createGauge(T){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
  const draw=canvas.getContext("2d"),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const sprite=new T.Sprite(material);sprite.renderOrder=9;
  let shown=null;
  const angle=v=>Math.PI*(.75+1.5*v/300);
  const arc=(from,to,r,colour,width)=>{draw.strokeStyle=colour;draw.lineWidth=width;draw.beginPath();draw.arc(128,128,r,angle(from),angle(to));draw.stroke()};
  const spoke=(v,a,b,colour,width)=>{
    draw.strokeStyle=colour;draw.lineWidth=width;draw.lineCap="round";draw.beginPath();
    draw.moveTo(128+Math.cos(angle(v))*a,128+Math.sin(angle(v))*a);draw.lineTo(128+Math.cos(angle(v))*b,128+Math.sin(angle(v))*b);draw.stroke();
  };
  return {sprite,
    update(bar){
      const value=Math.round(bar);
      if(value===shown)return;
      shown=value;
      draw.clearRect(0,0,256,256);
      draw.fillStyle="rgba(5,28,44,.92)";draw.beginPath();draw.arc(128,128,124,0,Math.PI*2);draw.fill();
      arc(0,300,124,"#e8f4fa",6);arc(0,50,100,"#ff6a3d",18);
      for(let v=0;v<=300;v+=50)spoke(v,92,112,"#e8f4fa",6);
      spoke(value,0,90,"#ffffff",11);
      draw.fillStyle="#ffb35c";draw.beginPath();draw.arc(128,128,14,0,Math.PI*2);draw.fill();
      draw.fillStyle="#fff";draw.font="700 38px system-ui,sans-serif";draw.textAlign="center";draw.fillText(`${value} bar`,128,200);
      map.needsUpdate=true;
    },
    dispose(){map.dispose();material.dispose()},
  };
}

export const fristrom3d={
  id:"fristrom",crew:SUITS,long:1,surface:5,
  narrowTurn:-30,fit:divers=>divers.flatMap(d=>[d.from("Hode",0,.07,.85),d.from("Hofte",0,0,0),d.at("LeggV")]),
  fitShare:s=>s.wide,
  own(s,{divers,V,clock,spots}){
    const a=divers[0],turn=a.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn);
    const hands={};
    // The signal for something wrong: a flat hand rocked from side to side.
    if(s.signal>.001){
      const rock=Math.sin(clock*7)*.6;
      hands.R={w:s.signal,p:a.from("Bryst",-.2,-.27,.82),fingers:dir(.45,0,.9),palm:dir(rock,-1,0),elbow:V(-1,-.5,0).applyQuaternion(a.q),shape:"apen"};
    }
    return {hands:[hands],extra:{mouth:spots[0].mouth.p,gauge:a.from("Bryst",.12,.47,.55)}};
  },
  // The second stage that runs free blows all the time, in the mouth or out of it.
  after(pose){
    const valve=pose.valves[0][0];
    const V=valve.position.constructor;
    pose.emit.push({id:"flow",p:new V(0,-.045,.035).applyQuaternion(valve.quaternion).add(valve.position),rate:150,size:.021,spread:.035,life:3});
    pose.emit.push({id:"flow2",p:new V(0,0,.085).applyQuaternion(valve.quaternion).add(valve.position),rate:60,size:.012,spread:.05,life:2});
  },
  props(T){
    const group=new T.Group(),gauge=createGauge(T);
    group.add(gauge.sprite);
    return {group,
      update(pose,s,clock,camera){
        gauge.update(s.bar);
        // In a corner of the picture, always the same size.
        const far=1.2,tall=Math.tan(camera.fov*Math.PI/360)*far,size=tall*.55*Math.min(1,.45+camera.aspect*.4);
        gauge.sprite.position.set(-tall*camera.aspect+size*.6,tall-size*.6,-far).applyMatrix4(camera.matrixWorld);
        gauge.sprite.scale.set(size,size,1);
      },
      dispose(){gauge.dispose()},
    };
  },
  base:{...diver("a",{x:-FAR,yaw:90,pitch:20}),...diver("b",{x:FAR,yaw:-90,pitch:20}),aLook:look("other"),bLook:look("other"),
    cam:cam("aMouth",196,8,1.9),slice:0,ok:0,vent:0,water:0,purge:0,bar:150,signal:0,wide:0},
  steps:[
    {see:[],keys:[{aR:hand("main"),bar:142},{bar:135}],move:1.2,hold:3},
    {see:[],keys:[{aR:hand("rest"),signal:1,...where(1.04),wide:1,cam:cam("mid",180,9,2.6)},{bar:120}],move:1.4,hold:3},
    {see:[],keys:[
      {signal:0,...where(NEAR),bR:hand("main"),wide:0,cam:cam({bMain:0,aMouth:.6,bMouth:.4},172,9,2)},
      {bMain:at("out"),aMain:at("out"),aR:hand("main")},
      {bMain:at({out:.35,other:.65}),bR:hand("give"),aMain:at("hang"),aR:hand("low")},
      {bMain:at("other"),cam:cam("aMouth",164,8,1.8)},
      {aR:hand("their"),bR:hand("back")},
      {bBack:at("out")},
      {bBack:at("mouth"),bar:100},
    ],move:.9},
    {see:[],keys:[
      {aR:hand("clasp"),bR:hand("clasp"),...lined(0),wide:1,cam:cam("mid",180,12,2.8)},
      {aL:hand("infl"),bL:hand("infl"),vent:1,cam:cam("mid",180,4,3.4)},
      {...lined(1.6),bar:75},
    ],move:1.6},
    {see:[],keys:[{...lined(1.9),cam:cam("mid",172,-8,3.7)},{vent:0,bar:60}],move:2},
  ],
  // The gauge in the picture says the pressure.
  hud:()=>"",
};

// ---- The wing fills itself ----
const TOP=12;
export const vestfyll3d={
  id:"vestfyll",crew:[SUITS[0]],surface:TOP,
  lift:s=>TOP-s.depth,
  legs:s=>{const l=bent.map((v,i)=>v+(apart[i]-v)*s.spread);return [l,mirror(l)]},
  fit:([d])=>[d.from("Hode",0,.1,.95),d.at("FotV"),d.from("Hofte",0,0,-1.2),d.from("Hofte",0,0,1.5)],
  own(s,{divers,V,clock}){
    const d=divers[0],turn=d.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn),elbow=(x,y,z)=>V(x,y,z).applyQuaternion(d.q);
    const shoulder=d.from("Bryst",.12,.05,.44),rest=d.from("Bryst",.15,-.15,.56),high=shoulder.clone().add(V(.12,.44,.12));
    // Held out in front of the chest while the hose is taken off.
    const front=d.from("Bryst",.08,-.25,.82);
    const tip=rest.clone().lerp(high,s.dump).lerp(front,s.hold);
    // One hand goes from the inflator, or the hose on it, out to the side for the brake, without a jump.
    const blend=(x,from,w)=>{
      const share=s.spread/(s.spread+w||1),to=d.from("Bryst",x*.62,-.04,.56);
      return {w:Math.max(w,s.spread),p:from.p.lerp(to,share),fingers:from.fingers.lerp(dir(x,0,.2),share).normalize(),
        palm:from.palm.lerp(dir(0,-1,0),share).normalize(),elbow:from.elbow.lerp(elbow(0,-1,0),share),shape:share>.5?"flat":"grep"};
    };
    const hands={
      L:blend(1,{p:tip.clone().add(V(0,-.05,-.01)),fingers:dir(-.6,.25,.75).lerp(V(-.3,.9,.3),s.dump).normalize(),palm:dir(-1,0,0),elbow:elbow(1,-.3,.1)},Math.max(s.dump,s.hold)),
      R:blend(-1,{p:tip.clone().add(dir(-.08-.13*s.cut,-.02,-.02)),fingers:dir(.8,.2,.5),palm:dir(.4,.9,0),elbow:elbow(-1,-.5,0)},s.hold),
    };
    const emit=s.dump>.85?[{id:"dump",p:tip.clone().add(V(0,.05,0)),rate:60,size:.015,spread:.025}]:[];
    const centre=d.from("Hofte",0,0,0);
    // Where the low pressure hose ends: on the inflator, or drawn off and hanging.
    const onIt=tip.clone().add(dir(-.035,0,-.01)),off=tip.clone().add(dir(-.22,-.08,-.08));
    const plug=onIt.lerp(off,s.cut).lerp(d.from("Bryst",.24,-.24,.3),s.cut*(1-s.hold));
    return {hands:[hands],emit,places:{body:{p:centre.clone().add(V(0,.05,.1))},face:{p:front}},
      extra:{size:s.air,shoulder,tip,centre,turn,plug,first:d.from("Bryst",.05,.23,.46),over:d.from("Bryst",.2,.1,.56),
        low:d.from("Bryst",.13,-.11,.3)}};
  },
  props(T,{sea,cast}){
    const group=new T.Group(),V=T.Vector3,inflator=createInflator(T,sea,cast,{supply:true});
    const way=createArrow(T,"#ffffff",{radius:.02,head:.14});
    const marks=createMarks(T,[5,6,7,8,9,10,11,12].map(m=>({text:`${m} m`,y:TOP-m,x:0,z:1.18,dx:0,dz:.1})));
    group.add(inflator.group,way.group,marks.group);
    return {group,
      update(pose,s,clock,camera){
        marks.keepIn(camera);
        // Close up on the hose the air in the wing would only be in the way.
        // Up to half again as much as the drawing's number, so the swelling is plain.
        inflator.update(pose,s.hold>.3?0:1+(s.air-1)*.9);
        const {centre}=pose.extra,up=s.rising;
        way.update(centre.clone().add(new V(0,.55,-.5)),centre.clone().add(new V(0,.55+.55*up,-.5)));
      },
      dispose(){[inflator,way,marks].forEach(o=>o.dispose())},
    };
  },
  base:{...diver("a",{yaw:0,pitch:10}),aR:hand("rest"),aL:hand("rest"),cam:cam("body",-80,3,3.8),slice:0,ok:0,vent:0,water:0,purge:0,
    depth:TOP,air:1,dump:0,cut:0,hold:0,spread:0,rising:0,fog:.07},
  steps:[
    {see:[],keys:[{air:1.55,rising:.4},{air:1.85,depth:11,rising:1,aPitch:22}],move:1.6},
    {see:[],keys:[{dump:1,aPitch:32,cam:cam("body",-64,6,3.5)},{depth:10.2}],move:1.5},
    {see:[],keys:[{dump:0,hold:1,aPitch:18,cam:cam("face",-42,6,1.7)},{cut:1,depth:9.7}],move:1.6,hold:3},
    {see:[],keys:[{hold:0,dump:1,aPitch:32,cam:cam("body",-66,6,3.5)},{air:1.1,depth:9.2,rising:.5}],move:1.7},
    {see:[],keys:[{dump:0,spread:1,aPitch:2,cam:cam("body",-52,30,3.9)},{depth:9,rising:0}],move:1.8,hold:4},
    {see:[],keys:[{spread:0,air:1,cam:cam("body",-80,0,3.8)},{depth:5,rising:.35,aPitch:14},{rising:0}],move:2.6},
  ],
  hud:s=>`${comma(s.depth)} m${s.rising>.3?", på vei opp":""}`,
};
