// Real-time 3D scene for project pages: shows a checked-in GLB, pulls it apart and lights up one part.
// Loaded on demand from project-scene.js. three.js is served from this site (src/vendor/three/README.md).
import {
  WebGLRenderer,Scene,PerspectiveCamera,PMREMGenerator,DirectionalLight,Color,Group,Mesh,MeshStandardMaterial,
  BufferGeometry,BufferAttribute,Vector3,Box3,DoubleSide,ACESFilmicToneMapping,RoomEnvironment,GLTFLoader,
  MeshoptDecoder,toCreasedNormals,mergeVertices
} from "../vendor/three/three-scene.min.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {sceneLabels,findPart} from "./scene-config.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";

const FOV=26,DISTANCE=9,HALF=Math.tan(FOV/2*Math.PI/180)*DISTANCE;
const mix=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-t,4);
const clamp=(value,low,high)=>Math.min(high,Math.max(low,value));
const pause=()=>new Promise(resolve=>setTimeout(resolve));

// alwaysLabels: callouts also while the model is whole. keepParts: a lit part does not turn the others into an x-ray.
// follow: how far a lit part moves to the middle, 0 to 1. narrowFit: the share of the height a model may fill on phones.
// labelRows: callouts stand in a row over and under a long model instead of at its sides.
// assemble: the parts gather when the model appears; turn it off for a person.
// surface: {material(material,{unit}),frame(seconds)} lets a page give the materials its own finish.
// sway: the model rocks this many radians to each side instead of turning all the way round.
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
  parts.unit=scale;
  return parts;
}

