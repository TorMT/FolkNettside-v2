// Real-time 3D scene for project pages: shows a checked-in GLB, pulls it apart and lights up one part.
// Loaded on demand from project-scene.js. three.js is served from this site (src/vendor/three/README.md).
import {
  WebGLRenderer,Scene,PerspectiveCamera,PMREMGenerator,DirectionalLight,Color,Group,Mesh,MeshStandardMaterial,
  BufferGeometry,BufferAttribute,Vector3,Box3,DoubleSide,ACESFilmicToneMapping,RoomEnvironment,GLTFLoader,
  MeshoptDecoder,toCreasedNormals,mergeVertices
} from "../vendor/three/three-scene.min.js?v=aca31e87803ef277839b47837ab4424c08278944";
import {sceneLabels,findPart} from "./scene-config.js?v=aca31e87803ef277839b47837ab4424c08278944";

const FOV=26,DISTANCE=9,HALF=Math.tan(FOV/2*Math.PI/180)*DISTANCE;
const mix=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-t,4);
const clamp=(value,low,high)=>Math.min(high,Math.max(low,value));
const pause=()=>new Promise(resolve=>setTimeout(resolve));

/** Reads the GLB into one mesh per part, centred and scaled to a longest side of 2. */
async function loadParts(scene){
  const loader=new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const [gltf,details]=await Promise.all([
    loader.loadAsync(scene.model),
    scene.details?fetch(scene.details).then(response=>response.ok?response.json():null).catch(()=>null):null
  ]);
  const info=new Map((details?.bodies||[]).map(body=>[body.name,body]));
  const root=gltf.scene;
  if((details?.up||scene.up)!=="y")root.rotation.x=-Math.PI/2;
  root.updateMatrixWorld(true);
  const found=[];
  root.traverse(node=>{
    if(!node.isMesh)return;
    let body="";
    for(let up=node;up&&!body;up=up.parent)body=up.userData?.body||"";
    const name=body||node.name||node.parent?.name||"";
    if(!scene.hide.includes(name))found.push({node,name});
  });
  const shared=new Map(),parts=[];
  let started=performance.now();
  for(const {node,name} of found){
    // Quantized positions become plain floats; sharp edges get their own normals.
    if(!shared.has(node.geometry)){
      const source=node.geometry.getAttribute("position"),array=new Float32Array(source.count*3);
      for(let i=0;i<source.count;i++){array[i*3]=source.getX(i);array[i*3+1]=source.getY(i);array[i*3+2]=source.getZ(i)}
      let plain=new BufferGeometry();
      plain.setAttribute("position",new BufferAttribute(array,3));
      if(node.geometry.index)plain.setIndex(node.geometry.index);
      shared.set(node.geometry,mergeVertices(toCreasedNormals(plain,.6),1e-6));
    }
    const geometry=shared.get(node.geometry).clone();
    geometry.applyMatrix4(node.matrixWorld);
    const material=[].concat(node.material)[0],body=info.get(name);
    parts.push({name,label:body?.label||"",geometry,
      color:body?.color||"#"+(material?.color?.getHexString()||"9aa7b0"),
      metalness:body?.color?.15:Math.min(.6,material?.metalness??.1),
      roughness:Math.max(.35,material?.roughness??.5),
      opacity:!body&&material?.transparent?clamp(material.opacity,.18,1):1});
    // Keep the page responsive while a large model is prepared.
    if(performance.now()-started>14){await pause();started=performance.now()}
  }
  if(!parts.length)throw new Error("Modellen har ingen deler");
  const box=new Box3();
  for(const part of parts){part.geometry.computeBoundingBox();box.union(part.geometry.boundingBox)}
  const centre=box.getCenter(new Vector3()),size=box.getSize(new Vector3()),scale=2/Math.max(size.x,size.y,size.z);
  for(const part of parts){
    part.geometry.translate(-centre.x,-centre.y,-centre.z);part.geometry.scale(scale,scale,scale);
    part.geometry.computeBoundingBox();
    const sides=part.geometry.boundingBox.getSize(new Vector3()).toArray().sort((a,b)=>b-a);
    part.size=sides[0]*sides[1];
  }
  return parts;
}

