// The one 3D picture of the technique page: the same diver in the same sea for every tab and condition.
import {createDiver,loadThree} from "./dykker3d.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {createSea,createBubbleModel,createBubbleMesh} from "./hav3d.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {hosePath} from "./driller3d.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {moveWaterLight} from "./water-light.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {poseDiver,approach,goalFor,liftOffset,PIVOT as PIVOTZ} from "./teknikk-poser.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {loop} from "./teknikk-spark.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";

const SEGMENTS=44,SIDES=8;
/** A hose whose line moves every frame, without new buffers. */
function createTube(T,material,radius){
  const geometry=new T.BufferGeometry(),count=(SEGMENTS+1)*(SIDES+1),index=[];
  const position=new T.BufferAttribute(new Float32Array(count*3),3),normal=new T.BufferAttribute(new Float32Array(count*3),3);
  for(let i=0;i<SEGMENTS;i++)for(let j=0;j<SIDES;j++){const a=i*(SIDES+1)+j,b=a+SIDES+1;index.push(a,a+1,b,b,a+1,b+1)}
  geometry.setAttribute("position",position);geometry.setAttribute("normal",normal);geometry.setIndex(index);
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
  const t=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3(),o=new T.Vector3();
  return {mesh,update(points){
    for(let i=0;i<=SEGMENTS;i++){
      const p=points[i];
      t.subVectors(points[Math.min(SEGMENTS,i+1)],points[Math.max(0,i-1)]).normalize();
      if(!i)n.set(0,0,1).cross(t).lengthSq()<1e-4&&n.set(1,0,0).cross(t);
      n.addScaledVector(t,-n.dot(t)).normalize();b.crossVectors(t,n);
      for(let j=0;j<=SIDES;j++){
        const a=j/SIDES*Math.PI*2,k=i*(SIDES+1)+j;
        o.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));
        normal.setXYZ(k,o.x,o.y,o.z);position.setXYZ(k,p.x+o.x*radius,p.y+o.y*radius,p.z+o.z*radius);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  }};
}

function textSprite(T,text,colour="#d5e8f0"){
  const canvas=document.createElement("canvas");canvas.width=192;canvas.height=80;
  const c=canvas.getContext("2d");c.font="600 52px system-ui,sans-serif";c.textBaseline="middle";c.fillStyle=colour;c.fillText(text,8,42);
  const map=new T.CanvasTexture(canvas),sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,fog:false}));
  sprite.scale.set(.36,.15,1);return sprite;
}

