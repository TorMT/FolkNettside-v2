// Sending up a buoy in 3D, from 9 m to the surface. The texts and Boyle's law come from driller-smb.js.
import {diver,hand,cam,SUITS,comma} from "./driller3d-felles.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {buoyLitres,START,FILL,CAPACITY} from "./driller-smb.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {createCord,createMarks} from "./driller3d-effekt.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

/** Height of the water above the diver's hips, in metres. */
export const TOP=9;
export const LENGTH=1.05;
const DEG=Math.PI/180;
const clamp=v=>Math.min(1,Math.max(0,v));

/** Where the buoy and the spool are, and what the hands do with them. */
function own(s,{V,Q,divers,clock}){
  const d=divers[0],turn=d.quat("Bryst");
  const dir=(x,y,z)=>V(x,y,z).applyQuaternion(turn),chest=(x,y,z)=>d.from("Bryst",x,y,z);
  // Where the foot of the buoy is while it is held.
  const station=chest(-.02,-.21,.93);
  const depth=Math.max(0,START-s.lift),litres=s.fill?buoyLitres(depth,s.fill):0;
  const up=clamp(s.lift/START),surfaced=clamp((s.lift-START+.6)/.6);
  const foot=station.clone();
  foot.y+=(TOP-.16-station.y)*up;
  foot.z+=up*.25+surfaced*Math.sin(clock*1.3)*.03;
  foot.x+=Math.sin(clock*1.7+up*9)*.05*Math.sin(Math.PI*up);
  foot.y+=surfaced*Math.sin(clock*1.8)*.025;
  // It leans away from the face while it is rolled out, sways on the way and flops over at the top.
  const lean=s.tilt*DEG+(s.lift>.1?Math.sin(clock*2.1)*.07*(1-surfaced):Math.sin(clock*2.1)*.015);
  const length=.1+(LENGTH-.1)*s.out;
  const axis=V(0,Math.cos(lean),Math.sin(lean));
  const spool=chest(.085,-.3,.86);
  const top=foot.clone().addScaledVector(axis,length);

  // The reserve comes up under the opening, the mouthpiece turned down and the purge button toward the hand.
  const valveQ=turn.clone(),valveP=station.clone().add(V(0,-.085,0)).add(dir(0,0,-.03));
  const hands={R:null,L:{w:1,p:spool.clone().add(dir(.035,-.015,0)),fingers:dir(-.75,.25,.45),palm:dir(-.35,.9,0),shape:"grep",elbow:V(.9,-.55,-.2).applyQuaternion(d.q)}};
  const onBuoy={p:foot.clone().addScaledVector(axis,.045).add(dir(-.045,0,-.01)),fingers:dir(.75,.1,.65),palm:dir(1,0,-.2),shape:"grep",elbow:V(-.9,-.55,-.2).applyQuaternion(d.q)};
  const onValve={p:valveP.clone().add(dir(-.02,-.042,.035)),fingers:dir(1,.25,.2),palm:dir(0,1,-.2),shape:"grep",elbow:V(-.9,-.55,-.2).applyQuaternion(d.q),valve:s.res>.999?1:undefined};
  // The right hand goes from the buoy to the reserve and then back to rest.
  if(s.held>0){
    const w=s.res;
    hands.R={...(w>.5?onValve:onBuoy),p:onBuoy.p.clone().lerp(onValve.p,w),fingers:onBuoy.fingers.clone().lerp(onValve.fingers,w),palm:onBuoy.palm.clone().lerp(onValve.palm,w),w:s.held};
  }
  const emit=[];
  if(s.purge>.5){
    emit.push({id:"purge",p:valveP.clone().add(V(0,.035,0)),rate:40,size:.009,spread:.018,life:.55});
    emit.push({id:"over",p:valveP.clone().add(dir(.05,.02,.03)),rate:7,size:.008,spread:.03,life:3});
  }
  return {
    valves:[[null,s.res>0?{p:valveP,q:valveQ,w:s.res}:null]],
    hands:[hands],emit,
    places:{station:{p:station.clone().add(V(0,.16,0))},buoy:{p:foot.clone().add(V(0,length*.5,0))},
      span:{p:station.clone().lerp(top,.5)},line:{p:station.clone().add(V(0,.75,0))}},
    extra:{station,foot,top,spool,axis,length,litres,depth,lean,surfaced,share:clamp(litres/CAPACITY),
      buoy:foot.clone().add(V(0,length*.5,0))},
  };
}

/**
 * The bag: rings of cloth from the foot up. Where the air is, it is round and tight; below it the two
 * sides lie flat against each other. The air collects at the top.
 */
