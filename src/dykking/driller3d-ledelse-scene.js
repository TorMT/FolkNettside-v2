// What the leading drills have besides the divers: compass, tracks, lines, the lit bottom, the quay.
import {createCord,createLabel,createArrow} from "./driller3d-effekt.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {COURSE,CURRENT,START,GOAL,LANES,SIGHT,circleAt,circleObject,lineObject,heading,degrees,ROLES} from "./driller-ledelse.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {PAR1,DECK} from "./driller3d-ledelse.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

/** Keeps what was made, so it can all be thrown away at once. */
function kit(T,sea){
  const own=[],group=new T.Group();
  const keep=x=>{own.push(x);return x};
  const flat=(colour,more={})=>keep(new T.MeshBasicMaterial({color:colour,toneMapped:false,...more}));
  const solid=(colour,more={})=>keep(new T.MeshStandardMaterial({color:colour,roughness:.6,metalness:.1,...more}));
  const wet=colour=>sea.patch(solid(colour),.4);
  const mesh=(geometry,material,x=0,y=0,z=0,parent=group)=>{
    const m=new T.Mesh(keep(geometry),material);m.position.set(x,y,z);parent.add(m);return m;
  };
  const label=(text,height,x,y,z,style)=>{
    const l=keep(createLabel(T,text,{height,...style}));l.sprite.position.set(x,y,z);group.add(l.sprite);return l.sprite;
  };
  const add=x=>{keep(x);group.add(x.group||x.mesh);return x};
  return {group,keep,flat,solid,wet,mesh,label,add,dispose(){own.forEach(o=>o.dispose?.())}};
}

/** A picture drawn on a canvas that stays in a corner of the view, the same size at every distance. */
function overlay(T,width,height,paint){
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const draw=canvas.getContext("2d"),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const sprite=new T.Sprite(material);sprite.renderOrder=9;
  let shown=null;
  return {group:sprite,
    /** `corner` is -1 for the left, 1 for the right; `tall` is the share of the view's height. */
    place(camera,corner,tall){
      const far=1.2,half=Math.tan(camera.fov*Math.PI/360)*far,h=half*2*tall,w=h*width/height;
      sprite.position.set(corner*(half*camera.aspect-w/2-half*.06),half-h/2-half*.06,-far).applyMatrix4(camera.matrixWorld);
      sprite.scale.set(w,h,1);
    },
    update(key,...args){
      if(key===shown)return;
      shown=key;draw.clearRect(0,0,width,height);paint(draw,...args);map.needsUpdate=true;
    },
    dispose(){map.dispose();material.dispose()},
  };
}
const font=(size,weight=650)=>`${weight} ${size}px system-ui,sans-serif`;

// ---- Compass ----
function compassFace(draw,h){
  const c=200,at=(a,r)=>[c+Math.sin(a*Math.PI/180)*r,c-Math.cos(a*Math.PI/180)*r];
  draw.fillStyle="rgba(5,28,44,.92)";draw.beginPath();draw.arc(c,c,192,0,Math.PI*2);draw.fill();
  draw.strokeStyle="#e8f4fa";draw.lineWidth=8;draw.stroke();
  draw.lineCap="round";
  // The card turns under a fixed mark: what stands at the top is the heading.
  for(let a=0;a<360;a+=15){
    draw.lineWidth=a%45?4:8;draw.beginPath();draw.moveTo(...at(a-h,a%45?164:154));draw.lineTo(...at(a-h,180));draw.stroke();
  }
  draw.textAlign="center";draw.textBaseline="middle";draw.font=font(46,750);
  ["N","Ø","S","V"].forEach((t,i)=>{draw.fillStyle=i?"#e8f4fa":"#ff8a5c";draw.fillText(t,...at(i*90-h,122))});
  // The needle stays with north.
  const needle=(a,colour)=>{draw.fillStyle=colour;draw.beginPath();draw.moveTo(...at(a,96));draw.lineTo(...at(a+90,17));draw.lineTo(...at(a-90,17));draw.fill()};
  needle(-h,"#ff6a3d");needle(180-h,"#8fc3d8");
  draw.fillStyle="#ffffff";draw.beginPath();draw.arc(c,c,12,0,Math.PI*2);draw.fill();
  draw.fillStyle="#ffb35c";draw.beginPath();draw.moveTo(c-26,6);draw.lineTo(c+26,6);draw.lineTo(c,52);draw.fill();
  draw.fillStyle="#08324a";draw.beginPath();draw.roundRect(c-66,c+44,132,54,27);draw.fill();
  draw.fillStyle="#ffffff";draw.font=font(38);draw.fillText(degrees(h),c,c+72);
}

