// Shows gear being put together, one step of data at a time. The GLB holds everything assembled, one
// node per part; a step says which parts are there, which glide in, which hoses grow and what lights up.
// Draws only while something moves and the canvas is on screen.
import {underWater} from "./water-light.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

// The service guide also uses: url as a list of models; via on a move (a point on the way, offset from the
// end like from); cut:[names] shown in section; red/green:[names] lit in those colours; uv to darken the room;
// tools:[{parts,at,axis,roll,pull,turns}] a tool with its working end at `at`, its shaft along `axis`.
// The repair guide of the dry suit also uses: path:[{part,points,at}] offsets a part passes through (a brush,
// a roller, a slider); morph:[{part,from,to,at}] runs through the shapes the model holds for a part (latex
// folding back); wipe:[{part,at}] draws a part a triangle at a time, in the order of the file (glue going on).
// add() and copy() put in parts that are made in the page (the printable tools).
const ACCENT=0xffb35c,RED=0xff3b30,GREEN=0x7fe0a8,FOV=30,TAN=Math.tan(FOV/2*Math.PI/180),DEG=Math.PI/180;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
/** How far a move timed [from,to] has come at u, eased. */
export const progress=(u,at=[0,1])=>ease(clamp((u-at[0])/Math.max(.001,at[1]-at[0])));
const names=list=>(list||[]).map(item=>typeof item==="string"?item:item.part);

/** The share of each shape at value v of 0 to n: shape 0 is the one the part is modelled in. */
export const shapeWeights=(v,n)=>Array.from({length:n},(_,i)=>Math.max(0,1-Math.abs(clamp(v,0,n)-(i+1))));
/** The point a share f of the way along a list of offsets. */
export function alongPoints(points,f){
  const at=clamp(f)*(points.length-1),i=Math.min(points.length-2,Math.floor(at));
  return points.length<2?points[0]:points[i].map((v,k)=>v+(points[i+1][k]-v)*(at-i));
}

/** Writes out `have`, so any step can be shown on its own. "prev" (the default) is what the step before ended with. */
export function resolveSteps(steps){
  let held=[];
  return steps.map(step=>{
    const have=step.have==="all"?"all":Array.isArray(step.have)?step.have.flatMap(item=>item==="prev"?held:[item]):held;
    const gone=new Set(names(step.out));
    if(have!=="all"&&!step.aside)held=[...new Set([...have,...names(step.in),...names(step.grow)])].filter(name=>!gone.has(name));
    return {...step,have:have==="all"?"all":[...new Set(have)]};
  });
}
/** Where one part is at progress u: {visible,p,drawn,fade}. p is how far it has glided in, drawn how much of a hose there is. */
export function partStateAt(step,name,u){
  const move=step.in?.find(item=>item.part===name),grow=step.grow?.find(item=>item.part===name),out=step.out?.find(item=>item.part===name);
  const there=step.have==="all"||step.have?.includes(name)||step.glow?.includes(name)||step.spin?.some(item=>item.part===name);
  const state={visible:Boolean(there||move||grow||out),p:1,drawn:1,fade:1};
  if(move)state.p=progress(u,move.at||[0,.6]);
  if(step.off?.[name])state.visible=true;
  if(grow){state.drawn=progress(u,grow.at||[.3,1]);state.visible=state.drawn>0}
  if(out){state.p=1-progress(u,out.at||[.2,.9]);state.fade=clamp(state.p*3);state.visible=state.fade>.02}
  return state;
}

const buffers=new Map();
const bytesOf=url=>{
  if(!buffers.has(url))buffers.set(url,fetch(url).then(r=>{if(!r.ok)throw new Error(`Fant ikke modellen (${r.status})`);return r.arrayBuffer()})
    .catch(error=>{buffers.delete(url);throw error}));
  return buffers.get(url);
};
const nameOf=mesh=>{
  for(let node=mesh;node;node=node.parent){const name=node.userData?.body||node.userData?.name;if(name)return name}
  return mesh.name;
};
const isHose=name=>/^Slange(?!strikk|r$|hylser|kobling)|^Vingeslange/.test(name);