export async function createProjectScene(canvas,scene,{reduced=false,offset=()=>({x:0,y:0}),textEdge=()=>0}={}){
  // Fails here, before any download, when the browser has no WebGL.
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true});
  let parts;
  try{parts=await loadParts(scene)}catch(error){renderer.dispose();throw error}
  renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  const world=new Scene(),camera=new PerspectiveCamera(FOV,1,1,40),model=new Group();
  const light=scene.view.light,environment=new PMREMGenerator(renderer);
  world.environment=environment.fromScene(new RoomEnvironment(),.04).texture;world.environmentIntensity=.3*light;environment.dispose();
  const key=new DirectionalLight(0xffffff,1.7*light);key.position.set(2.5,5,4);
  const rim=new DirectionalLight(new Color(scene.accent).lerp(new Color("#ffffff"),.55),3.4*Math.sqrt(light));rim.position.set(-4,3,-4);
  const side=new DirectionalLight(0xffffff,2);side.position.set(5,1,-3);
  world.add(key,rim,side,model);

  const materials=new Map(),accent=new Color(scene.accent);
  const ghost=new MeshStandardMaterial({color:0x8fa3b0,transparent:true,opacity:.075,roughness:.8,depthWrite:false,side:DoubleSide});
  const meshes=parts.map((part,index)=>{
    const id=[part.color,part.metalness,part.roughness,part.opacity].join();
    if(!materials.has(id))materials.set(id,new MeshStandardMaterial({color:part.color,metalness:part.metalness,roughness:part.roughness,
      transparent:part.opacity<1,opacity:part.opacity,depthWrite:part.opacity===1,side:DoubleSide}));
    const mesh=new Mesh(part.geometry,materials.get(id)),centre=part.geometry.boundingBox.getCenter(new Vector3());
    mesh.userData={centre,base:mesh.material,lag:(index*.37)%1,
      radius:part.geometry.boundingBox.getSize(new Vector3()).length()/2,
      // Parts move away from the middle, with a small spread so parts on one axis separate too.
      away:centre.clone().multiplyScalar(1.05).add(new Vector3(0,((index*7)%5-2)*.09,((index*3)%5-2)*.06))};
    model.add(mesh);
    return mesh;
  });
  const labels=sceneLabels(parts,scene.labels);

  let width=0,height=0,pixelRatio=1,quality=1,rest=0,frames=0,average=16,last=0,timer=0,request=0;
  let age=reduced?1:0,yaw=0,tilt=0,spin=0,apart=0,wanted=0,focused=-1,zoom=0,zoomTo=1;
  let pointer=[0,0],look=[0,0],dragging=null,visible=true,disposed=false,callouts=[];
  const focusPoint=new Vector3(),point=new Vector3();

  const paint=()=>meshes.forEach((mesh,index)=>{
    const data=mesh.userData;
    if(index===focused){
      data.lit??=Object.assign(data.base.clone(),{transparent:false,opacity:1,depthWrite:true,emissive:accent.clone(),emissiveIntensity:.22});
      mesh.material=data.lit;mesh.renderOrder=1;
    }else{mesh.material=focused<0?data.base:ghost;mesh.renderOrder=0}
  });
  const project=vector=>{point.copy(vector).project(camera);return [(point.x+1)/2*width,(1-point.y)/2*height]};

  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    const ratio=Math.max(.4,Math.min(devicePixelRatio||1,1.75)*quality);
    if(w!==width||h!==height||ratio!==pixelRatio){
      width=w;height=h;pixelRatio=ratio;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    return true;
  }
  function placeModel(){
    const tall=2*HALF,wide=tall*width/height,narrow=width<=760,enter=1-easeOut(Math.min(1,age)),shift=offset(narrow);
    const spread=apart+enter*1.5;
    for(const mesh of meshes)mesh.position.copy(mesh.userData.away).multiplyScalar(Math.max(0,spread-mesh.userData.lag*.25*enter));
    const base=narrow?Math.min(wide*.5*scene.view.mobileScale,tall*.42):Math.min(tall*.5,wide*.29)*scene.view.scale;
    model.scale.setScalar(base*(1-.45*enter)*(1-apart*(narrow?.4:.46)));
    model.position.set(shift.x*wide,shift.y*tall-enter*tall*.45,0);
    model.rotation.set(scene.view.pitch+tilt,scene.view.yaw+yaw+enter*2.4,0);
    const mesh=meshes[focused];
    zoom=mix(zoom,mesh?1:0,reduced?1:.07);
    if(mesh){
      zoomTo=mix(zoomTo,clamp(.6/mesh.userData.radius,.8,1.4),reduced?1:.1);
      point.copy(mesh.userData.centre).add(mesh.position).multiplyScalar(model.scale.x).applyEuler(model.rotation);
      focusPoint.lerp(point,reduced?1:.09);
    }
    if(zoom>.002){
      const by=mix(1,zoomTo,zoom);
      model.scale.multiplyScalar(by);
      model.position.x-=focusPoint.x*by*zoom*.85;model.position.y-=focusPoint.y*by*zoom*.85;
    }
    model.updateMatrixWorld(true);
  }
  /** Callouts stand in a column on each side of the model, sorted so the lines do not cross. */
  function placeCallouts(){
    const shown=[];
    callouts.forEach(({element,line},i)=>{
      const label=labels[i],on=label&&age>=1&&apart>.12&&(focused<0||focused===label.index)&&(width>760||i<5);
      element.style.opacity=line.style.opacity=on?1:0;
      if(!on)return;
      const mesh=meshes[label.index],[x,y]=project(mesh.localToWorld(mesh.userData.centre.clone()));
      shown.push({i,x,y,w:element.offsetWidth,element,line});
    });
    if(!shown.length)return;
    const [middle]=project(model.position),reach=width>760?Math.min(width*.36,model.scale.x*height/(2*HALF)*1.12):width*.5-8,gap=width>760?42:32,edge=Math.max(8,textEdge());
    for(const left of [true,false]){
      const column=shown.filter(item=>(item.x<middle)===left).sort((a,b)=>a.y-b.y);
      column.forEach((item,i)=>{item.at=Math.max(i?column[i-1].at+gap:28,item.y-(i?0:gap*column.length*.18))});
      const over=column.length?column.at(-1).at-(height-24):0;
      if(over>0)for(const item of column)item.at-=over;
      for(const item of column){
        const x=left?Math.max(edge,middle-reach-item.w):Math.min(width-item.w-8,middle+reach),end=left?x+item.w+5:x-5,bend=left?end+16:end-16;
        item.element.style.transform=`translate(${x.toFixed(1)}px,${(item.at-13).toFixed(1)}px)`;
        item.line.setAttribute("points",`${end},${item.at} ${bend},${item.at} ${item.x},${item.y}`);
      }
    }
  }
  /** Slow devices get fewer pixels first and then fewer frames, so buttons keep responding. */
  function adapt(now){
    if(last)average=mix(average,Math.min(400,now-last-rest),.2);
    if(++frames<9)return;
    frames=0;
    if(average>42&&quality>.36)quality=Math.max(.35,quality*.7);
    else if(average<20&&quality<1&&!rest)quality=Math.min(1,quality*1.15);
    rest=quality<.4&&average>60?Math.min(160,average):0;
  }
  function frame(now){
    if(disposed)return;
    if(!visible||document.hidden){last=0;request=0;return}
    if(rest)timer=setTimeout(()=>{request=requestAnimationFrame(frame)},rest);else request=requestAnimationFrame(frame);
    adapt(now);
    const step=last?Math.min(.1,(now-last)/1000):0;last=now;
    if(!resize())return;
    look=[mix(look[0],pointer[0],.05),mix(look[1],pointer[1],.05)];
    camera.position.set(look[0]*.6,-look[1]*.4,DISTANCE);camera.lookAt(0,0,0);camera.updateMatrixWorld();
    age=Math.min(1,age+step/1.7);
    apart=reduced?wanted:mix(apart,wanted,.1);
    if(!dragging&&!reduced){yaw+=.14*(1-apart*.8)*step+spin;spin*=.94;tilt*=.985}
    placeModel();
    renderer.render(world,camera);
    placeCallouts();
  }
  const wake=()=>{if(!request&&!disposed){last=0;request=requestAnimationFrame(frame)}};
  const observer=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;if(visible)wake()});
  observer.observe(canvas);
  document.addEventListener("visibilitychange",wake);
  wake();

  return {
    labels:labels.map(item=>item.label),
    setCallouts(items){callouts=items},
    explode(value){wanted=clamp(value,0,1)},
    /** Lights up one part by name and shows the others as an x-ray. "" shows everything again. */
    focus(name){focused=name?findPart(parts,name):-1;paint();return focused>=0},
    look(x,y){pointer=reduced?[0,0]:[x,y]},
    grab(x,y){dragging=[x,y];spin=0},
    drag(x,y){
      if(!dragging)return;
      const by=(x-dragging[0])*.008;
      yaw+=by;spin=reduced?0:by*.6;tilt=clamp(tilt+(y-dragging[1])*.004,-1,1);dragging=[x,y];
    },
    release(){dragging=null},
    turn(by){yaw+=by},
    dispose(){
      disposed=true;cancelAnimationFrame(request);clearTimeout(timer);observer.disconnect();
      document.removeEventListener("visibilitychange",wake);
      for(const mesh of meshes){mesh.geometry.dispose();mesh.userData.lit?.dispose()}
      for(const material of materials.values())material.dispose();
      ghost.dispose();world.environment.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