function createBuoy(T,sea){
  const ROWS=60,SIDES=36,count=(ROWS+1)*(SIDES+1);
  const geometry=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(count*3),3),colour=new T.BufferAttribute(new Float32Array(count*3),3),index=[];
  for(let i=0;i<ROWS;i++)for(let j=0;j<SIDES;j++){const a=i*(SIDES+1)+j,b=a+SIDES+1;index.push(a,a+1,b,b,a+1,b+1)}
  geometry.setAttribute("position",position);geometry.setAttribute("color",colour);geometry.setIndex(index);
  const material=sea.patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:0,side:T.DoubleSide,emissive:"#3a0c02"}),.35);
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
  const full=new T.Color("#ff5a1f"),slack=new T.Color("#b9371c"),band=new T.Color("#e9f4f6"),c=new T.Color();
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  return {mesh,
    update({length,share,litres},out){
      const air=share*length;
      for(let i=0;i<=ROWS;i++){
        const t=i/ROWS,y=t*length;
        // How much of this height the air holds open.
        const open=litres>0?smooth(length-air-.09,length-air+.07,y):0;
        const cap=Math.sqrt(Math.max(0,1-(Math.max(0,t-.9)/.1)**2)),mouth=.62+.38*smooth(0,.1,t);
        const round=(.05+.062*Math.sqrt(share))*(1+.06*Math.sin(Math.PI*clamp((y-(length-air))/(air||1))));
        const wide=(.062*(1-open)+round*open)*mouth*(.25+.75*cap),deep=(.009*(1-open)+round*open)*(.25+.75*cap);
        for(let j=0;j<=SIDES;j++){
          const a=j/SIDES*Math.PI*2,fold=(1-open)*Math.sin(a*3+t*23)*.006*(t>.05?1:0);
          const k=i*(SIDES+1)+j;
          position.setXYZ(k,Math.cos(a)*(wide+fold),y,Math.sin(a)*(deep+fold));
          c.copy(slack).lerp(full,open);
          // Two reflecting bands and the welded seams at the sides.
          if((t>.8&&t<.86)||(t>.16&&t<.19))c.copy(band);
          if(out<.3)c.copy(slack);
          colour.setXYZ(k,c.r,c.g,c.b);
        }
      }
      position.needsUpdate=colour.needsUpdate=true;geometry.computeVertexNormals();
    },
    dispose(){geometry.dispose();material.dispose()},
  };
}

/** A finger spool: two flanges with holes, and the line wound between them. It turns round its own axis. */
function createSpool(T,sea){
  const group=new T.Group(),wheel=new T.Group(),own=[];
  const mat=colour=>{const m=sea.patch(new T.MeshStandardMaterial({color:colour,roughness:.4,metalness:.3}),.25);own.push(m);return m};
  const add=(g,m,x=0,y=0,z=0)=>{own.push(g);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);wheel.add(mesh);return mesh};
  const metal=mat("#d7e2e8"),line=mat("#f4f7f8"),hole=mat("#14181c");
  for(const x of [-.028,.028]){
    add(new T.CylinderGeometry(.058,.058,.008,32).rotateZ(Math.PI/2),metal,x);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(new T.CylinderGeometry(.012,.012,.011,12).rotateZ(Math.PI/2),hole,x,Math.cos(a)*.037,Math.sin(a)*.037)}
  }
  add(new T.CylinderGeometry(.036,.036,.05,24).rotateZ(Math.PI/2),line);
  group.add(wheel);
  return {group,wheel,dispose(){own.forEach(x=>x.dispose())}};
}

