// Breathing, and up and down a line, in 3D: what the air does to where you are.
// The texts come from driller-andre.js.
import {diver,hand,cam,SUITS,comma} from "./driller3d-felles.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {mirror} from "./driller3d-spark.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {gasFor} from "./driller-andre.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {volumeAt} from "./dive-physics.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {breath} from "./driller-core.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {createArrow,createCord,createDashes,createGlow,createMarks} from "./driller3d-effekt.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

const bent=[.11,-.01,-.495,.1,.3,-.52,0,.2,-.98,0,.98,.2,0];
const lerp=(a,b,t)=>a+(b-a)*t;

/**
 * The model's own wing as the air is added: it swells from the middle, glows faintly orange, and the
 * air is seen inside it through whatever lies in front. `size` is 1 as modelled, 0 hides the air.
 */
export function createWing(T,diver){
  const mesh=diver.meshes.Vinge[0],geometry=mesh.geometry;geometry.computeBoundingBox();
  const box=geometry.boundingBox,centre=box.getCenter(new T.Vector3()),half=box.getSize(new T.Vector3()).multiplyScalar(.5);
  const skin=mesh.material.clone();skin.emissive.set("#ffb35c");mesh.material=skin;
  const uniforms={centre:{value:centre},size:{value:half},fill:{value:0},tint:{value:new T.Color("#ffb35c")}};
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms,
    vertexShader:`uniform vec3 centre,size;varying vec3 vN,vV;varying vec2 vAt;void main(){vAt=(position.xz-centre.xz)/size.xz;
      vec4 w=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-w.xyz;gl_Position=projectionMatrix*w;}`,
    fragmentShader:`uniform vec3 tint;uniform float fill;varying vec3 vN,vV;varying vec2 vAt;void main(){
      float inside=smoothstep(fill,fill-.18,length(vAt)*.72);if(inside<.01)discard;
      float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.5);
      gl_FragColor=linearToOutputTexel(vec4(tint,(.2+rim*.34)*inside));}`});
  // A child of the wing, so it swells with it.
  const air=new T.Mesh(geometry,material);air.renderOrder=6;mesh.add(air);
  return {mesh,
    update(size){
      const more=Math.max(-.25,Math.min(.9,size-1)),wide=1+more*.22,thick=1+more*1.25;
      mesh.scale.set(wide,thick,1+more*.1);
      // Swells about its own middle; the back of the wing stays against the plate.
      mesh.position.set(centre.x*(1-wide),box.min.y*(1-thick),-centre.z*more*.1);
      air.visible=size>0;
      uniforms.fill.value=Math.max(0,.55+more*.8);
      skin.emissiveIntensity=size>0?.06+Math.max(0,more)*.3:0;
    },
    dispose(){material.dispose()},
  };
}

/**
 * The inflator, which the one on the model cannot do since it cannot move, and the air in the wing.
 * With `supply` the low pressure hose is drawn too.
 */
export function createInflator(T,sea,cast,{supply=false}={}){
  const group=new T.Group();
  for(const name of ["Inflator","Inflatorknapp","Inflatorslange"])for(const mesh of cast.divers[0].meshes[name]||[])mesh.visible=false;
  const rubber=sea.patch(new T.MeshStandardMaterial({color:"#171b20",roughness:.6}),.3);
  const metal=sea.patch(new T.MeshStandardMaterial({color:"#c9d5dc",roughness:.35,metalness:.4}),.3);
  const hose=createCord(T,{radius:.022,points:32,sides:10,material:rubber}),wing=createWing(T,cast.divers[0]);
  const end=new T.Mesh(new T.CylinderGeometry(.027,.024,.11,16),metal);
  const button=new T.Mesh(new T.SphereGeometry(.014,12,8),new T.MeshBasicMaterial({color:"#ffb35c",toneMapped:false}));
  button.position.set(0,.06,0);end.add(button);
  group.add(hose.mesh,end);
  const thin=supply?createCord(T,{colour:"#5c8ea6",radius:.011,points:32}):null;
  const plug=supply?new T.Mesh(new T.CylinderGeometry(.02,.02,.05,12).rotateZ(Math.PI/2),new T.MeshBasicMaterial({color:"#ffb35c",toneMapped:false})):null;
  if(supply)group.add(thin.mesh,plug);
  const up=new T.Vector3(0,1,0);
  return {group,
    update(pose,size=pose.extra.size){
      const {shoulder,tip,low,turn}=pose.extra;
      const way=tip.clone().sub(shoulder).normalize();
      hose.update([shoulder,shoulder.clone().lerp(low,.6),low.clone().lerp(tip,.5),tip.clone().addScaledVector(way,-.04)]);
      end.position.copy(tip);end.quaternion.setFromUnitVectors(up,way.y<.2?up:way);
      wing.update(size);
      if(!supply)return;
      const {first,over,plug:to}=pose.extra;
      thin.update([first,over,over.clone().lerp(to,.6).add(new T.Vector3(0,-.03,0)),to]);
      plug.position.copy(to);plug.quaternion.copy(turn);
    },
    dispose(){
      for(const o of [hose,wing,thin])o?.dispose();
      for(const m of [end,button,plug])m?.geometry.dispose();
      button.material.dispose();plug?.material.dispose();rubber.dispose();metal.dispose();
    },
  };
}