export async function createProjectScene(canvas,scene,{reduced=false,offset=()=>({x:0,y:0}),textEdge=()=>0,alwaysLabels=false,keepParts=false,sway=0,follow=.85,narrowFit=.42,labelRows=false,surface=null,assemble=true}={}){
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
  const lit=(base)=>{
    const copy=Object.assign(base.clone(),{transparent:false,opacity:1,depthWrite:true,emissive:accent.clone(),emissiveIntensity:keepParts?.5:.22});
    copy.userData={};surface?.material(copy,{unit:parts.unit});
    return copy;
  };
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
  if(surface)for(const material of materials.values())surface.material(material,{unit:parts.unit});
  const labels=sceneLabels(parts,scene.labels);
  // The line of a callout ends on the part itself: the point of its surface nearest its middle.
  if(alwaysLabels)for(const {index} of labels){
    const {userData:data,geometry}=meshes[index],points=geometry.getAttribute("position"),spot=new Vector3();
    let nearest=Infinity;
    for(let i=0;i<points.count;i++){
      const away=spot.fromBufferAttribute(points,i).distanceToSquared(data.centre);
      if(away<nearest){nearest=away;data.spot=spot.clone()}
    }
  }
  const spotOf=mesh=>mesh.localToWorld((mesh.userData.spot||mesh.userData.centre).clone());

  let width=0,height=0,pixelRatio=1,quality=1,rest=0,frames=0,average=16,last=0,timer=0,request=0;
  let age=reduced||!assemble?1:0,yaw=0,tilt=0,spin=0,apart=0,wanted=0,focused=-1,zoom=0,zoomTo=1;
  let goal=null,swayAge=0;
  let pointer=[0,0],look=[0,0],dragging=null,visible=true,disposed=false,callouts=[];
  const focusPoint=new Vector3(),point=new Vector3();

  const paint=()=>meshes.forEach((mesh,index)=>{
    const data=mesh.userData;
    if(index===focused){
      data.lit??=lit(data.base);
      mesh.material=data.lit;mesh.renderOrder=1;
    }else{mesh.material=focused<0||keepParts?data.base:ghost;mesh.renderOrder=0}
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
    for(const mesh of meshes){
      const data=mesh.userData;
      if(data.swellTo===undefined)continue;
      data.swell=mix(data.swell??1,data.swellTo,reduced?1:.045);
      mesh.scale.setScalar(data.swell);mesh.position.addScaledVector(data.centre,1-data.swell);
    }
    const base=narrow?Math.min(wide*.5*scene.view.mobileScale,tall*narrowFit):Math.min(tall*.5,wide*.29)*scene.view.scale;
    model.scale.setScalar(base*(1-.45*enter)*(1-apart*(narrow?.4:.46)));
    model.position.set(shift.x*wide,shift.y*tall-enter*tall*.45,0);
    model.rotation.set(scene.view.pitch+tilt,scene.view.yaw+yaw+enter*2.4,0);
    const mesh=meshes[focused];
    zoom=mix(zoom,mesh?1:0,reduced?1:.07);
    if(mesh){
      zoomTo=mix(zoomTo,clamp(.6/mesh.userData.radius,.8,keepParts?1.12:1.4),reduced?1:.1);
      point.copy(mesh.userData.centre).add(mesh.position).multiplyScalar(model.scale.x).applyEuler(model.rotation);
      focusPoint.lerp(point,reduced?1:.09);
    }
    if(zoom>.002){
      const by=follow?mix(1,zoomTo,zoom):1;
      model.scale.multiplyScalar(by);
      model.position.x-=focusPoint.x*by*zoom*follow;model.position.y-=focusPoint.y*by*zoom*follow;
    }
    model.updateMatrixWorld(true);
  }
  function placeRows(shown){
    const edge=Math.max(8,textEdge()),ys=shown.map(item=>item.y),middle=shown.length>1?ys.slice().sort((a,b)=>a-b)[shown.length>>1]:ys[0]+1,gap=width>760?54:34;
    for(const over of [true,false]){
      const row=shown.filter(item=>(item.y<middle)===over).sort((a,b)=>a.x-b.x);
      if(!row.length)continue;
      const reach=Math.min(...ys),low=Math.max(...ys),line=over?Math.max(24,reach-gap*1.5):Math.min(height-24,low+gap*1.5);
      let from=edge;
      for(const item of row){item.left=Math.max(from,item.x-item.w/2);from=item.left+item.w+8}
      let to=width-8;
      for(const item of row.slice().reverse()){item.left=Math.min(item.left,to-item.w);to=item.left-8}
      for(const item of row){
        const x=item.left+item.w/2,end=line+(over?14:-14);
        item.element.style.transform=`translate(${item.left.toFixed(1)}px,${(line-13).toFixed(1)}px)`;
        item.line.setAttribute("points",`${x.toFixed(1)},${end} ${x.toFixed(1)},${end+(over?10:-10)} ${item.x},${item.y}`);
      }
    }
  }
  /** Callouts stand in a column on each side of the model, sorted so the lines do not cross. */
  function placeCallouts(){
    const shown=[];
    callouts.forEach(({element,line},i)=>{
      const label=labels[i];
      let on=label&&age>=1&&(alwaysLabels||apart>.12)&&(focused<0||focused===label.index)&&(width>760||focused>=0||(alwaysLabels?shown.length<(labelRows?6:5):i<5));
      // A part on the far side of a whole model is hidden by it, and so is its label.
      if(on&&alwaysLabels&&focused<0&&apart<.12)on=spotOf(meshes[label.index]).z>(labelRows?-.3:-.06)*model.scale.x;
      element.style.opacity=line.style.opacity=on?1:0;
      if(!on)return;
      const mesh=meshes[label.index],[x,y]=project(spotOf(mesh));
      shown.push({i,x,y,w:element.offsetWidth,element,line});
    });
    if(!shown.length)return;
    if(labelRows){placeRows(shown);return}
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
    if(goal!==null&&!dragging){yaw=mix(yaw,goal,reduced?1:.07);tilt*=reduced?0:.93}
    else if(sway&&!dragging&&!reduced){swayAge+=step;yaw+=Math.cos(swayAge*.35)*.35*sway*step+spin;spin*=.94;tilt*=.985}
    else if(!dragging&&!reduced){yaw+=.14*(1-apart*.8)*step+spin;spin*=.94;tilt*=.985}
    surface?.frame?.(now/1000);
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
    /** Turns to an angle and stays there. null lets the model move freely again. */
    turnTo(angle){goal=angle===null?null:angle-scene.view.yaw+Math.round((yaw+scene.view.yaw-angle)/(2*Math.PI))*2*Math.PI;spin=0;if(goal===null)swayAge=0},
    /** Grows or shrinks one part around its own middle; 1 is the drawn size. */
    swell(name,size){const mesh=meshes[findPart(parts,name)];if(mesh)mesh.userData.swellTo=size},
    /** Where a part is on the canvas, in CSS pixels, or null. */
    anchor(name){const mesh=meshes[findPart(parts,name)];return mesh&&width?project(spotOf(mesh)):null},
    /** The angle that turns a part towards the reader, or null for a part in the middle. */
    facing(name){
      const at=meshes[findPart(parts,name)]?.userData;
      if(!at)return null;
      const {x,z}=at.spot||at.centre;
      return Math.hypot(x,z)<.1?null:Math.atan2(-x,z);
    },
    look(x,y){pointer=reduced?[0,0]:[x,y]},
    grab(x,y){dragging=[x,y];spin=0;goal=null},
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