export function compassProps(T,{sea}){
  const k=kit(T,sea),V=(x,y,z)=>new T.Vector3(x,y,z),dial=k.add(overlay(T,400,400,compassFace));
  const ground=(x,z,lift=.06)=>V(x,sea.floor(x,z)+lift,z);
  // The compass in the hands.
  const puck=new T.Group();k.group.add(puck);
  k.mesh(new T.CylinderGeometry(.058,.064,.035,28),k.wet("#1b242b"),0,0,0,puck);
  k.mesh(new T.CylinderGeometry(.047,.047,.006,28),k.flat("#e8f4fa"),0,.019,0,puck);
  k.mesh(new T.ConeGeometry(.012,.042,8).rotateX(-Math.PI/2),k.flat("#ff6a3d"),0,.026,-.021,puck);
  // The track: short strokes on the sand.
  const COUNT=240,track=new T.InstancedMesh(k.keep(new T.BoxGeometry(.11,.02,.13)),k.flat("#ffb35c"),COUNT),dummy=new T.Object3D();
  track.frustumCulled=false;k.group.add(track);
  const flag=([x,z],text,colour)=>{
    const foot=ground(x,z,0),g=new T.Group();g.position.copy(foot);k.group.add(g);
    k.mesh(new T.CylinderGeometry(.022,.022,.8,8),k.flat("#e8f4fa"),0,.4,0,g);
    k.mesh(new T.BoxGeometry(.34,.2,.015),k.flat(colour),.18,.68,0,g);
    k.mesh(new T.TorusGeometry(.3,.025,8,36).rotateX(Math.PI/2),k.flat(colour),0,.05,0,g);
    return {group:g,name:k.label(text,.3,x,foot.y+1.1,z)};
  };
  const start=flag(START,"Start","#e8f4fa"),goal=flag(GOAL,"Mål","#7fe0a8");
  const north=k.label("N",.42,-1.6,-1.8,-3.6,{colour:"#ff8a5c"});
  const way=k.add(createArrow(T,"#ff8a5c",{radius:.03,head:.22}));way.update(ground(-1.6,-2.2,.3),ground(-1.6,-3.3,.3));
  // Arrows that drift over the bottom where there is a current.
  const stream=[...Array(12)].map(()=>k.add(createArrow(T,"#bfe9ff",{radius:.018,head:.17})));
  return {group:k.group,
    update(pose,s,clock,camera){
      const path=s.flow?CURRENT:COURSE,marks=path.track(s.go,.22);
      track.count=Math.min(COUNT,marks.length);
      for(let i=0;i<track.count;i++){
        const [x,z,a,b]=marks[i];
        dummy.position.copy(ground(x,z,.05));dummy.rotation.set(0,Math.atan2(b[0]-a[0],b[1]-a[1]),0);
        dummy.updateMatrix();track.setMatrixAt(i,dummy.matrix);
      }
      track.instanceMatrix.needsUpdate=true;
      puck.position.copy(pose.extra.compass);
      goal.group.visible=goal.name.visible=s.flow>.5;
      // Close up on the diver the names would be in the way.
      start.name.visible=camera.position.distanceTo(start.group.position)>9;
      stream.forEach((arrow,i)=>{
        arrow.group.visible=false;
        if(s.flow<.5)return;
        const x=-2.6+((clock*.7+i*1.7)%6.4),z=-3+(i%4)*1.9+(i%3)*.2;
        arrow.update(ground(x,z,.35),ground(x+.6,z,.35));
      });
      const h=heading(s.yaw);
      dial.update(Math.round(h),h);
      dial.place(camera,1,camera.aspect<1.2?.34:.4);
    },
    dispose(){track.dispose();k.dispose()},
  };
}