// ---- Breathing ----
/** Lung fill 0 to 1 and height over the start, in metres. In the rhythm the height lags behind the breath. */
export function breathingAt(s,clock){
  return {lung:lerp(s.lung,.5+.5*breath(clock),s.rhythm),rise:lerp(s.rise,-.2*breath(clock-1.2),s.rhythm)};
}
export const pust3d={
  id:"pust",crew:[SUITS[0]],
  legs:()=>[bent,mirror(bent)],
  breathing:(s,clock)=>(breathingAt(s,clock).lung-.5)*3,
  lift:(s,clock)=>breathingAt(s,clock).rise,
  fit:([d])=>[d.from("Hode",0,.1,.9),d.at("FotV"),d.from("Hofte",0,0,-1.2)],
  own(s,{divers,V,clock}){
    const d=divers[0],{lung,rise}=breathingAt(s,clock);
    return {places:{body:{p:V(0,0,-.1)}},extra:{lung,rise,chest:d.from("Bryst",0,-.015,.27),turn:d.quat("Bryst"),mouth:d.at("Feste munn"),centre:d.from("Hofte",0,0,0)}};
  },
  props(T){
    const group=new T.Group(),V=T.Vector3;
    const lungs=[createGlow(T),createGlow(T)],pipe=createCord(T,{colour:"#ffb35c",radius:.011,points:16});
    pipe.mesh.material.depthTest=false;pipe.mesh.renderOrder=6;
    const level=createDashes(T,{radius:.008,opacity:.85,count:40}),way=createArrow(T,"#ffb35c",{radius:.014,head:.1});
    group.add(...lungs.map(l=>l.mesh),pipe.mesh,level.mesh,way.group);
    return {group,
      update(pose){
        const {lung,rise,chest,turn,mouth,centre}=pose.extra;
        lungs.forEach((l,i)=>{
          const size=.55+lung*.65;
          l.mesh.position.set((i?-1:1)*(.035+.04*size),0,-.02).applyQuaternion(turn).add(chest);
          l.mesh.quaternion.copy(turn);l.mesh.scale.set(.062*size,.075*size,.14*(.75+lung*.35));
        });
        pipe.update([chest.clone().add(new V(0,.01,.12).applyQuaternion(turn)),chest.clone().add(new V(0,.02,.34).applyQuaternion(turn)),mouth]);
        // The height the diver started at, and how far from it they are.
        level.update(new V(0,0,-1.45),new V(0,0,1.55));
        way.update(new V(0,0,1.3),new V(0,rise,1.3));
      },
      dispose(){[...lungs,pipe,level,way].forEach(o=>o.dispose())},
    };
  },
  views:[{id:"siden",name:"Fra siden",on:"centre",az:-90,el:3,d:3.6},{id:"foran",name:"Skrått foran",on:"centre",az:-45,el:12,d:3.4}],
  base:{...diver("a",{yaw:0,pitch:3}),aR:hand("rest"),aL:hand("rest"),cam:cam("body",-90,3,3.6),slice:0,ok:0,vent:0,water:0,purge:0,
    lung:.5,rise:0,rhythm:0,fog:.07},
  steps:[
    {see:[],keys:[{}],move:1},
    {see:[],keys:[{lung:1},{rise:.45}],move:1.5},
    {see:[],keys:[{lung:0},{rise:-.3}],move:1.7},
    {see:[],keys:[{lung:.5,rise:0,rhythm:1}],move:1.4,hold:12},
  ],
  hud:(s,env)=>{const l=env.extra?.lung??s.lung;return l>.66?"Fulle lunger: litt positiv":l<.34?"Tomme lunger: litt negativ":"Halvfulle lunger: nøytral"},
};