/** shift() is how far right of the middle the diver stands, as a part of the width. */
export async function createStage(canvas,{shift=()=>0,lost=()=>{}}={}){
  const T=await loadThree();
  // Fails here when the browser has no WebGL.
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
  let diver;
  try{diver=await createDiver({suit:"#132c4c",panel:"#d9741f",fins:"#e8913a",T})}catch(error){renderer.dispose();throw error}
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.6,.06,90),sea=createSea(T);
  scene.add(sea.group,diver.group,...diver.valves);
  const sky=sea.group.children[0],fog=sea.fog.value;
  const lamps=sea.group.children.filter(o=>o.isLight).map(light=>({light,power:light.intensity,colour:light.color.clone(),ground:light.groundColor?.clone()}));
  // The glints from the waves do not come from the lamps, so they are turned down one material at a time.
  const glints=[];
  const patch=(material,light,cloth)=>{
    if(material.userData.dySea)return material;
    sea.patch(material,light,cloth);
    const before=material.onBeforeCompile;
    material.onBeforeCompile=shader=>{before(shader);if(shader.uniforms.dyLight)glints.push({uniform:shader.uniforms.dyLight,value:shader.uniforms.dyLight.value})};
    return material;
  };
  sea.group.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial)return;
    const before=o.material.onBeforeCompile;
    o.material.onBeforeCompile=shader=>{before.call(o.material,shader);if(shader.uniforms.dyLight)glints.push({uniform:shader.uniforms.dyLight,value:shader.uniforms.dyLight.value})};
  });
  for(const root of [diver.group,...diver.valves])root.traverse(o=>{
    if(!o.isMesh)return;
    if(o.material.transparent){o.material.opacity=Math.min(o.material.opacity,.22);o.material.depthWrite=false;o.renderOrder=2}
    let part=o;
    while(part&&!/^Ansikt/.test(part.userData?.body||part.name))part=part.parent;
    patch(o.material,.42,!part);
  });
  const own=[],keep=x=>{own.push(x);return x};
  const add=(object,parent=scene)=>{parent.add(object);return object};
  const flat=(color,more={})=>keep(new T.MeshBasicMaterial({color,fog:false,...more}));

  const hoseMaterial=patch(new T.MeshStandardMaterial({color:"#14181c",roughness:.5,metalness:.1}),.3);
  const tubes=[.0098,.0085].map(radius=>{const tube=createTube(T,hoseMaterial,radius);scene.add(tube.mesh);keep(tube.mesh.geometry);return tube});

  // The wing swells round its own middle, and glows orange with the air in it.
  const wing=new T.Group(),wingMaterials=[];
  {
    const node=diver.nodes.Vinge,bone=node.parent;
    diver.group.updateMatrixWorld(true);
    const middle=bone.worldToLocal(new T.Box3().setFromObject(diver.meshes.Vinge?.[0]||node).getCenter(V()));
    wing.position.copy(middle);bone.add(wing);wing.add(node);node.position.sub(middle);
    for(const mesh of diver.meshes.Vinge||[])wingMaterials.push(mesh.material);
    for(const material of wingMaterials)material.emissive.set("#ff8a1f");
  }

  // Water moving past: specks that all go the same way.
  const COUNT=320,seeds=new Float32Array(COUNT*3);
  let s=5;const random=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<seeds.length;i++)seeds[i]=random()*5;
  const flowGeometry=keep(new T.BufferGeometry());flowGeometry.setAttribute("position",new T.BufferAttribute(seeds,3));
  const flowUniforms={offset:{value:V()},size:{value:14},strength:{value:0}};
  const flow=add(new T.Points(flowGeometry,keep(new T.ShaderMaterial({uniforms:flowUniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform vec3 offset;uniform float size;varying float vA;
      void main(){vec3 p=mod(position+offset,5.)-2.5;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
        vA=smoothstep(2.5,1.6,max(abs(p.x),max(abs(p.y),abs(p.z))))*smoothstep(.4,1.2,-v.z);gl_PointSize=min(6.,size/max(-v.z,.2));}`,
    fragmentShader:`uniform float strength;varying float vA;void main(){gl_FragColor=vec4(.75,.92,.97,smoothstep(.5,.15,length(gl_PointCoord-.5))*vA*strength);}`}))));
  flow.frustumCulled=false;

  // Soft clouds: sand stirred from the bottom, and water thrown back by a kick.
  const PUFFS=260,puffPosition=new Float32Array(PUFFS*3),puffLook=new Float32Array(PUFFS*2);
  const puffGeometry=keep(new T.BufferGeometry());
  puffGeometry.setAttribute("position",new T.BufferAttribute(puffPosition,3));puffGeometry.setAttribute("look",new T.BufferAttribute(puffLook,2));
  const puffUniforms={tone:{value:new T.Color()},scale:{value:600}};
  const cloud=(colour)=>{
    const uniforms={tone:{value:new T.Color(colour)},scale:puffUniforms.scale};
    const geometry=keep(puffGeometry.clone()),points=add(new T.Points(geometry,keep(new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
      vertexShader:`attribute vec2 look;uniform float scale;varying float vA;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
        vA=look.y;gl_PointSize=min(160.,look.x*scale/max(-v.z,.2));}`,
      fragmentShader:`uniform vec3 tone;varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(tone,smoothstep(.5,.05,r)*vA);}`}))));
    points.frustumCulled=false;points.renderOrder=3;
    let list=[];
    return {
      add(p,velocity,size,alpha,life){list.push({p:p.clone(),velocity,size,alpha,life,age:0});if(list.length>PUFFS)list.shift()},
      step(delta){
        for(const q of list){q.age+=delta;q.p.addScaledVector(q.velocity,delta);q.velocity.multiplyScalar(Math.exp(-delta*.9))}
        list=list.filter(q=>q.age<q.life);
        const at=geometry.attributes.position,look=geometry.attributes.look;
        list.forEach((q,i)=>{const t=q.age/q.life;at.setXYZ(i,q.p.x,q.p.y,q.p.z);look.setXY(i,q.size*(.5+t*1.6),q.alpha*Math.min(1,q.age*5)*(1-t))});
        geometry.setDrawRange(0,list.length);at.needsUpdate=look.needsUpdate=true;
      },
      clear(){list=[];geometry.setDrawRange(0,0)},
    };
  };
  const silt=cloud("#c2ab7c"),wake=cloud("#bfeaff");

  // Forces: an arrow of length 1 that is stretched.
  const arrow=colour=>{
    const group=new T.Group(),material=flat(colour,{depthTest:false,transparent:true,opacity:.92});
    const shaft=add(new T.Mesh(keep(new T.CylinderGeometry(.022,.022,1,12).translate(0,.5,0)),material),group);
    const head=add(new T.Mesh(keep(new T.ConeGeometry(.072,.17,20).translate(0,.085,0)),material),group);
    shaft.renderOrder=head.renderOrder=6;
    add(group);
    return {group,set(at,length){group.position.copy(at);group.scale.y=Math.sign(length)||1;const l=Math.abs(length);shaft.scale.y=l;head.position.y=l}};
  };
  const up=arrow("#ffb35c"),down=arrow("#ffffff");

  // The line with a mark for every second metre; it slides past as the depth changes.
  const METRE=.3,line=add(new T.Group());line.position.set(.7,0,1.08);
  const ropeMaterial=flat("#8fb8ca");
  add(new T.Mesh(keep(new T.CylinderGeometry(.008,.008,9,8)),ropeMaterial),line);
  const ring=keep(new T.TorusGeometry(.04,.012,8,20).rotateX(Math.PI/2));
  const marks=[...Array(16)].map((_,i)=>{
    const depth=i*2,group=add(new T.Group(),line);
    add(new T.Mesh(ring,ropeMaterial),group);
    const label=textSprite(T,`${depth} m`);label.position.set(0,.02,-.25);add(label,group);
    keep(label.material);keep(label.material.map);
    return {depth,group};
  });
  const band=add(new T.Mesh(keep(new T.CylinderGeometry(.11,.11,METRE,24,1,true)),flat("#ffb35c",{transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide})),line);

  // Centre of weight (dark, with a cross) and of lift (orange), with the line between them and the plumb line.
  const points=add(new T.Group());
  const dot=(radius,colour,order)=>{const mesh=add(new T.Mesh(keep(new T.SphereGeometry(radius,24,16)),flat(colour,{depthTest:false,transparent:true})),points);mesh.renderOrder=order;return mesh};
  const rimG=dot(.082,"#ffffff",7),weight=dot(.062,"#062230",8),rimB=dot(.082,"#ffffff",7),lift=dot(.062,"#ffb35c",8);
  const rod=add(new T.Mesh(keep(new T.CylinderGeometry(.012,.012,1,8).translate(0,.5,0)),flat("#ffffff",{depthTest:false,transparent:true})),points);rod.renderOrder=6;
  const plumb=add(new T.Mesh(keep(new T.CylinderGeometry(.004,.004,2,6)),flat("#ffffff",{depthTest:false,transparent:true,opacity:.35})),points);plumb.renderOrder=6;

  // Pebbles on the bottom that slide past: how fast the diver gets over the ground.
  const pebbles=add(new T.InstancedMesh(keep(new T.IcosahedronGeometry(1,1)),patch(new T.MeshStandardMaterial({color:"#9a9c86",roughness:.95,metalness:0}),.5),140));
  pebbles.frustumCulled=false;
  const stones=[...Array(140)].map(()=>({x:(random()-.5)*6,z:random()*12,r:.02+random()*random()*.085,turn:random()*6}));
  const dummy=new T.Object3D();let travelled=0;

  // Kelp that bends the way the current goes.
  const blade=keep(new T.PlaneGeometry(1,1,1,10).translate(0,.5,0));
  {
    const at=blade.getAttribute("position");
    for(let i=0;i<at.count;i++){const y=at.getY(i);at.setX(i,at.getX(i)*Math.sin(Math.PI*(.1+y*.85))*.17);at.setZ(i,y*y*-.35)}
    blade.computeVertexNormals();
  }
  const kelp=add(new T.InstancedMesh(blade,patch(new T.MeshStandardMaterial({color:"#2f6e3a",roughness:.7,metalness:0,side:T.DoubleSide}),.35,false),40));
  kelp.frustumCulled=false;
  const strands=[...Array(40)].map((_,i)=>({x:(i%2?.5:-.7)+(random()-.5)*1.6,z:random()*12,tall:.5+random()*.8,phase:random()*6}));

  // Something red, to see what the water does to the colour.
  const float=add(new T.Group());
  const red=keep(new T.MeshStandardMaterial({color:"#e01a12",roughness:.55,metalness:0}));
  add(new T.Mesh(keep(new T.CapsuleGeometry(.085,.24,8,20)),red),float);
  const cord=add(new T.Mesh(keep(new T.CylinderGeometry(.004,.004,1,6).translate(0,.5,0)),flat("#9fbccb")),float);

  // The dive light in the right hand: a real light, and a faint cone where it goes through the water.
  const torch=add(new T.SpotLight("#fff4d8",0,0,.34,.55,1.3));add(torch.target);
  const lamp=add(new T.Group());
  add(new T.Mesh(keep(new T.CylinderGeometry(.032,.026,.13,16).rotateX(Math.PI/2)),patch(new T.MeshStandardMaterial({color:"#20272c",roughness:.4,metalness:.4}),.2,false)),lamp);
  const glass=add(new T.Mesh(keep(new T.CircleGeometry(.029,20).translate(0,0,.067)),flat("#fff4c8")),lamp);
  const beam=add(new T.Mesh(keep(new T.ConeGeometry(.85,2.6,40,1,true).translate(0,-1.3,0).rotateX(-Math.PI/2)),keep(new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{strength:{value:.2}},
    vertexShader:`varying float vAt;varying vec3 vN,vV;void main(){vAt=position.z/2.6;vec4 w=modelMatrix*vec4(position,1.);
      vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float strength;varying float vAt;varying vec3 vN,vV;void main(){
      float soft=pow(abs(dot(normalize(vN),normalize(vV))),1.6);gl_FragColor=vec4(1.,.95,.8,soft*(1.-vAt)*(1.-vAt)*strength);}`}))),lamp);
  beam.renderOrder=4;

  // A wreck on the bottom: hull with portholes, a rail, a fallen mast and a net that has caught on it.
  const wreck=add(new T.Group());
  {
    const rust=patch(new T.MeshStandardMaterial({color:"#5d6a58",roughness:.9,metalness:0}),.5);
    const dark=patch(new T.MeshStandardMaterial({color:"#0d1c22",roughness:1,metalness:0}),.1,false);
    const side=new T.Shape();
    side.moveTo(-2.5,0);side.bezierCurveTo(-2.7,.5,-2.8,.9,-3,1.25);side.lineTo(-1.1,.95);side.lineTo(-.9,.55);side.lineTo(-.55,.8);
    side.lineTo(-.3,.45);side.bezierCurveTo(.5,.8,1.6,.9,2.9,1.35);side.bezierCurveTo(2.5,.6,2,.15,1.4,0);
    const hull=add(new T.Mesh(keep(new T.ExtrudeGeometry(side,{depth:1,bevelEnabled:true,bevelSize:.12,bevelThickness:.16,bevelSegments:3,curveSegments:24})),rust),wreck);
    // The profile is drawn along x; turn it to lie along the diver, with its broad side to the camera.
    hull.rotation.y=-Math.PI/2;
    const port=keep(new T.TorusGeometry(.085,.022,10,24)),hole=keep(new T.CircleGeometry(.085,24));
    for(const z of [-2,-1.5,.4,.95,1.5]){
      const ring=add(new T.Mesh(port,rust),wreck),inside=add(new T.Mesh(hole,dark),wreck);
      for(const mesh of [ring,inside]){mesh.position.set(-1.18,.48,z);mesh.rotation.y=-Math.PI/2}
    }
    const rod=(from,to,r)=>{
      const way=to.clone().sub(from),mesh=add(new T.Mesh(keep(new T.CylinderGeometry(r,r,way.length(),10)),rust),wreck);
      mesh.position.copy(from).addScaledVector(way,.5);mesh.quaternion.setFromUnitVectors(V(0,1,0),way.normalize());
    };
    const rail=[V(-1,1.32,.3),V(-1,1.38,.85),V(-1,1.45,1.4),V(-1,1.57,1.95),V(-1,1.7,2.5)];
    rail.forEach((p,i)=>{rod(V(p.x,p.y-.45,p.z),p,.022);if(i)rod(rail[i-1],p,.018)});
    rod(V(-.5,.6,-.4),V(.2,1.9,-2),.07);rod(V(-.55,1.5,-1.5),V(.75,1.55,-1.25),.035);
    const knots=[];
    const corner=(u,v)=>V(-1.25-Math.sin(v*3.14)*.12,1.3-v*1.28+Math.sin(u*3.14)*(1-v)*.1-Math.sin(u*9)*v*.04,1.1+u*1.5+v*Math.sin(u*5)*.12);
    for(let i=0;i<=12;i++)for(let j=0;j<=9;j++){
      if(i<12)knots.push(corner(i/12,j/9),corner((i+1)/12,j/9));
      if(j<9)knots.push(corner(i/12,j/9),corner(i/12,(j+1)/9));
    }
    add(new T.LineSegments(keep(new T.BufferGeometry().setFromPoints(knots)),keep(new T.LineBasicMaterial({color:"#8fa8a2",transparent:true,opacity:.6}))),wreck);
  }

  const bubbles=createBubbleModel(200),bubbleMesh=createBubbleMesh(T,200);scene.add(bubbleMesh.mesh);
  let vent=0;

  let width=0,height=0,ratio=0,quality=1,average=16,frames=0,last=0,disposed=false,spec=null,mode="",since=9,offset=null;
  const drag={az:0,el:0,held:null};
  const press=e=>{if(e.button>0)return;drag.held=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId)};
  const move=e=>{
    if(!drag.held)return;
    drag.az-=(e.clientX-drag.held[0])*.008;drag.el=Math.max(-.8,Math.min(1.2,drag.el+(e.clientY-drag.held[1])*.006));
    drag.held=[e.clientX,e.clientY];view.onDrag?.();
  };
  const release=()=>{drag.held=null};
  const keys=e=>{
    const step={ArrowLeft:[.25,0],ArrowRight:[-.25,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];
    if(!step)return;
    e.preventDefault();drag.az+=step[0];drag.el=Math.max(-.8,Math.min(1.2,drag.el+step[1]));view.onDrag?.();
  };
  const gone=e=>{e.preventDefault();lost()};
  const listeners=[["pointerdown",press],["pointermove",move],["pointerup",release],["pointercancel",release],["keydown",keys],["webglcontextlost",gone]];
  for(const [name,f] of listeners)canvas.addEventListener(name,f);

  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    const wanted=Math.max(.45,Math.min(globalThis.devicePixelRatio||1,1.75)*quality);
    if(w!==width||h!==height||wanted!==ratio){
      width=w;height=h;ratio=wanted;
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;
    }
    camera.setViewOffset(w,h,-shift()*w,0,w,h);
    puffUniforms.scale.value=h*ratio*1.7;flowUniforms.size.value=14*ratio;
    return true;
  }
  // Slow machines get fewer pixels.
  function adapt(){
    const now=performance.now();
    if(last&&now-last<400)average+=(now-last-average)*.2;
    last=now;
    if(++frames<12)return;
    frames=0;
    if(average>42&&quality>.45)quality=Math.max(.45,quality*.72);
    else if(average<20&&quality<1)quality=Math.min(1,quality*1.15);
  }

  const body=()=>diver.from("Bryst",0,-.1,.3);
  function arrange(state,clock){
    const breath=state.mode==="buoy"?state.buoy.breath*.8+Math.sin(clock*1.5)*.25:Math.sin(clock*1.5)*.5;
    poseDiver(T,diver,spec,clock,breath);
    const head=diver.quat("Hode"),chest=diver.quat("Bryst");
    diver.valves[0].position.copy(diver.at("Feste munn"));diver.valves[0].quaternion.copy(head);
    diver.valves[1].position.copy(diver.at("Feste reserve"));diver.valves[1].quaternion.copy(chest);
    diver.valves.forEach((valve,k)=>{
      valve.updateMatrixWorld(true);
      const start=diver.at(k?"Feste slange V":"Feste slange H"),end=V(-.058,-.002,.04).applyQuaternion(valve.quaternion).add(valve.position);
      const inlet=end.clone().add(V(-.055,0,0).applyQuaternion(valve.quaternion)),dir=(a,b,c)=>V(a,b,c).applyQuaternion(chest);
      const at=(x,y,z)=>diver.from("Bryst",x,y,z),first=start.clone().add(dir(k?.035:-.055,.005,-.01));
      const route=k?[at(-.1,.1,.61),at(-.18,-.02,.62)]:[at(-.19,.11,.5),at(-.23,-.07,.4),at(-.2,-.16,.6)];
      tubes[k].update(hosePath(T,[start,first,...route,inlet,end],k?.7:1.05,(k?dir(-1,-.15,.2):dir(-.45,-1,0)).normalize()));
    });
  }

  let owedSilt=0,owedWake=0;
  // Where the water goes: clear clouds from the fins, and sand if it goes down to the bottom.
  function kickWater({kick,u},delta){
    const power=loop(kick.thrust,u);
    if(power<.15)return;
    const flutter=kick.id==="flutter",down=((u%1)+1)%1<.5;
    // In the flutter kick only the leg on its way down pushes.
    const sides=flutter?[down?"H":"V"]:["V","H"];
    owedWake+=delta*power*26;owedSilt+=flutter?delta*24:0;
    const tip=s=>diver.from(`Finne${s}`,(s==="V"?1:-1)*.15,.2,-1.05);
    for(;owedWake>=1;owedWake--)for(const s of sides){
      const out=flutter?0:(s==="V"?1:-1)*.2,jitter=()=>(random()-.5)*.18;
      wake.add(tip(s),V(out+jitter(),-kick.push[1]*.7+jitter(),kick.push[0]*.85+jitter()),.085,.34,1.1);
    }
    for(;owedSilt>=1;owedSilt--)for(const s of sides){
      const from=tip(s),x=from.x+(random()-.5)*.5,z=from.z+.3-random()*.6;
      silt.add(V(x,sea.floor(x,z)+spec.floor+.05,z),V((random()-.5)*.25,.12+random()*.22,-.1-random()*.3),.32+random()*.3,.66,4);
    }
  }

  function extras(state,clock,delta){
    const buoy=state.mode==="buoy"?state.buoy:null;
    const litres=buoy?buoy.litres:3;
    const swell=.82+Math.min(1,litres/9)*.95;
    wing.scale.set(swell,.6+swell*.45+Math.min(1,litres/9)*.5,.92+swell*.08);
    for(const material of wingMaterials)material.emissiveIntensity=buoy?Math.min(.75,litres/8):0;
    up.group.visible=down.group.visible=Boolean(buoy);
    if(buoy){
      // Three kilos on both sides stand for the diver itself, so that neither arrow is ever gone.
      const middle=body();
      up.set(middle.clone().add(V(0,.24,0)),.1+(3+litres+buoy.breath)*.085);
      down.set(middle.clone().add(V(0,-.3,0)),-(.1+(3+buoy.extra)*.085));
    }
    line.visible=Boolean(state.line);
    if(line.visible){
      for(const mark of marks){mark.group.position.y=(spec.depth-mark.depth)*METRE;mark.group.visible=Math.abs(mark.group.position.y)<3}
      band.visible=state.target!=null;
      if(band.visible){band.position.y=(spec.depth-state.target)*METRE;band.material.color.set(state.inside?"#7fe0a8":"#ffb35c")}
    }
    points.visible=state.mode==="trim";
    if(points.visible){
      const g=V(-.3,-.1,PIVOTZ),[along,rise]=liftOffset(state.trim,spec.pitch),to=V(0,rise,along);
      rimG.position.copy(g);weight.position.copy(g);rimB.position.copy(g).add(to);lift.position.copy(rimB.position);
      rod.position.copy(g);rod.scale.y=to.length();rod.quaternion.setFromUnitVectors(V(0,1,0),to.clone().normalize());
      plumb.position.copy(g);
    }
    pebbles.visible=state.ground!=null;
    if(pebbles.visible){
      travelled+=state.ground*delta;
      stones.forEach((stone,i)=>{
        const z=((stone.z+travelled)%12+12)%12-6;
        dummy.position.set(stone.x,sea.floor(stone.x,z)+spec.floor+stone.r*.3,z);dummy.rotation.set(0,stone.turn,0);
        dummy.scale.set(stone.r*1.3,stone.r*.6,stone.r);dummy.updateMatrix();pebbles.setMatrixAt(i,dummy.matrix);
      });
      pebbles.instanceMatrix.needsUpdate=true;
    }
    float.visible=state.mode==="deep";
    if(float.visible){
      const at=diver.from("Bryst",.3,-.45,1.02).add(V(0,Math.sin(clock*1.1)*.025,0)),from=diver.from("Bryst",-.12,-.18,.35).sub(at);
      float.position.copy(at);cord.scale.y=from.length();cord.quaternion.setFromUnitVectors(V(0,1,0),from.normalize());
    }
    // The light is always there, or every material would be built again when it came on.
    const carried=state.mode==="night"||state.mode==="deep",on=carried&&state.torch;
    lamp.visible=carried;torch.intensity=on?(state.mode==="night"?30:3.5):0;glass.visible=beam.visible=on;
    if(carried){
      const hand=diver.at("Feste handflate H").add(V(0,.015,.04));
      const aim=state.mode==="deep"?float.position.clone():hand.clone().add(V(-.25+Math.sin(clock*.5)*.3,-1.15+Math.sin(clock*.33)*.15,1.25));
      lamp.position.copy(hand);lamp.lookAt(aim);torch.position.copy(hand);torch.target.position.copy(aim);
      beam.material.uniforms.strength.value=.1+spec.dark*.2;
    }
    wreck.visible=state.mode==="wreck";
    if(wreck.visible)wreck.position.set(2.4,sea.floor(2.4,0)+spec.floor-.1,-.2);
    kelp.visible=state.mode==="current";
    if(kelp.visible){
      strands.forEach((k,i)=>{
        const z=((k.z+travelled)%12+12)%12-6;
        dummy.position.set(k.x+.4,sea.floor(k.x+.4,z)+spec.floor-.03,z);
        // Always toward -z: the current does not turn when the diver does.
        dummy.rotation.set(-.85-Math.sin(clock*2.3+k.phase)*.16,Math.sin(k.phase)*.3,0);
        dummy.scale.set(1,k.tall,k.tall);dummy.updateMatrix();kelp.setMatrixAt(i,dummy.matrix);
      });
      kelp.instanceMatrix.needsUpdate=true;
    }
    if(state.mode==="kick"&&delta&&state.kick.moving)kickWater(state.kick,delta);
    // The water passes the other way than the diver goes.
    const drift=V(...state.flow||[0,0,0]);
    flowUniforms.offset.value.addScaledVector(drift,delta);
    flowUniforms.strength.value+=((drift.length()>.05?.75:0)-flowUniforms.strength.value)*Math.min(1,delta*3||1);
    vent=Math.max(0,vent-delta);
    const emit=[];
    if((clock%4.4)<1.6){
      const valve=diver.valves[0];
      emit.push({id:"out",p:V(0,-.045,.045).applyQuaternion(valve.quaternion).add(valve.position),rate:44,size:.011,spread:.03});
    }
    if(vent>0)emit.push({id:"vent",p:diver.from("Bryst",.12,.08,.5),rate:50,size:.016,spread:.03});
    bubbles.step(delta,emit);
  }

  function light(state){
    const dark=spec.dark,night=state.mode==="night";
    // Red is gone first on the way down, then some of the green.
    const red=Math.exp(-spec.depth/(night?99:11)),green=1-Math.min(.25,spec.depth/130);
    for(const {light,power,colour,ground} of lamps){
      light.intensity=power*(1-dark*.96);
      light.color.setRGB(colour.r*red,colour.g*green,colour.b);
      if(ground)light.groundColor.setRGB(ground.r*red,ground.g*green,ground.b);
    }
    for(const glint of glints)glint.uniform.value=glint.value*(1-Math.min(1,dark*1.5))*red;
    for(const ray of sea.group.children.slice(2,11))ray.visible=dark<.6;
    bubbleMesh.mesh.visible=dark<.8||state.torch;
    sea.fog.value=fog*(1-Math.min(1,dark*1.15));
    shade.material.opacity=Math.min(.96,dark*1.02);shade.visible=dark>.02;
  }
  // A veil over the open water, behind everything that is near.
  const shade=add(new T.Mesh(keep(new T.SphereGeometry(16,24,16)),flat("#010a11",{side:T.BackSide,transparent:true,depthWrite:false})));
  shade.renderOrder=-1;

  function paint(state,clock){
    const far=spec.dist*Math.max(1,Math.pow(1.35/camera.aspect,.7)),az=spec.az*Math.PI/180+drag.az,el=Math.max(-1,Math.min(1.45,spec.el*Math.PI/180+drag.el));
    const target=V(spec.tx,spec.ty,spec.tz);
    camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(far).add(target);
    camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    sea.group.position.y=spec.floor;sea.update(clock,camera);sky.position.y-=spec.floor;shade.position.copy(camera.position);
    light(state);moveWaterLight(clock);
    bubbleMesh.draw(bubbles.list);
    renderer.render(scene,camera);
  }

  const view={
    /** Draws the state. With delta 0 it is a still picture: everything is where it is going to end up. */
    render(state,{clock=0,delta=0}={}){
      if(disposed||!resize())return false;
      if(state.mode!==mode){mode=state.mode;since=0;drag.az=drag.el=0;silt.clear();wake.clear()}
      const goal=goalFor(state);
      since+=delta;
      // A change of tab glides; after that the pose follows closely.
      spec=!spec||!delta?goal:approach(spec,goal,1-Math.exp(-delta*(2.6+Math.min(1,since/1.6)**2*13)));
      if(delta)adapt();
      arrange(state,clock);extras(state,clock,delta);
      if(!delta){bubbles.clear();for(let i=40;i>0;i--)extras(state,clock-i*.05,.05);extras(state,clock,0)}
      // A still picture of a kick has the water it has moved, as if it had kicked for a while.
      if(!delta&&state.mode==="kick"){
        silt.clear();wake.clear();
        const {kick,u}=state.kick;
        for(let i=40;i>0;i--){kickWater({kick,u:u-i*.07/kick.seconds},.07);silt.step(.07);wake.step(.07)}
      }
      silt.step(delta);wake.step(delta);
      paint(state,clock);
      return true;
    },
    /** Air that leaves through the dump valve. */
    vent(){vent=.7},
    /** Where the tips of the arrows are on screen, in CSS pixels. */
    labels(){
      const out=a=>{if(!a.group.visible)return null;const p=V(0,(a.group.children[1].position.y+.17)*a.group.scale.y,0).add(a.group.position).project(camera);return [(p.x+1)/2*width,(1-p.y)/2*height]};
      return {up:out(up),down:out(down)};
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      for(const [name,f] of listeners)canvas.removeEventListener(name,f);
      diver.dispose();sea.dispose();bubbleMesh.dispose();for(const x of own)x.dispose?.();hoseMaterial.dispose();
      renderer.dispose();renderer.forceContextLoss();
    },
  };
  return view;
}