export function createMontering(T,canvas,{url,labels=null,data=null}={}){
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),list=a=>V(a[0],a[1],a[2]);
  // Throws at once without WebGL, before anything is downloaded.
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(FOV,1,.05,60),root=new T.Group();
  scene.add(root);
  // A few glowing walls stand in for a room, so that steel and chrome have something to mirror.
  {
    const room=new T.Scene(),pmrem=new T.PMREMGenerator(renderer);
    room.background=new T.Color(0x24485a);
    for(const [colour,strength,x,y,z,size] of [[0xffffff,3.2,0,6,1,7],[0xbfe2f2,1.6,-6,1,3,5],[0xffe6cc,1.1,6,0,2,4],[0x9fc4d8,.8,0,0,-6,8],[0x0a2430,1,0,-6,0,12]]){
      const wall=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({color:new T.Color(colour).multiplyScalar(strength),side:T.DoubleSide}));
      wall.position.set(x,y,z);wall.lookAt(0,0,0);room.add(wall);
    }
    scene.environment=pmrem.fromScene(room,.03).texture;scene.environmentIntensity=.75;pmrem.dispose();
    room.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  }
  const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(1.5,2.5,3);
  const rim=new T.DirectionalLight(0xbfe4ff,1.8);rim.position.set(-3,1.5,-2.5);
  const sky=new T.HemisphereLight(0xd8efff,0x0b2b3a,.45);
  scene.add(key,rim,sky);

  // Everything in front of this plane is cut away from the parts a step names in `cut`.
  renderer.localClippingEnabled=true;
  const slice=new T.Plane(new T.Vector3(0,0,-1),0);
  let studio=false;
  const parts=new Map(),extras=new T.Group(),arrows=new T.Group(),particles=new T.Group();
  root.add(extras,arrows,particles);
  let step=null,u=1,duration=2.4,since=9,playing=false,frame=0,last=0,visible=true,disposed=false,loaded=false,clock=0;
  let width=1,height=1,turnAz=0,turnEl=0,pending=null,layout=null,tags=[],body=null;
  const now={to:V(),az:0,el:0,d:3},goal={to:V(),az:0,el:0,d:3};

  /** Makes one named part of the meshes: a pivot at their middle, and materials of its own. */
  function adopt(name,meshes){
    const box=new T.Box3();
    for(const mesh of meshes)box.expandByObject(mesh);
    const pivot=new T.Group(),centre=box.getCenter(V()),mats=new Map();
    pivot.position.copy(centre);root.add(pivot);pivot.updateMatrixWorld(true);
    for(const mesh of meshes){
      pivot.attach(mesh);
      const scale=mesh.getWorldScale(V()).x||1;
      const own=material=>{
        if(!mats.has(material)){
          const copy=material.clone();copy.emissive=new T.Color(ACCENT);copy.emissiveIntensity=0;copy.side=T.DoubleSide;
          underWater(copy,{unit:1/scale,light:0});
          // The inside of a cut part gets one flat colour, so the section reads as solid.
          const before=copy.onBeforeCompile,cut={value:0};
          copy.userData.cut=cut;
          copy.onBeforeCompile=(shader,r)=>{
            before?.call(copy,shader,r);shader.uniforms.uCut=cut;
            shader.fragmentShader="uniform float uCut;\n"+shader.fragmentShader.replace("#include <dithering_fragment>",
              "#include <dithering_fragment>\nif(uCut>0.5&&!gl_FrontFacing)gl_FragColor.rgb=mix(vec3(.66,.66,.64),vec3(.4,.42,.43),step(.72,fract((gl_FragCoord.x+gl_FragCoord.y)/11.)));");
          };
          copy.userData.base={opacity:copy.opacity,transparent:copy.transparent,depthWrite:copy.depthWrite};
          mats.set(material,copy);
        }
        return mats.get(material);
      };
      mesh.material=Array.isArray(mesh.material)?mesh.material.map(own):own(mesh.material);
      if(isHose(name))mesh.geometry=mesh.geometry.clone();
      if(studio)shade(name,mesh);
    }
    const size=box.getSize(V());
    parts.set(name,{name,pivot,meshes,mats:[...mats.values()],centre,box,size,hose:isHose(name)?meshes[0]:null,flow:null});
  }
  const shade=(name,mesh)=>{
    const flat=name.startsWith("Matte"),clear=[mesh.material].flat().some(material=>material.userData.base.transparent);
    mesh.receiveShadow=flat||name.startsWith("Utskrift");mesh.castShadow=!flat&&!clear;
  };
  function remove(name){
    const part=parts.get(name);
    if(!part)return;
    root.remove(part.pivot);parts.delete(name);
    for(const mesh of part.meshes)mesh.geometry.dispose();
    for(const material of part.mats)material.dispose();
  }
  /** A part from geometry in the model's coordinates: [{geometry,color,metalness,roughness}]. */
  function add(name,list){
    remove(name);
    adopt(name,list.map(({geometry,...look})=>{const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial(look));root.add(mesh);return mesh}));
  }
  /** A copy of a part as it is mounted, moved by `matrix`, under the name `as`. */
  function copy(name,as,matrix){
    const part=parts.get(name);
    if(!part)return;
    remove(as);
    part.pivot.position.copy(part.centre);part.pivot.quaternion.identity();part.pivot.scale.setScalar(1);part.pivot.updateMatrixWorld(true);
    adopt(as,part.meshes.map(mesh=>{
      const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld).applyMatrix4(matrix);
      const look=[mesh.material].flat()[0].clone();
      Object.assign(look,look.userData.base);
      const made=new T.Mesh(geometry,look);root.add(made);return made;
    }));
  }

  async function load(){
    const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
    const buffers=data?[data]:await Promise.all([url].flat().map(bytesOf));
    const groups=new Map();
    for(const buffer of buffers){
      const gltf=await loader.parseAsync(buffer.slice(0),"");
      if(disposed)return;
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse(o=>{if(o.isMesh){const name=nameOf(o);(groups.get(name)||groups.set(name,[]).get(name)).push(o)}});
    }
    for(const [name,meshes] of groups)adopt(name,meshes);
    loaded=true;
    const first=pending;pending=null;
    if(first)show(...first);
    resize();
  }

  // Points along a hose: the middle of the ring of vertices drawn last. Hose meshes are never reordered.
  function hosePoint(part,f){
    const mesh=part.hose,{index,attributes:{position}}=mesh.geometry,count=index?index.count:position.count;
    const span=Math.min(count,48),start=Math.floor(clamp(f*count-span/2,0,count-span)/3)*3,sum=V(),p=V();
    for(let i=start;i<start+span;i++)sum.add(p.fromBufferAttribute(position,index?index.getX(i):i));
    mesh.updateWorldMatrix(true,false);
    return sum.multiplyScalar(1/span).applyMatrix4(mesh.matrixWorld);
  }
  const drawPart=(mesh,f)=>{
    const g=mesh.geometry,count=g.index?g.index.count:g.attributes.position.count;
    g.setDrawRange(0,f>=1?Infinity:Math.floor(count*f/3)*3);
  };
  /** A bright skin over a hose, drawn from the first stage as far as f. */
  function flowOf(part){
    if(part.flow)return part.flow;
    const material=new T.MeshBasicMaterial({color:ACCENT,transparent:true,opacity:.92,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
    const meshes=part.meshes.map(mesh=>{const skin=new T.Mesh(mesh.geometry.clone(),material);skin.position.copy(mesh.position);skin.quaternion.copy(mesh.quaternion);skin.scale.copy(mesh.scale);part.pivot.add(skin);return skin});
    const bead=new T.Mesh(new T.SphereGeometry(.014,12,8),new T.MeshBasicMaterial({color:0xfff1dc}));root.add(bead);
    return part.flow={meshes,bead,material};
  }

  const boxOf=(wanted,offsets)=>{
    const box=new T.Box3();
    for(const name of wanted){
      const part=parts.get(name);
      if(!part)continue;
      const moved=offsets?.get(name);
      if(moved){const half=part.size.clone().multiplyScalar(moved.scale/2);box.expandByPoint(moved.at.clone().sub(half)).expandByPoint(moved.at.clone().add(half))}
      else box.union(offsets||!step.off?.[name]?part.box:part.box.clone().translate(list(step.off[name])));
    }
    return box;
  };
  /** The parts laid out in a grid facing the camera, each about the same size, for "Dette trenger du". */
  function layOut(items){
    const found=items.map((item,i)=>({...item,number:i+1,parts:item.parts.filter(name=>parts.has(name))})).filter(item=>item.parts.length);
    const aspect=width/height,cols=Math.max(2,Math.min(found.length,Math.round(Math.sqrt(found.length*aspect*.95)))),rows=Math.ceil(found.length/cols);
    const cell=.3,offsets=new Map(),spots=[];
    found.forEach((item,i)=>{
      const box=boxOf(item.parts),centre=box.getCenter(V()),size=box.getSize(V());
      const row=Math.floor(i/cols),inRow=Math.min(cols,found.length-row*cols);
      const at=V((i%cols-(inRow-1)/2)*cell,((rows-1)/2-row)*cell*1.18,0);
      const scale=clamp(cell*.82/Math.max(size.x,size.y,size.z*.8),.2,5);
      for(const name of item.parts){
        const part=parts.get(name);
        const yaw=new T.Quaternion().setFromAxisAngle(V(0,1,0),(item.yaw||0)*DEG);
        offsets.set(name,{at:part.centre.clone().sub(centre).multiplyScalar(scale).applyQuaternion(yaw).add(at),scale,yaw});
      }
      spots.push({item,at:at.clone().add(V(0,-cell*.5,0))});
    });
    const box=new T.Box3(V(-cols*cell/2,-rows*cell*1.18/2,-.05),V(cols*cell/2,rows*cell*1.18/2,.05));
    return {offsets,spots,box};
  }

  /* The service guide frames what happens: close on the regulator and the tool while a part comes loose,
     then calmly out to where it is laid. step.keys: [{u,home,at,laid,tools,extra}]. */
  let track=null;
  function keyBox(k){
    const box=new T.Box3(),add=(name,offset)=>{const part=parts.get(name);if(part)box.union(offset?part.box.clone().translate(offset):part.box)};
    for(const name of k.home)add(name,list(k.at));
    for(const name of k.laid||[]){const part=parts.get(name),to=step.place?.[name];if(part&&to)add(name,list(to).sub(part.centre))}
    for(const name of k.extra||[])add(name,step.off?.[name]&&list(step.off[name]));
    for(const tool of k.tools||[]){
      const axis=list(tool.axis).normalize(),way=axis.x<-.99?new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI):new T.Quaternion().setFromUnitVectors(V(1,0,0),axis);
      const q=new T.Quaternion().setFromAxisAngle(axis,(tool.roll||0)*DEG).multiply(way),at=list(tool.at);
      for(const name of tool.parts){
        const b=parts.get(name)?.box;
        if(b)for(let i=0;i<8;i++)box.expandByPoint(V(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyQuaternion(q).add(at));
      }
    }
    return box;
  }
  /** Where the camera looks and how far off it stands, for a box seen from the goal's side. */
  function fit(box,pad,min,aspect){
    const to=box.getCenter(V()),look=V(Math.sin(goal.az)*Math.cos(goal.el),Math.sin(goal.el),Math.cos(goal.az)*Math.cos(goal.el));
    const right=V(Math.cos(goal.az),0,-Math.sin(goal.az)),up=look.clone().cross(right);
    let w=0,h=0,deep=0;
    for(let i=0;i<8;i++){
      const corner=V(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(to);
      w=Math.max(w,Math.abs(corner.dot(right)));h=Math.max(h,Math.abs(corner.dot(up)));deep=Math.max(deep,corner.dot(look));
    }
    return {to,d:Math.max(min,Math.max(h/TAN,w/(TAN*aspect))*pad+deep*.5)};
  }
  function follow(at){
    if(!track)return;
    let i=0;
    while(i<track.length-1&&track[i+1].u<=at)i++;
    const a=track[i],b=track[Math.min(track.length-1,i+1)],f=b.u>a.u?ease(clamp((at-a.u)/(b.u-a.u))):0;
    goal.to.lerpVectors(a.to,b.to,f);goal.d=a.d+(b.d-a.d)*f;
  }

  function frameCamera(){
    if(!step)return;
    track=null;
    const narrow=width/height<.9,cam={az:0,el:0,pad:1.12,min:.42,...step.cam,...(narrow?step.narrow:null)},aspect=width/height;
    goal.az=cam.az*DEG;goal.el=cam.el*DEG;
    let box=null;
    if(step.keys?.length&&!layout&&loaded){
      track=step.keys.map(k=>({u:k.u,...fit(keyBox(k),k.pad||1.12,.2,aspect)}));
      follow(u);return;
    }
    if(layout)box=layout.box;
    else if(cam.box)box=new T.Box3(list(cam.box[0]),list(cam.box[1]));
    else if(!cam.d){
      const wanted=cam.fit||(step.have==="all"?[...parts.keys()]:[...step.have,...names(step.in),...names(step.grow)]);
      box=boxOf(wanted);
      if(box.isEmpty())box=boxOf(parts.keys());
    }
    if(box){
      box.getCenter(goal.to);
      // How large the box is as seen from this side.
      const look=V(Math.sin(goal.az)*Math.cos(goal.el),Math.sin(goal.el),Math.cos(goal.az)*Math.cos(goal.el));
      const right=V(Math.cos(goal.az),0,-Math.sin(goal.az)),up=look.clone().cross(right);
      let w=0,h=0,deep=0;
      for(let i=0;i<8;i++){
        const corner=V(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(goal.to);
        w=Math.max(w,Math.abs(corner.dot(right)));h=Math.max(h,Math.abs(corner.dot(up)));deep=Math.max(deep,corner.dot(look));
      }
      goal.d=Math.max(cam.min,(Math.max(h/TAN,w/(TAN*aspect)))*cam.pad+deep);
    }else{
      const to=Array.isArray(cam.to)?list(cam.to):parts.get(cam.to)?.centre.clone()||V(0,-.2,0);
      goal.to.copy(to);goal.d=cam.d*(aspect<1?Math.pow(1/aspect,.7):1);
    }
    if(cam.shift)goal.to.add(list(cam.shift));
  }

  function clearGroup(group){
    for(const child of [...group.children]){child.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});group.remove(child)}
  }
  // Things the models do not hold: a buoy, a knife, a torch. Simple shapes are enough to show the place.
  function makeProps(){
    clearGroup(extras);
    for(const prop of step.props||[]){
      const [a,b=a,c=a]=prop.size;
      const geometry=prop.shape==="box"?new T.BoxGeometry(a,b,c):prop.shape==="ball"?new T.SphereGeometry(a,20,14):
        prop.shape==="line"?new T.TubeGeometry(new T.CatmullRomCurve3(prop.points.map(list)),90,a,10):
        prop.shape==="ring"?new T.TorusGeometry(a,b,10,40):new T.CapsuleGeometry(a,b,6,16);
      const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:prop.color??ACCENT,roughness:.55,emissive:new T.Color(prop.color??ACCENT),emissiveIntensity:.25}));
      if(prop.shape!=="line")mesh.position.copy(list(prop.pos));
      if(prop.rot)mesh.rotation.set(...prop.rot.map(v=>v*DEG));
      mesh.userData={name:prop.name,pos:prop.pos?list(prop.pos):list(prop.points.at(-1))};
      extras.add(mesh);
    }
  }
  // The jointed diver of the drills, standing on land without any gear of its own, faint enough to see through.
  // It shows what goes over a shoulder and behind the neck. "forward" holds the arms ahead, out of the way
  // of cylinders at the sides.
  const OWN=/^(Finne|Fin|Maske|Vinge|Ryggplate|Flaske|Forstetrinn|Inflator|Computer|Stropper|Spenner|Vekt|Hovedventil|Reserve|Hette|Knebeskyttere|Larlommer)/;
  let diver=null,loading=null;
  async function makeBody(){
    loading||=import("./dykker3d.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896").then(({createDiver})=>createDiver({T,suit:"#8fb4c8",panel:"#8fb4c8"})).then(made=>{
      if(disposed)return made.dispose();
      diver=made;body=made.group;
      // Where the diver's own backplate is, ours takes its place.
      pose("down");
      const plate=new T.Box3();
      for(const [name,meshes] of Object.entries(made.meshes))if(name==="Ryggplate")for(const mesh of meshes)plate.expandByObject(mesh);
      made.anchor=plate.isEmpty()?V():V(0,-.22,.008).sub(plate.getCenter(V()));
      const material=new T.MeshStandardMaterial({color:0xa9cbdc,transparent:true,opacity:.3,roughness:.85,emissive:0x16404f,emissiveIntensity:.5});
      for(const [name,meshes] of Object.entries(made.meshes))for(const mesh of meshes){
        if(OWN.test(name))mesh.removeFromParent();
        else{mesh.material=material;mesh.renderOrder=3}
      }
      root.add(body);
    }).catch(error=>console.warn("Body unavailable",error));
    await loading;
    if(!diver||disposed||!step?.body)return;
    pose(String(step.body));draw();
  }
  function pose(kind){
    const at=diver.anchor||V(),forward=kind==="forward";
    // Standing upright: the legs straight down, in the diver's own frame where up is +Z.
    const legs=[1,-1].map(s=>[s*.1,0,-.46,s*.11,0,-.88,0,-1,0,0,0,-1,0]);
    const stand={position:at.toArray(),pitch:90,kick:0,legs};
    diver.body(stand);
    diver.body({...stand,look:diver.at("Feste nese").add(V(0,.7,1.5))});
    for(const [side,x] of [["V",1],["H",-1]]){
      const p=(forward?V(x*.13,-.1,.56):V(x*.33,-.66,.13)).add(diver.anchor?V():at);
      diver.arm(side,{p,q:diver.handQuat(side,forward?V(0,0,1):V(0,-1,0),forward?V(-x,0,0):V(-x,0,0)),elbow:forward?V(x,-.6,0):V(x,0,-.6)});
    }
  }
  function makeArrows(){
    clearGroup(arrows);
    // Arrows keep about the same size on screen, however close the camera is.
    const base=clamp(goal.d/1.8,.3,1.2);
    for(const arrow of [step.arrow].flat().filter(Boolean)){
      const k=base*(arrow.size||1);
      const group=new T.Group(),material=new T.MeshBasicMaterial({color:ACCENT,depthTest:false,transparent:true});
      const head=new T.Mesh(new T.ConeGeometry(.018*k,.048*k,20),material);
      if(arrow.around){
        const part=parts.get(arrow.around);
        if(!part&&!arrow.at){material.dispose();continue}
        const axis=list(arrow.axis||[0,0,1]).normalize(),dir=arrow.dir||1,sides=part?[part.size.x,part.size.y,part.size.z].sort((a,b)=>b-a):[.1,.1];
        const radius=(arrow.radius||sides[1]*.62+.012)*(studio?1.12:1),arc=Math.PI*1.5,d=track?track[0].d:goal.d;
        const ring=new T.Mesh(new T.TorusGeometry(radius,studio?d*.0036:.0055*k,10,72,arc),material);
        if(studio){head.geometry.dispose();head.geometry=new T.ConeGeometry(d*.013,d*.036,32)}
        const tip=dir>0?arc:0;
        head.position.set(Math.cos(tip)*radius,Math.sin(tip)*radius,0);
        head.rotation.z=dir>0?tip:tip+Math.PI;
        group.add(ring,head);
        group.quaternion.setFromUnitVectors(V(0,0,1),axis);
        if(studio){
          // The head stands where the ring is nearest the camera: there it is seen from the side.
          const look=V(Math.sin(goal.az)*Math.cos(goal.el),Math.sin(goal.el),Math.cos(goal.az)*Math.cos(goal.el)).applyQuaternion(group.quaternion.clone().invert());
          const front=Math.hypot(look.x,look.y)>.25?Math.atan2(look.y,look.x):.6;
          group.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),front-tip));
          group.userData.tip=V(Math.cos(tip)*radius,Math.sin(tip)*radius,0).applyQuaternion(group.quaternion);
        }
        group.position.copy(arrow.at?list(arrow.at):part.centre);
        if(group.userData.tip)group.userData.tip.add(group.position);
        group.userData.around=arrow.around;
      }else{
        const from=list(arrow.from),to=list(arrow.to),way=to.clone().sub(from),long=way.length();
        const shaft=new T.Mesh(new T.CylinderGeometry(.0065*k,.0065*k,Math.max(.01,long-.04*k),10),material);
        shaft.position.y=(long-.04*k)/2;head.position.y=long-.024*k;group.add(shaft,head);
        group.position.copy(from);group.quaternion.setFromUnitVectors(V(0,1,0),way.normalize());
      }
      group.userData.show=arrow.show;
      group.traverse(o=>{o.renderOrder=20});
      arrows.add(group);
    }
  }
  /* The oxygen fire: gas let in along the bore to the seat. Let in fast it is squeezed and gets white hot, and
     a grain of grease burns; let in slowly it stays cold. u below .5 is fast, above .52 slow. */
  let gas=null;
  function makeGas(fx){
    const curve=new T.CatmullRomCurve3(fx.path.map(list),false,"catmullrom",.1),geometry=new T.TubeGeometry(curve,160,fx.radius||.0032,16);
    geometry.setAttribute("color",new T.BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3));
    const solid=(extra)=>new T.MeshBasicMaterial({transparent:true,depthTest:false,toneMapped:false,...extra});
    const tube=new T.Mesh(geometry,solid({vertexColors:true,opacity:.93}));tube.renderOrder=10;
    const speck=new T.Mesh(new T.IcosahedronGeometry(.0017,1),solid({color:0xb9a24a}));speck.position.copy(list(fx.speck));speck.renderOrder=12;
    const glow=[[.0042,.75],[.0075,.34],[.012,.15]].map(([r,o])=>{const m=new T.Mesh(new T.SphereGeometry(r,24,16),solid({color:0xffd9a0,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.position.copy(speck.position);m.renderOrder=11;m.userData.o=o;return m});
    particles.add(tube,speck,...glow);
    return {tube,speck,glow};
  }
  function moveGas(){
    const fast=u<.51,fill=fast?progress(u,[.08,.17]):progress(u,[.57,.95]),heat=fast?progress(u,[.14,.24])*(1-progress(u,[.45,.51])):0;
    const flare=fast?progress(u,[.22,.3])*(1-progress(u,[.43,.5])):0;
    const {tube,speck,glow}=gas,position=tube.geometry.attributes.position,colour=tube.geometry.attributes.color;
    const rings=161,around=position.count/rings,c=new T.Color(),cold=new T.Color(0x2f7dff),warm=new T.Color(0xff6a1f),white=new T.Color(0xfff6dc);
    for(let i=0;i<rings;i++){
      const s=i/(rings-1),hot=heat*clamp((s-.45)/.5);
      if(hot<.55)c.copy(cold).lerp(warm,hot/.55);else c.copy(warm).lerp(white,(hot-.55)/.45);
      for(let j=0;j<around;j++)colour.setXYZ(i*around+j,c.r,c.g,c.b);
    }
    colour.needsUpdate=true;
    const count=tube.geometry.index.count;tube.geometry.setDrawRange(0,Math.floor(count*fill/96)*96);
    tube.visible=fill>0;
    speck.material.color.setHex(0xb9a24a).lerp(white,flare);speck.scale.setScalar(1+flare*.6);
    for(const m of glow){m.visible=flare>.01;m.material.opacity=m.userData.o*flare;m.scale.setScalar(.6+flare*.6)}
  }

  function makeParticles(){
    clearGroup(particles);gas=null;
    const fx=typeof step.fx==="string"?{type:step.fx}:step.fx;
    if(!fx)return;
    if(fx.type==="gass"){gas=makeGas(fx);return}
    const colour={bobler:0xd9f4ff,luft:0xffb35c,vann:0x7cc4f0,salt:0xffffff}[fx.type]??0xd9f4ff;
    const from=fx.pos?list(fx.pos):parts.get(fx.at)?.centre.clone()||V();
    const way=list(fx.dir||(fx.type==="bobler"?[0,1,0]:fx.type==="luft"?[0,0,1]:[0,-1,0])).normalize();
    for(let i=0;i<(fx.n||22);i++){
      const mesh=new T.Mesh(fx.type==="salt"?new T.BoxGeometry(.007,.007,.007):new T.SphereGeometry((.006+(i%3)*.002)*(fx.size||1),16,12),
        new T.MeshBasicMaterial({color:colour,transparent:true,opacity:.8}));
      mesh.userData={from,way,seed:i/(fx.n||22),spread:V(Math.sin(i*12.9),Math.sin(i*4.7),Math.sin(i*7.3)),fx};
      particles.add(mesh);
    }
  }
  function moveParticles(){
    if(gas)return moveGas();
    for(const mesh of particles.children){
      const {from,way,seed,spread,fx}=mesh.userData,t=(clock*(fx.speed||.55)+seed)%1;
      if(fx.within){
        // Fine bubbles from all over the parts, up to the surface and no further.
        const [a,b]=fx.within,at=k=>Math.abs(Math.sin((seed*997+k)*43.17))%1;
        const low=a[1]+at(2)*(b[1]-a[1]);
        mesh.position.set(a[0]+at(1)*(b[0]-a[0]),low+t*(fx.top-low),a[2]+at(3)*(b[2]-a[2]));
      }else mesh.position.copy(from).addScaledVector(way,t*(fx.length||.22)).addScaledVector(spread,.012+t*(fx.spread??.035));
      mesh.material.opacity=.85*(1-t);
      mesh.visible=u>=(fx.from||0)&&u<=(fx.to??1.01);
    }
  }

  function makeTags(){
    tags=[];
    if(!labels)return;
    labels.textContent="";
    const add=(text,anchor,extra="")=>{
      const element=document.createElement("span");element.className=`dy-mt-tag ${extra}`;element.innerHTML=text;labels.append(element);tags.push({element,anchor});
    };
    if(layout){
      for(const {item,at} of layout.spots)add(`<b>${item.number}</b><i></i>`,()=>at,"is-laid"),tags.at(-1).element.querySelector("i").textContent=item.short||item.name;
      return;
    }
    for(const tag of step.tag||[]){
      const part=parts.get(tag.part),prop=extras.children.find(mesh=>mesh.userData.name===tag.part);
      const fixed=tag.pos?list(tag.pos):null;
      if(!part&&!prop&&!fixed)continue;
      // A direction is read at the head of its arrow.
      const arrow=studio&&tag.arrow&&arrows.children.find(group=>group.userData.around===tag.part&&group.userData.tip);
      add("",arrow?()=>arrow.userData.tip:fixed?()=>fixed:prop?()=>prop.userData.pos:tag.end!==undefined&&part.hose?()=>hosePoint(part,tag.end):()=>part.pivot.position);
      tags.at(-1).element.textContent=tag.text;Object.assign(tags.at(-1),{name:tag.part,show:tag.show,side:tag.side,arrow});
      if(studio){const line=document.createElement("i");line.className="dy-mt-line";labels.append(line);tags.at(-1).line=line}
      if(tag.kind)tags.at(-1).element.classList.add(`is-${tag.kind}`);
    }
  }
  /** The part of the picture a set of parts covers, as [left,top,right,bottom]. */
  function rectOf(wanted){
    const rect=[1e9,1e9,-1e9,-1e9],p=V();
    for(const name of wanted){
      const part=parts.get(name);
      if(!part?.pivot.visible)continue;
      const b=part.box,move=part.pivot.position.clone().sub(part.centre);
      for(let i=0;i<8;i++){
        p.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).add(move).project(camera);
        const x=(p.x+1)/2*width,y=(1-p.y)/2*height;
        rect[0]=Math.min(rect[0],x);rect[1]=Math.min(rect[1],y);rect[2]=Math.max(rect[2],x);rect[3]=Math.max(rect[3],y);
      }
    }
    return rect[2]>rect[0]?rect:null;
  }
  const meets=(x,y,w,h,r)=>r&&x<r[2]&&x+w>r[0]&&y<r[3]&&y+h>r[1];
  /** A name stands beside what it names, never on it, with a thin line to it. */
  function placeBeside(){
    const taken=[],p=V(),body=rectOf(step.subject||[]),named=tags.map(tag=>rectOf([tag.name]));
    for(const [n,tag] of tags.entries()){
      const {element,anchor,line,show}=tag,there=(!show||u>=show[0]&&u<=show[1])&&(!tag.arrow||tag.arrow.visible);
      element.hidden=line.hidden=!there;
      if(!there)continue;
      p.copy(anchor()).project(camera);
      const x=clamp((p.x+1)/2*width,3,width-3),y=clamp((1-p.y)/2*height,3,height-3),w=element.offsetWidth,h=element.offsetHeight;
      let best=null,score=1e9;
      for(const reach of [36,70,115,170,250,340])for(const [dx,dy] of [...tag.side?[tag.side]:[],[1,0],[-1,0],[.8,-.7],[-.8,-.7],[.8,.7],[-.8,.7],[0,-1],[0,1]]){
        const left=clamp(x+dx*reach+(dx>.3?0:dx<-.3?-w:-w/2),4,width-w-4),top=clamp(y+dy*reach-h/2,4,height-h-4);
        let cost=tag.side&&dx===tag.side[0]&&dy===tag.side[1]?reach*.3:reach;
        if(meets(left,top,w,h,named[n]))cost+=4000;
        if(meets(left,top,w,h,body))cost+=1500;
        if(meets(left-4,top-4,w+8,h+8,[x-1,y-1,x+1,y+1]))cost+=6000;
        if(taken.some(box=>meets(left-4,top-3,w+8,h+6,box)))cost+=9000;
        if(cost<score){score=cost;best=[left,top]}
      }
      const [left,top]=best;
      taken.push([left,top,left+w,top+h]);
      element.style.transform=`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`;
      const fx=clamp(x,left,left+w),fy=clamp(y,top,top+h),long=Math.hypot(x-fx,y-fy);
      line.style.width=`${long.toFixed(1)}px`;line.style.transform=`translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px) rotate(${Math.atan2(y-fy,x-fx).toFixed(3)}rad)`;
      // A name whose part is out of the picture waits until the camera has it.
      if(p.z>1||Math.abs(p.x)>1.02||Math.abs(p.y)>1.02)element.hidden=line.hidden=true;
    }
  }
  function placeTags(){
    if(studio&&!layout)return placeBeside();
    const taken=[],p=V();
    for(const {element,anchor} of tags){
      p.copy(anchor()).project(camera);
      const x=(p.x+1)/2*width,y=(1-p.y)/2*height,w=element.offsetWidth,h=element.offsetHeight;
      const laid=element.classList.contains("is-laid");
      let left=clamp(x-w/2,4,width-w-4),top=clamp(laid?y-h/2:y-h-14,4,height-h-4);
      // Two names never cover each other.
      for(let i=0;i<8;i++){
        const hit=taken.find(box=>left<box.x+box.w&&left+w>box.x&&top<box.y+box.h&&top+h>box.y);
        if(!hit)break;
        top=hit.y+hit.h+2;
      }
      taken.push({x:left,y:top,w,h});
      element.style.transform=`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`;
      element.hidden=p.z>1;
    }
  }

  function apply(){
    if(!step)return;
    // The new parts shine for a moment after they arrive, then keep a faint glow.
    const pulse=clamp(1-(since-duration)/1.4),fresh=new Set([...names(step.in),...names(step.grow)]);
    const lit=new Set(step.glow||[]),ghost=new Set(step.ghost||[]);
    for(const part of parts.values()){
      const {pivot,name}=part;
      let state=partStateAt(step,name,u);
      const laid=layout?.offsets.get(name);
      if(layout)state={visible:Boolean(laid),p:1,drawn:1,fade:1};
      pivot.visible=state.visible;
      if(part.flow){part.flow.meshes.forEach(m=>{m.visible=false});part.flow.bead.visible=false}
      if(!state.visible)continue;
      pivot.position.copy(laid?laid.at:part.centre);pivot.scale.setScalar(laid?laid.scale:1);pivot.quaternion.identity();
      if(laid?.yaw)pivot.quaternion.copy(laid.yaw);
      const move=step.in?.find(item=>item.part===name),out=step.out?.find(item=>item.part===name);
      // `place` names where a part lies, `off` how far it has been moved from where it is mounted.
      const away=step.place?.[name]?list(step.place[name]).sub(part.centre):step.off?.[name]&&list(step.off[name]);
      if(move?.take||move?.put){
        // Two legs: `take` goes from mounted, out along the axis, to where it lies. `put` goes back.
        const home=move.start?list(move.start):V(),out=home.clone().add(list(move.take||move.put));
        const stops=move.take?[home,out,away||V()]:[away||V(),out,home],leg=state.p<.5?0:1;
        pivot.position.add(stops[leg].lerp(stops[leg+1],state.p*2-leg));
      }else{
        if(away&&!layout)pivot.position.add(away);
        if(move?.from)pivot.position.addScaledVector(list(move.from),1-state.p);
      }
      if(out?.to)pivot.position.addScaledVector(list(out.to),1-state.p);
      if(move?.turn)pivot.quaternion.setFromAxisAngle(list(move.turn.axis).normalize(),move.turn.deg*DEG*(1-state.p));
      for(const spin of step.spin||[])if(spin.part===name){
        const p=progress(u,spin.at||[.55,1]);
        pivot.quaternion.multiply(new T.Quaternion().setFromAxisAngle(list(spin.axis).normalize(),-spin.turns*Math.PI*2*(1-p)));
      }
      if(part.hose)for(const mesh of part.meshes)drawPart(mesh,state.drawn);
      const path=step.path?.find(item=>item.part===name);
      if(path&&!layout)pivot.position.add(list(alongPoints(path.points,progress(u,path.at||[0,1]))));
      const morph=step.morph?.find(item=>item.part===name),wipe=step.wipe?.find(item=>item.part===name);
      for(const mesh of part.meshes){
        const weights=mesh.morphTargetInfluences;
        if(weights){
          const from=morph?.from??0,value=morph?from+((morph.to??weights.length)-from)*progress(u,morph.at):0;
          shapeWeights(value,weights.length).forEach((w,i)=>{weights[i]=w});
        }
        // Geometry is shared by the steps, so a part that was wiped on is drawn whole again.
        if(!part.hose&&(wipe||mesh.userData.wiped)){mesh.userData.wiped=Boolean(wipe);drawPart(mesh,wipe?progress(u,wipe.at):1)}
      }
      // Without movement the mark stays, so it is still clear what is new.
      const colour=step.red?.includes(name)?RED:step.green?.includes(name)?GREEN:ACCENT;
      const glow=colour!==ACCENT?.75:lit.has(name)?.34:fresh.has(name)&&!step.plain?(still()?.34:.5*pulse):0;
      const cut=step.cut?.includes(name)&&!laid?1:0;
      const faint=ghost.has(name);
      for(const material of part.mats){
        const base=material.userData.base,opacity=base.opacity*(faint?.13:1)*state.fade;
        const transparent=base.transparent||opacity<.999;
        if(material.transparent!==transparent){material.transparent=transparent;material.needsUpdate=true}
        material.opacity=opacity;material.depthWrite=transparent?!faint&&base.depthWrite&&opacity>.6:base.depthWrite;
        material.emissiveIntensity=faint?0:glow;material.emissive.setHex(colour);
        if(material.userData.cut&&material.userData.cut.value!==cut){material.userData.cut.value=cut;material.clippingPlanes=cut?[slice]:null;material.needsUpdate=true}
        if(step.uv&&name==="Oljesøl"){material.emissive.setHex(0xb8ff3a);material.emissiveIntensity=1.3}
      }
    }
    // The section is cut from the front, unless the step says from where.
    const [nx,ny,nz,c]=step.slice||[0,0,-1,0];slice.normal.set(nx,ny,nz);slice.constant=c;
    for(const tool of step.tools||[]){
      const axis=list(tool.axis).normalize(),way=axis.x<-.99?new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI):new T.Quaternion().setFromUnitVectors(V(1,0,0),axis);
      const show=tool.show||[0,1];
      if(u<show[0]-.001||u>show[1]+.001){for(const name of tool.parts){const part=parts.get(name);if(part)part.pivot.visible=false}continue}
      const p=progress(u,tool.during||[0,.45]),turned=new T.Quaternion().setFromAxisAngle(axis,((tool.turns||0)*(p-1)*Math.PI*2)+(tool.roll||0)*DEG).multiply(way);
      const at=list(tool.at);
      if(tool.pull)at.addScaledVector(list(tool.pull),p);
      for(const name of tool.parts){
        const part=parts.get(name);
        if(!part)continue;
        part.pivot.visible=true;part.pivot.scale.setScalar(1);part.pivot.quaternion.copy(turned);part.pivot.position.copy(part.centre).applyQuaternion(turned).add(at);
        for(const material of part.mats){material.opacity=material.userData.base.opacity;material.emissiveIntensity=0}
      }
    }
    // Under the ultraviolet lamp the room goes dark.
    key.intensity=step.uv?.5:studio?1.9:1.6;rim.intensity=step.uv?.4:studio?1.4:1.8;sky.intensity=step.uv?.12:studio?.3:.45;
    scene.environmentIntensity=step.uv?.08:studio?1:.75;
    // Violet fill, so the part can still be made out under the lamp.
    sky.color.setHex(step.uv?0x8a5cff:0xd8efff);if(step.uv)sky.intensity=1.5;
    // A part carried on the end of a growing hose, and the gas running through hoses.
    for(const grow of step.grow||[]){
      const hose=parts.get(grow.part),end=parts.get(grow.carry);
      if(!hose?.hose||!end||layout)continue;
      const f=progress(u,grow.at||[.3,1]);
      end.pivot.visible=f>0;end.pivot.position.copy(end.centre).add(hosePoint(hose,f).sub(hosePoint(hose,1)));
    }
    for(const flow of step.flow||[]){
      const part=parts.get(flow.part);
      if(!part?.hose||layout)continue;
      const f=progress(u,flow.at||[0,1]),skin=flowOf(part);
      for(const mesh of skin.meshes){mesh.visible=f>0;drawPart(mesh,f)}
      skin.bead.visible=f>0&&f<1;
      if(skin.bead.visible)skin.bead.position.copy(hosePoint(part,f));
    }
    if(body)body.visible=Boolean(step.body);
    for(const group of arrows.children){const show=group.userData.show;group.visible=show?u>=show[0]-.001&&u<=show[1]+.001:u<.97||step.keepArrow!==false}
  }

  function render(){
    const az=now.az+turnAz,el=clamp(now.el+turnEl,-1.45,1.45);
    camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(now.d).add(now.to);
    camera.lookAt(now.to);camera.updateMatrixWorld();
    moveParticles();
    renderer.render(scene,camera);
    if(labels)placeTags();
  }
  const settled=()=>now.to.distanceToSquared(goal.to)<1e-7&&Math.abs(now.az-goal.az)+Math.abs(now.el-goal.el)+Math.abs(now.d-goal.d)<2e-3;
  function glide(k){
    now.to.lerp(goal.to,k);now.el+=(goal.el-now.el)*k;now.d+=(goal.d-now.d)*k;
    now.az+=(goal.az-now.az)*k;
  }
  function tick(time){
    frame=0;
    const delta=last?Math.min(.05,(time-last)/1000):.016;last=time;clock+=delta;since+=delta;
    if(playing){u=Math.min(1,u+delta/duration);if(u>=1)playing=false}
    follow(u);
    if(settled())glide(1);else glide(1-Math.exp(-delta*(track?8:5)));
    apply();render();
    if(playing||!settled()||particles.children.length&&!gas&&!still()||step&&since<duration+1.5)queue();else last=0;
  }
  const still=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
  const queue=()=>{if(!frame&&visible&&!disposed&&loaded&&!document.hidden)frame=requestAnimationFrame(tick)};
  const draw=()=>{if(loaded&&!disposed){apply();render();queue()}};

  // A dark studio with soft boxes and real shadows, for small metal parts close up (the service guide).
  function makeStudio(){
    studio=true;
    const room=new T.Scene(),pmrem=new T.PMREMGenerator(renderer);
    room.background=new T.Color(0x0d1418);
    for(const [colour,strength,x,y,z,w,h] of [[0xffffff,4,0,6,2,8,5],[0xffffff,5,-6,1.5,2,1.2,7],[0xfff0dd,3,6,2,0,1,6],[0xbfdcef,1.4,0,1,-6,10,3],[0x8fa4b0,.9,0,0,6,12,2],[0x2a3338,1,0,-6,0,14,14]]){
      const wall=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(colour).multiplyScalar(strength),side:T.DoubleSide}));
      wall.position.set(x,y,z);wall.lookAt(0,0,0);room.add(wall);
    }
    scene.environment?.dispose();scene.environment=pmrem.fromScene(room,.015).texture;pmrem.dispose();
    room.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    key.position.set(.25,1,.35);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0004;key.shadow.normalBias=.0015;
    Object.assign(key.shadow.camera,{left:-.28,right:.28,top:.28,bottom:-.28,near:.4,far:1.8});key.shadow.camera.updateProjectionMatrix();
    for(const part of parts.values())for(const mesh of part.meshes)shade(part.name,mesh);
  }
  function show(next,{instant=false}={}){
    if(!loaded){pending=[next,{instant}];return}
    if(next.studio&&!studio)makeStudio();
    const first=!step,changed=step!==next;
    step=next;duration=step.hold||2.6;turnAz=turnEl=0;
    layout=step.layout?layOut(step.layout):null;
    if(changed){
      if(step.body)makeBody();
      makeProps();makeParticles();
    }
    frameCamera();if(changed)makeArrows();makeTags();
    // Turn the short way round.
    while(goal.az-now.az>Math.PI)now.az+=Math.PI*2;
    while(now.az-goal.az>Math.PI)now.az-=Math.PI*2;
    const calm=instant||still();
    u=calm?step.calm??1:0;playing=!calm;since=calm?99:0;follow(u);
    if(calm||first||layout)glide(1);
    draw();
  }
  function seek(value){u=clamp(value);playing=false;since=99;follow(u);glide(1);if(loaded){apply();render()}}
  function replay(){
    if(!step)return;
    turnAz=turnEl=0;u=still()?step.calm??1:0;playing=!still();since=still()?99:0;draw();
  }
  function turn(dx,dy){turnAz-=dx*.008;turnEl+=dy*.006;if(loaded)render()}
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    width=w;height=h;
    renderer.setPixelRatio(Math.min(1.75,globalThis.devicePixelRatio||1));renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    if(!loaded||!step)return;
    if(layout){layout=layOut(step.layout);makeTags()}
    frameCamera();follow(u);glide(1);apply();render();queue();
  }
  const watcher=globalThis.IntersectionObserver?new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;last=0;queue()}):null;
  watcher?.observe(canvas);
  const wake=()=>{last=0;queue()};
  document.addEventListener("visibilitychange",wake);

  const ready=load();
  return {ready,show,seek,replay,turn,resize,add,copy,remove,
    /** Names of the parts in the model. */
    parts:()=>[...parts.keys()],
    has:name=>parts.has(name),
    box:name=>parts.get(name)?.box,
    dispose(){
      disposed=true;cancelAnimationFrame(frame);watcher?.disconnect();document.removeEventListener("visibilitychange",wake);
      if(labels)labels.textContent="";
      diver?.dispose();
      scene.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose?.()});
      scene.environment?.dispose();renderer.dispose();renderer.forceContextLoss();
    }};
}