// ---- Up and down the line ----
/** Metres of water over the hips at 9 m, and where the line stands. */
const DEEP=9,LINE={x:-.04,z:1.0};
export const linje3d={
  id:"linje",crew:[SUITS[0]],surface:DEEP,
  legs:()=>[bent,mirror(bent)],
  lift:s=>DEEP-s.depth,
  fit:([d])=>[d.from("Hode",0,.1,.95),d.at("FotV"),d.from("Hofte",0,0,-1.15),d.from("Hofte",0,0,1.95)],
  own(s,{divers,V,clock}){
    const d=divers[0],turn=d.quat("Bryst"),dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn);
    const hold=d.from("Bryst",-.08,-.21,.92);
    const grip=V(LINE.x-.035,hold.y,LINE.z-.035);
    // The inflator hangs from the left shoulder, and is lifted high to let air out.
    const shoulder=d.from("Bryst",.12,.05,.44);
    const rest=d.from("Bryst",.15,-.15,.56),high=shoulder.clone().add(V(.12,.44,.12));
    const tip=rest.clone().lerp(high,s.dump);
    const hands={
      R:{w:1,p:grip,fingers:dir(.8,.1,.5),palm:dir(.6,0,-.7),shape:"grep",elbow:V(-.9,-.6,-.2).applyQuaternion(d.q)},
      L:{w:s.dump,p:tip.clone().add(V(0,-.05,-.01)),fingers:V(-.3,.9,.3),palm:dir(-1,0,0),shape:"grep",elbow:V(1,-.2,.1).applyQuaternion(d.q)},
    };
    const emit=s.dump>.85?[{id:"dump",p:tip.clone().add(V(0,.05,0)),rate:60,size:.015,spread:.025}]:[];
    const litres=volumeAt(s.gas,s.depth),centre=d.from("Hofte",0,0,0);
    return {hands:[hands],emit,places:{body:{p:centre.clone().add(V(0,.06,.18))}},
      extra:{litres,shoulder,tip,grip,centre,turn,low:d.from("Bryst",.13,-.11,.3)}};
  },
  props(T,{sea,cast}){
    const group=new T.Group(),V=T.Vector3,inflator=createInflator(T,sea,cast);
    const rope=createCord(T,{colour:"#f4f7f8",radius:.009,points:48});
    rope.update([new V(LINE.x,-4,LINE.z),new V(LINE.x,3,LINE.z),new V(LINE.x,DEEP+.2,LINE.z)]);
    const marks=createMarks(T,[5,6,7,8,9].map(m=>({text:`${m} m`,y:DEEP-m-.14,x:LINE.x,z:LINE.z,dx:0,dz:.3})));
    group.add(inflator.group,rope.mesh,marks.group);
    return {group,
      // The air in the wing is drawn with more change than the litres, so that it can be seen.
      update(pose,s,clock,camera){inflator.update(pose,1+(pose.extra.litres-6)*.7);marks.keepIn(camera)},
      dispose(){[inflator,rope,marks].forEach(o=>o.dispose())},
    };
  },
  views:[{id:"siden",name:"Fra siden",on:"centre",az:-90,el:3,d:3.6},{id:"foran",name:"Skrått foran",on:"centre",az:-48,el:10,d:3.5}],
  base:{...diver("a",{yaw:0,pitch:14}),aR:hand("rest"),aL:hand("rest"),cam:cam("body",-80,3,3.7),slice:0,ok:0,vent:0,water:0,purge:0,
    depth:DEEP,gas:gasFor(6,DEEP),dump:0,fog:.07},
  steps:[
    {see:[],keys:[{}],move:1},
    {see:[],keys:[{depth:7.8,aLook:{ahead:0,other:0,up:1,hand:0},aPitch:24}],move:2.8},
    {see:[],keys:[{dump:1,aPitch:34,cam:cam("body",-66,5,3.4)},{gas:gasFor(6,7.8)},{}],move:1.2,hold:2.2},
    {see:[],keys:[{dump:0},{depth:6,cam:cam("body",-80,3,3.7)}],move:2},
    {see:[],keys:[{dump:1,aPitch:30},{gas:gasFor(6,6)},{dump:0,aPitch:12,aLook:{ahead:1,other:0,up:0,hand:0}}],move:1.2,hold:4},
  ],
  hud:s=>`${comma(s.depth)} m, ${comma(volumeAt(s.gas,s.depth))} liter luft i vesten`,
};