// ---- Search ----
const AREA=9,PIXELS=512;
export function searchProps(T,{sea}){
  const k=kit(T,sea),V=(x,y,z)=>new T.Vector3(x,y,z);
  const ground=(x,z,lift=.06)=>V(x,sea.floor(x,z)+lift,z);
  // What has been seen is painted on a sheet that lies on the sand.
  const canvas=document.createElement("canvas");canvas.width=canvas.height=PIXELS;
  const draw=canvas.getContext("2d"),map=k.keep(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;
  const sheet=new T.PlaneGeometry(AREA,AREA,90,90).rotateX(-Math.PI/2);
  {
    const p=sheet.getAttribute("position");
    for(let i=0;i<p.count;i++)p.setY(i,sea.floor(p.getX(i),p.getZ(i))+.045);
  }
  k.mesh(sheet,k.flat("#ffffff",{map,transparent:true,depthWrite:false}));
  const px=v=>(v/AREA+.5)*PIXELS;
  let painted="";
  const paint=(go,lanes)=>{
    const key=`${lanes} ${go.toFixed(3)}`;
    if(key===painted)return;
    painted=key;
    draw.clearRect(0,0,PIXELS,PIXELS);
    // The area to search, darker until it has been seen.
    draw.fillStyle="rgba(2,16,28,.55)";draw.beginPath();
    if(lanes)draw.roundRect(px(-3.5),px(-1.55),px(3.5)-px(-3.5),px(2.55)-px(-1.55),24);
    else draw.arc(PIXELS/2,PIXELS/2,px(3.85)-px(0),0,Math.PI*2);
    draw.fill();
    draw.strokeStyle="rgba(255,179,92,.62)";draw.lineWidth=SIGHT*2/AREA*PIXELS;draw.lineCap="round";draw.lineJoin="round";draw.beginPath();
    const step=lanes?.1:.008,end=Math.max(.001,go);
    for(let g=0;g<=end+step;g+=step){
      const [x,z]=(lanes?LANES.at:circleAt)(Math.min(g,end));
      g?draw.lineTo(px(x),px(z)):draw.moveTo(px(x),px(z));
    }
    draw.stroke();map.needsUpdate=true;
  };
  // Weights and lines.
  const weight=()=>{
    const g=new T.Group();k.group.add(g);
    k.mesh(new T.CylinderGeometry(.13,.17,.16,16),k.wet("#5f7f8f"),0,.08,0,g);
    k.mesh(new T.TorusGeometry(.07,.018,8,20),k.wet("#c4d9e3"),0,.22,0,g);
    return g;
  };
  const middle=weight(),ends=[weight(),weight()];
  const cord=k.add(createCord(T,{radius:.014,points:40}));
  // What is looked for: a small camera that was lost.
  const thing=new T.Group();k.group.add(thing);
  k.mesh(new T.BoxGeometry(.3,.19,.16),k.flat("#ffd24a"),0,.1,0,thing);
  k.mesh(new T.CylinderGeometry(.065,.065,.07,20).rotateX(Math.PI/2),k.flat("#14181c"),0,.1,.1,thing);
  const ring=k.mesh(new T.TorusGeometry(.34,.025,8,40).rotateX(Math.PI/2),k.flat("#ffffff"),0,.08,0,thing);
  const found=k.label("Funnet",.34,0,0,0);
  return {group:k.group,
    update(pose,s,clock){
      const lanes=s.lanes>.5;
      paint(s.go,lanes);
      const [ox,oz]=lanes?lineObject:circleObject,[x,z]=(lanes?LANES.at:circleAt)(s.go);
      thing.position.copy(ground(ox,oz,0));
      const near=Math.hypot(x-ox,z-oz);
      // It comes into sight when the diver has come close enough on the last round.
      const seen=s.go>(lanes?LANES.total-6:3.3)&&near<SIGHT+.3;
      thing.visible=seen;found.visible=seen;
      found.position.copy(ground(ox,oz,.75));
      ring.scale.setScalar(1+Math.sin(clock*3)*.08);
      middle.visible=!lanes;
      ends.forEach((end,i)=>{end.visible=lanes;end.position.copy(ground(i?3.3:-3.3,z,0))});
      if(lanes){
        cord.update([...Array(11)].map((_,i)=>ground(-3.3+i*.66,z,.16)));
      }else{
        middle.position.copy(ground(0,0,0));
        const from=ground(0,0,.22),to=pose.extra.grip,mid=from.clone().lerp(to,.5);
        cord.update([from,from.clone().lerp(mid,.5),mid,mid.clone().lerp(to,.5),to]);
      }
    },
    dispose(){k.dispose()},
  };
}

// ---- The quay ----
const clockText=kl=>`11:${String(Math.round(kl)).padStart(2,"0")}`;
/** The dive leader's board and watch, as held in front of the reader. */
function board(draw,s,small){
  // A phone gets a narrower board without the time down, with figures large enough to read.
  const width=small?400:560,clock=width-50,due=small?170:280,out=small?300:440;
  draw.fillStyle="rgba(5,28,44,.92)";draw.beginPath();draw.roundRect(0,0,width,300,28);draw.fill();
  draw.textBaseline="middle";draw.textAlign="left";
  draw.fillStyle="#ffffff";draw.font=font(54,750);draw.fillText(clockText(s.kl),28,48);
  // The watch beside the figures.
  const hand=(turn,length,thick)=>{draw.lineWidth=thick;draw.beginPath();draw.moveTo(clock,48);draw.lineTo(clock+Math.sin(turn*Math.PI*2)*length,48-Math.cos(turn*Math.PI*2)*length);draw.stroke()};
  draw.strokeStyle="#ffffff";draw.lineCap="round";draw.lineWidth=4;draw.beginPath();draw.arc(clock,48,34,0,Math.PI*2);draw.stroke();
  hand((11+s.kl/60)/12,16,6);hand(s.kl/60,26,4);
  draw.font=font(small?34:28);draw.fillStyle="#b9d3df";
  if(!small)draw.fillText("Ned",170,104);
  draw.fillText(small?"Innen":"Opp innen",due,104);draw.fillText("Oppe",out,104);
  const row=(y,name,down,by,up,colour)=>{
    draw.font=font(small?40:34);draw.fillStyle="#ffffff";draw.fillText(name,28,y);draw.fillText(by,due,y);
    if(!small)draw.fillText(down,170,y);
    draw.fillStyle=colour;draw.fillText(up,out,y);
  };
  row(150,"Par 1","11:05","11:40","nei","#ff8a5c");
  row(200,"Par 2","11:15","11:50",s.home>.95?"11:46":"nei",s.home>.95?"#7fe0a8":"#ffffff");
  const note=s.home>.95?"Alle andre er talt opp":s.o2>.5?"Oksygen klar 11:45":s.send>.5?"Beredskapsdykker ute 11:43":s.call>.5?"113 ringt 11:42":s.look>.5?"Bobler sett 11:41":"";
  draw.fillStyle="#ffb35c";draw.font=font(small?27:30);draw.fillText(note,28,262);
}

export function shoreProps(T,{sea,cast}){
  const k=kit(T,sea),V=(x,y,z)=>new T.Vector3(x,y,z),boards=[k.add(overlay(T,560,300,board)),k.add(overlay(T,400,300,board))];
  // The quay: planks over posts.
  const woods=[k.solid("#8a6a48"),k.solid("#7a5c3e"),k.solid("#93754f")];
  for(let i=0;i<16;i++)k.mesh(new T.BoxGeometry(.39,.09,3),woods[i%3],-4.6+i*.41,DECK-.045,1.9);
  k.mesh(new T.BoxGeometry(6.6,.16,.14),k.solid("#5d452f"),-1.52,DECK-.13,.44);
  for(const x of [-4.6,-2.6,-.6,1.6])k.mesh(new T.CylinderGeometry(.11,.11,3.4,12),k.solid("#4c3a2a"),x,DECK-1.75,.55);
  // Flag A: white at the pole, blue with a swallow tail.
  const pole=new T.Group();pole.position.set(1.7,DECK,.65);k.group.add(pole);
  k.mesh(new T.CylinderGeometry(.025,.03,2.1,10),k.solid("#d7e2e8"),0,1.05,0,pole);
  const cloth=new T.Group();cloth.position.y=1.78;pole.add(cloth);
  const sheet=(points,colour)=>{
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    k.mesh(new T.ShapeGeometry(shape),k.flat(colour,{side:T.DoubleSide}),0,0,0,cloth);
  };
  sheet([[.02,-.28],[.38,-.28],[.38,.28],[.02,.28]],"#ffffff");
  sheet([[.38,-.28],[.82,-.28],[.62,0],[.82,.28],[.38,.28]],"#1f6fd0");
  // Oxygen: an open case with the cylinder in it.
  const o2=new T.Group();o2.position.set(-1.15,DECK,1.15);o2.rotation.y=.25;k.group.add(o2);
  k.mesh(new T.BoxGeometry(.62,.2,.42),k.solid("#1f7a55"),0,.1,0,o2);
  k.mesh(new T.CylinderGeometry(.075,.075,.42,18).rotateZ(Math.PI/2),k.solid("#eef4f6"),-.02,.22,0,o2);
  k.mesh(new T.CylinderGeometry(.04,.04,.09,12).rotateZ(Math.PI/2),k.solid("#7fe0a8"),.23,.22,0,o2);
  const lid=new T.Group();lid.position.set(0,.2,-.21);o2.add(lid);
  k.mesh(new T.BoxGeometry(.62,.07,.42),k.solid("#279366"),0,.035,.21,lid);
  const o2name=k.label("Oksygen",.14,-1.15,DECK+.75,1.15);
  // A phone on a crate, and the watch beside the board.
  k.mesh(new T.BoxGeometry(.4,.32,.4),k.solid("#3b4a52"),-.3,DECK+.16,1.25);
  k.mesh(new T.BoxGeometry(.11,.025,.2),k.solid("#14181c"),-.3,DECK+.335,1.25);
  const calling=k.label("Ringer 113",.18,-.3,DECK+.75,1.25,{colour:"#ffb35c"});
  const names=[k.label("Par 1: bobler",.24,PAR1[0],.55,PAR1[1],{colour:"#ffb35c"}),k.label("Par 2",.22,3.6,.75,-3),
    k.label("Beredskapsdykker",.15,0,0,0)];
  // Rings where air breaks the surface.
  const boil=[...Array(4)].map(()=>k.mesh(new T.TorusGeometry(1,.07,6,40).rotateX(Math.PI/2),k.flat("#eaf9ff",{transparent:true,depthWrite:false}),PAR1[0],.02,PAR1[1]));
  const spots=[...Array(18)].map(()=>k.mesh(new T.SphereGeometry(.05,10,8),k.flat("#f4fbff"),0,0,0));
  const cord=k.add(createCord(T,{radius:.016,points:40}));
  const standby=cast.divers[0],fins=Object.entries(standby.meshes).filter(([n])=>n.startsWith("Finne")).flatMap(([,list])=>list);
  return {group:k.group,
    update(pose,s,clock,camera){
      // The standby diver carries the fins until in the water.
      for(const fin of fins)fin.visible=s.send>.2;
      boil.forEach((ring,i)=>{
        const u=(clock*.45+i/4)%1;
        ring.scale.setScalar(.12+u*.75);ring.material.opacity=(1-u)*(s.look>.5?1:.6);
      });
      spots.forEach((p,i)=>{
        const u=(clock*1.3+i*.37)%1,a=i*2.4,r=.04+(i%5)*.06;
        p.position.set(PAR1[0]+Math.cos(a)*r,.02,PAR1[1]+Math.sin(a)*r);p.scale.setScalar(Math.sin(Math.PI*u)*(.5+(i%3)*.3));
      });
      cloth.rotation.y=Math.sin(clock*1.6)*.16;
      lid.rotation.x=-1.9*s.o2;
      o2name.visible=s.o2>.5;calling.visible=s.call>.5;
      names[0].visible=s.look>.5;names[2].visible=s.send<.9;
      const head=standby.from("Hode",0,.1,.85);
      names[2].position.set(head.x,head.y+.38,head.z);
      const hips=cast.divers[1].from("Hofte",0,0,0).lerp(cast.divers[2].from("Hofte",0,0,0),.5);
      names[1].position.set(hips.x,Math.max(.8,hips.y+1.4),hips.z);
      // The line runs from the quay to the diver's chest.
      cord.mesh.visible=s.send>.08;
      if(cord.mesh.visible){
        const from=V(-.4,DECK+.05,.55),to=standby.from("Bryst",0,-.1,.3),mid=from.clone().lerp(to,.5);
        mid.y=Math.min(mid.y,.05);
        cord.update([from,from.clone().lerp(mid,.5),mid,mid.clone().lerp(to,.5),to]);
      }
      const small=camera.aspect<1.2,card=boards[Number(small)];
      boards.forEach(b=>b.group.visible=b===card);
      card.update([Math.round(s.kl),s.look>.5,s.call>.5,s.send>.5,s.o2>.5,s.home>.95].join(),s,small);
      card.place(camera,-1,small?.28:.3);
    },
    dispose(){k.dispose()},
  };
}

// ---- Names in the team ----
export function teamProps(T,{sea,cast}){
  const k=kit(T,sea);
  const tags=cast.divers.map((_,i)=>({
    name:k.label(`Dykker ${i+1}`,.17,0,0,0),
    roles:ROLES.map((role,r)=>k.label(role,.15,0,0,0,r?{}:{colour:"#23150a",back:"#ffb35c"})),
  }));
  return {group:k.group,
    update(pose,s,clock,camera){
      cast.divers.forEach((d,i)=>{
        const head=d.from("Hode",0,.07,.78),{name,roles}=tags[i],role=s.roles[i]??"";
        // The same size on the screen however far off the camera is.
        const grow=Math.max(.8,Math.min(1.7,camera.position.distanceTo(head)/5.4*(camera.aspect<1.2?1.05:1)));
        // While two share gas their heads are close, so their names move apart.
        const aside=[-.42,.42,0][i]*Math.min(1,s.share*2.2);
        const put=(sprite,lift,tall)=>{
          sprite.position.set(head.x+aside,head.y+lift*grow,head.z);
          const map=sprite.material.map.image;sprite.scale.set(tall*grow*map.width/map.height,tall*grow,1);
        };
        put(name,.62,.17);
        roles.forEach((sprite,r)=>{sprite.visible=String(r)===role;put(sprite,.42,.15)});
      });
    },
    dispose(){k.dispose()},
  };
}
