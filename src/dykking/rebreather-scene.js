// The rebreather in 3D: the gas going round as dots, the counterlungs pumping with the breath, the faint
// diver wearing it. The page's loop calls draw(seconds).
import {createDiver,loadThree} from "./dykker3d.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {underWater} from "./water-light.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {MOUTH,CANISTER,PATHS,SENSORS,VENT} from "./rebreather-model.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {PIECES,shownIn} from "./rebreather-data.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

const URL_=new URL("../../assets/models/dykking-rebreather.glb",import.meta.url).href;
export const PERIOD=5.2;
export const COLOURS={out:"#9db4c4",co2:"#ff5d73",air:"#ffb35c",o2:"#7fe0a8",bubble:"#dff4ff"};
const FOV=30,TAN=Math.tan(FOV/2*Math.PI/180),DEG=Math.PI/180;
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
/** The breath at a time: fill 0..1 of the counterlungs, whether the diver breathes out, and how far
 *  the gas has come in the exhale and inhale hoses, counted in breaths. */
export function breathAt(time){
  const n=Math.floor(time/PERIOD),p=time/PERIOD-n,out=smooth(p/.46),inn=smooth((p-.5)/.46);
  return {out:p<.48,fill:out-inn,exhaled:n+out,inhaled:n+inn,steady:time/PERIOD};
}
const mod=v=>v-Math.floor(v);