function props(T,{sea}){
  const group=new T.Group(),bag=createBuoy(T,sea),spool=createSpool(T,sea),cord=createCord(T,{radius:.0055,points:40});
  const mouthMaterial=sea.patch(new T.MeshStandardMaterial({color:"#14181c",roughness:.6}),.2);
  const mouth=new T.Mesh(new T.TorusGeometry(.043,.008,10,32).rotateX(Math.PI/2),mouthMaterial);
  const holder=new T.Group();holder.add(bag.mesh,mouth);
  const marks=createMarks(T,[0,3,6,9].map(depth=>({text:depth?`${depth} m`:"Overflata",y:TOP-depth*(TOP+.05)/START,x:0,z:1.35,dx:0,dz:.35})));
  group.add(holder,spool.group,cord.mesh,marks.group);
  const V=T.Vector3,X=new V(1,0,0);
  return {group,
    update(pose,s,clock,camera){
      const e=pose.extra;
      bag.update(e,s.out);
      holder.position.copy(e.foot);holder.quaternion.setFromAxisAngle(X,e.lean);
      // The flat sides face the camera, so the cloth is seen as wide as it is.
      bag.mesh.rotation.y=Math.atan2(camera.position.x-e.foot.x,camera.position.z-e.foot.z);
      mouth.scale.set(1,1,.45+.55*e.share);mouth.rotation.y=bag.mesh.rotation.y;
      spool.group.position.copy(e.spool);spool.group.quaternion.copy(pose.divers[0].quat("Bryst"));
      // Line runs off: the spool spins as fast as the buoy climbs.
      spool.wheel.rotation.x=s.lift*11;
      const from=e.spool.clone().add(new V(0,.055,0)),to=e.foot.clone().add(new V(0,-.02,0));
      const mid=from.clone().lerp(to,.5);
      // Slack while it runs, straight when the spool is locked.
      mid.z+=(1-e.surfaced)*Math.sin(Math.PI*clamp(s.lift/START))*.16+(s.lift<.1?.05:0);
      mid.x+=(1-e.surfaced)*Math.sin(clock*2.2)*.04*clamp(s.lift);
      cord.update([from,from.clone().lerp(mid,.5),mid,mid.clone().lerp(to,.5),to]);
      marks.group.visible=s.marks>.5;
      if(marks.group.visible)marks.keepIn(camera);
    },
    dispose(){bag.dispose();spool.dispose();cord.dispose();marks.dispose();mouth.geometry.dispose();mouthMaterial.dispose()},
  };
}

const look=(s,{d,V})=>{
  const head=d.from("Bryst",0,.05,.75);
  const station=d.from("Bryst",-.02,-.21,.93);
  const up=head.clone().add(V(0,.7,.55));
  const down=station.clone();
  const target=station.clone();target.y+=(TOP-station.y)*clamp(s.lift/START);
  const at=down.clone().lerp(target,clamp(s.lift/.5));
  return at.lerp(up,s.skyward);
};

export const smb3d={
  id:"smb",crew:[SUITS[0]],surface:TOP,reserveHose:.79,mainHose:1.08,own,props,eyes:look,
  views:[{id:"dykker",name:"Se dykkeren",on:"station",az:-72,el:6,d:2.7},{id:"boye",name:"Følg bøya",on:"buoy",az:-75,el:-6,d:4.2},{id:"alt",name:"Hele snora",on:"mid",az:-90,el:0,d:17}],
  base:{...diver("a",{yaw:0,pitch:24}),aR:hand("rest"),cam:cam("station",-62,8,2.5),slice:0,ok:0,vent:0,water:0,purge:0,
    out:0,fill:0,lift:0,held:1,tilt:8,res:0,skyward:0,marks:0,fog:.085},
  steps:[
    {see:[],keys:[{skyward:1,cam:cam("station",-74,-2,3)},{skyward:0,cam:cam("station",-58,8,2.4)}],move:1.4,hold:2.4},
    {see:[],keys:[{out:.4,tilt:52,cam:cam({station:.6,buoy:.4},-72,8,2.9)},{out:1,tilt:12,cam:cam("buoy",-68,6,3.3)}],move:1.4},
    {see:[],keys:[{res:1,tilt:0,cam:cam("station",-48,6,2.1)},{purge:1,fill:FILL,cam:cam({station:.38,buoy:.62},-55,3,3.2)}],move:1.5,hold:2.6},
    {see:[],keys:[{purge:0,res:0,cam:cam({station:.5,buoy:.5},-70,4,2.9)},{held:0,lift:.6,cam:cam("span",-72,0,4.8)}],move:1.4,hold:1.4},
    {see:[],keys:[{lift:3,marks:1,fog:.05,cam:cam("span",-86,-2,8)},{lift:5.6,cam:cam("span",-90,-4,12)},{lift:7.9,fog:.075,cam:cam("buoy",-76,-22,4)}],move:2.2,hold:1.2},
    {see:[],keys:[{lift:START,tilt:-55,fog:.085,cam:cam("buoy",-76,-10,4)},{fog:.04,cam:cam("span",-90,-3,17)},{tilt:0,fog:.075,cam:cam("buoy",-68,11,4)}],move:2,hold:4.5},
  ],
  hud:s=>s.fill>.05?`Bøya på ${comma(Math.max(0,START-s.lift))} m: ${comma(buoyLitres(Math.max(0,START-s.lift),s.fill))} liter luft`:`Du er på ${START} m`,
};