export async function createRebreatherScene(canvas,{labels,onPick=()=>{},changed=()=>{}}={}){
  const T=await loadThree();
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  // Throws at once without WebGL, before the models are fetched.
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(FOV,1,.05,30);
  const key=new T.DirectionalLight(0xffffff,2);key.position.set(1.5,2.5,3);
  const rim=new T.DirectionalLight(0x9fd8ff,2.4);rim.position.set(-3,1,-2);
  scene.add(key,rim,new T.HemisphereLight(0xd8efff,0x0b2b3a,1.3));

  const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
  const [buffer,diver]=await Promise.all([fetch(URL_).then(r=>{if(!r.ok)throw new Error(`Fant ikke modellen (${r.status})`);return r.arrayBuffer()}),createDiver({T})]);
  const gltf=await loader.parseAsync(buffer,"");
  const parts=new Map();
  gltf.scene.updateMatrixWorld(true);
  const found=[];gltf.scene.traverse(o=>{if(o.isMesh)found.push(o)});
  for(const mesh of found){
    let node=mesh;while(node&&!node.userData?.body)node=node.parent;
    const name=node?.userData.body||mesh.name,centre=new T.Box3().setFromObject(mesh).getCenter(V()),pivot=new T.Group();
    pivot.position.copy(centre);scene.add(pivot);pivot.updateMatrixWorld(true);pivot.attach(mesh);
    mesh.material=mesh.material.clone();mesh.material.emissive=new T.Color(0xffb35c);mesh.material.emissiveIntensity=0;
    underWater(mesh.material,{unit:1/(mesh.getWorldScale(V()).x||1),light:0});
    parts.set(name,{pivot,mesh});
  }
  // The diver is only a shadow behind the gear, drawn last so it never hides what is inside the loop.
  {
    diver.body({pitch:90,kick:0,look:V(0,.75,6)});
    // Arms down along the sides.
    for(const [side,sign] of [["V",1],["H",-1]])diver.arm(side,{p:V(sign*.33,-.17,.03),q:diver.handQuat(side,V(0,-1,0),V(-sign,0,0)),elbow:V(sign,0,-.3)});
    const mouth=diver.from("Hode",0,.025,.84);
    diver.group.position.add(V(MOUTH[0],MOUTH[1],MOUTH[2]-.075).sub(mouth));
    const ghost=new T.MeshBasicMaterial({color:0x8cc7e0,transparent:true,opacity:.09});
    const gear=/^(Vinge|Ryggplate|Flaske|Flaskeband|Forstetrinn|Inflator|Inflatorknapp|Inflatorslange|Innventil|Utventil|Computer|Computerskjerm|Computerreim|Maske|Maskeskjort|Maskespenner|Maskeglass|Finne|Stropper|Spenner|Vektlommer|Vekthandtak|Larlommer|Oyne|Iris)/;
    for(const [name,list] of Object.entries(diver.meshes))for(const mesh of list){
      if(gear.test(name))mesh.visible=false;
      mesh.material=ghost;mesh.renderOrder=10;
    }
    scene.add(diver.group);
  }

  // Gas as dots, one instanced mesh per colour.
  const curve=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const path=Object.fromEntries(Object.entries(PATHS).map(([name,points])=>[name,curve(points)]));
  const joined=(...names)=>curve(names.flatMap((name,i)=>PATHS[name].slice(i?1:0)));
  const exhale=joined("exhale","lung"),inhale=joined("lungIn","inhale"),supply=path.open;
  const geometry=new T.SphereGeometry(1,10,8),dummy=new T.Object3D(),clouds={};
  for(const [name,colour] of Object.entries(COLOURS)){
    const bubble=name==="bubble";
    const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color:colour,transparent:bubble,opacity:bubble?.55:1,depthWrite:!bubble}),360);
    mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);clouds[name]=mesh;
  }
  const put=(name,p,size)=>{
    const mesh=clouds[name];if(mesh.count>=360||size<=0)return;
    dummy.position.copy(p);dummy.scale.setScalar(size);dummy.updateMatrix();mesh.setMatrixAt(mesh.count++,dummy.matrix);
  };
  const spot=V();
  /** Dots along a path, moved `shift` path lengths, coloured by kind(i). Each sits a little off the middle. */
  function stream(line,count,shift,kind,{size=.0085,spread=.008,fade}={}){
    for(let i=0;i<count;i++){
      const u=mod(i/count+shift);
      line.getPointAt(u,spot);
      spot.x+=Math.sin(i*2.4)*spread;spot.y+=Math.cos(i*4.1)*spread*.6;spot.z+=Math.cos(i*2.4)*spread;
      const name=kind(i);
      put(name,spot,size*(fade?fade(u,name):1));
    }
  }
  const spent=i=>i%3?"out":"co2",fresh=mode=>i=>i%(mode==="scr"?3:4)?"air":"o2";

  function gas(mode,time){
    const breath=breathAt(time);
    for(const mesh of Object.values(clouds))mesh.count=0;
    if(mode==="open"){
      stream(supply,30,breath.inhaled*.6,()=>"air");
      // The whole breath leaves as bubbles from the second stage.
      const age=mod(time/PERIOD)*PERIOD;
      for(let i=0;i<150;i++){
        const born=(i%50)/50*2.3+(i%3)*.03,life=age-born;
        if(life<0||life>2.4)continue;
        const side=i%2?1:-1;
        spot.set(MOUTH[0]+side*(.045+life*.05+Math.sin(i*7+life*5)*.02),MOUTH[1]-.01+life*life*.05+life*.12,MOUTH[2]+Math.cos(i*3)*.04);
        put("bubble",spot,(.006+(i%7)*.0022)*(1+life*.35));
      }
    }else{
      stream(exhale,26,breath.exhaled*.42,spent);
      stream(path.toCanister,20,breath.steady*.42,spent);
      // In the lime the CO2 dots stop and shrink away; the rest go on up.
      for(const [lane,x] of [-.058,-.029,0,.029,.058].entries()){
        const z=Math.sqrt(CANISTER.r**2-x*x)-.012;
        for(let i=0;i<8;i++){
          const u=mod(i/8+breath.steady*.5+lane*.047+Math.sin(i*5+lane*3)*.02),name=(i+lane)%2?"out":"co2";
          spot.set(x,CANISTER.y[0]+.03+u*(CANISTER.y[1]-CANISTER.y[0]-.03),CANISTER.z+z);
          put(name,spot,name==="co2"?.0115*(1-smooth((u-.35)/.3)):.0075);
        }
      }
      stream(path.fromCanister,22,breath.steady*.42,fresh(mode));
      stream(path.lungIn,10,breath.inhaled*.42,fresh(mode));
      stream(inhale,26,breath.inhaled*.42,fresh(mode));
      if(mode==="ccr"){
        // Oxygen goes in a little at a time, when the solenoid opens.
        const open=smooth(mod(time/7)*4)-smooth(mod(time/7)*4-2);
        stream(path.oxygen,13,time*.22,()=>"o2",{size:.0075,spread:0,fade:()=>.35+.65*open});
        SENSORS.forEach((p,i)=>put("o2",spot.set(p[0],p[1]-.024,p[2]),.005*(1+.5*Math.sin(time*3+i*2))));
        stream(path.diluent,9,time*.02,()=>"air",{size:.005,spread:0});
      }else{
        stream(path.oxygen,16,time*.16,i=>i%2?"o2":"air",{size:.0075,spread:0});
        // What is too much leaves through the relief valve at the end of each breath out.
        const age=mod(time/PERIOD)*PERIOD-1.6;
        for(let i=0;i<22;i++){
          const life=age-i*.045;
          if(life<0||life>1.5)continue;
          spot.set(VENT[0]-.02-life*.05+Math.sin(i*5+life*6)*.012,VENT[1]+life*.16+life*life*.05,VENT[2]+Math.cos(i*3)*.02);
          put("bubble",spot,(.006+(i%4)*.002)*(1+life*.4));
        }
      }
    }
    for(const mesh of Object.values(clouds))mesh.instanceMatrix.needsUpdate=true;
    return breath;
  }

  const WIDE={to:[0,-.1,0],az:0,el:4};
  let mode="ccr",picked="",width=1,height=1,turnAz=0,turnEl=0,last=0,clock=0,snap=true;
  const now={to:V(),az:0,el:0,d:3};
  function goal(){
    const piece=PIECES.find(item=>item.id===picked),aspect=width/height;
    if(piece)return {to:V(...piece.to),az:piece.az||0,el:piece.el??6,d:piece.d*(aspect<1?1/Math.sqrt(aspect):1)};
    // Room for the whole loop with the diver's head above it.
    return {to:V(...WIDE.to),az:WIDE.az,el:WIDE.el,d:Math.max(.55/TAN,.34/(TAN*aspect))+.15};
  }
  const tags=[["Munnstykke",[0,.375,.2],["scr","ccr"]],["Utpustlunge",[-.17,.02,.2],["scr","ccr"]],["Innpustlunge",[.17,.02,.2],["scr","ccr"]],
    ["Kalk",[0,-.2,-.02],["scr","ccr"]],["Sensorer",[0,.07,-.09],["ccr"]],["Oksygen",[-.22,-.56,-.15],["ccr"]],["Nitrox",[-.22,-.56,-.15],["scr"]],
    ["Fortynner",[.22,-.56,-.15],["ccr"]],["Flaske",[.22,-.56,-.15],["open"]],["Andretrinn",[0,.39,.2],["open"]]]
    .map(([text,at,modes])=>{const el=labels.appendChild(document.createElement("span"));el.textContent=text;return {el,at:V(...at),modes}});

  function draw(time){
    const delta=Math.min(.05,Math.max(0,time-last));last=time;clock=time;
    const want=goal(),k=snap?1:1-Math.exp(-delta*5);snap=false;
    now.to.lerp(want.to,k);now.az+=(want.az+turnAz-now.az)*k;now.el+=(want.el+turnEl-now.el)*k;now.d+=(want.d-now.d)*k;
    const a=now.az*DEG,e=now.el*DEG;
    camera.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(now.d).add(now.to);
    camera.lookAt(now.to);camera.updateMatrixWorld();
    const breath=gas(mode,time),chosen=PIECES.find(item=>item.id===picked);
    for(const [name,{pivot,mesh}] of parts){
      pivot.visible=shownIn(name,mode);
      let glow=chosen?.meshes.includes(name)?.2+.08*Math.sin(time*3):0;
      // Lime that takes CO2 gets warm.
      if(name==="Kalk")glow+=.16+.08*Math.sin(time/PERIOD*Math.PI*2);
      mesh.material.emissiveIntensity=glow;
      if(/^(Utpust|Innpust)(lunge|søm)$/.test(name))pivot.scale.set(.82+.24*breath.fill,1,.55+.7*breath.fill);
    }
    renderer.render(scene,camera);
    for(const tag of tags){
      const p=tag.at.clone().project(camera);
      tag.el.hidden=Boolean(picked)||!tag.modes.includes(mode)||Math.abs(p.x)>.96||Math.abs(p.y)>.98;
      tag.el.style.transform=`translate(${(p.x+1)/2*width}px,${(1-p.y)/2*height}px) translate(-50%,-50%)`;
    }
    canvas.dataset.phase=breath.out?"ut":"inn";changed(breath.out);
  }
  function resize(){
    width=canvas.clientWidth||1;height=canvas.clientHeight||1;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.setSize(width,height,false);
    camera.aspect=width/height;camera.updateProjectionMatrix();snap=true;
  }

  // Drag turns, a tap picks the part under the finger.
  const ray=new T.Raycaster();let drag=null;
  const down=event=>{drag={x:event.clientX,y:event.clientY,moved:0}};
  const move=event=>{
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;drag.x=event.clientX;drag.y=event.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);
    turn(-dx*.4,dy*.25);
  };
  const up=event=>{
    if(drag&&drag.moved<8){
      const box=canvas.getBoundingClientRect();
      ray.setFromCamera({x:(event.clientX-box.left)/box.width*2-1,y:1-(event.clientY-box.top)/box.height*2},camera);
      const hits=ray.intersectObjects([...parts.values()].filter(part=>part.pivot.visible).map(part=>part.pivot),true);
      for(const hit of hits){
        const name=[...parts].find(([,part])=>part.mesh===hit.object)?.[0];
        const piece=PIECES.find(item=>item.modes.includes(mode)&&item.meshes.includes(name));
        if(piece){onPick(piece.id);break}
      }
    }
    drag=null;
  };
  const cancel=()=>{drag=null};
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:cancel,pointerleave:cancel};
  for(const [name,fn] of Object.entries(events))canvas.addEventListener(name,fn);
  function turn(dx,dy){turnAz=Math.max(-70,Math.min(70,turnAz+dx));turnEl=Math.max(-20,Math.min(30,turnEl+dy));onTurn()}
  let onTurn=()=>{};
  resize();
  return {draw,resize,turn,set onTurn(fn){onTurn=fn},
    setMode(value){mode=value;snap=false},
    show(id){picked=id;turnAz=turnEl=0},
    /** Puts the camera where it is heading at once, for reduced motion. */
    settle(){snap=true},
    dispose(){
      for(const [name,fn] of Object.entries(events))canvas.removeEventListener(name,fn);
      diver.dispose();
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});
      renderer.dispose();renderer.forceContextLoss();labels.replaceChildren();
    }};
}
