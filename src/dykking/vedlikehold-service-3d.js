// A regulator stage pulled apart: a slider moves the parts, a filter fades what is not asked for, and
// picking a part takes the camera there. Draws only while something moves.
const FOV=30,TAN=Math.tan(FOV/2*Math.PI/180),DEG=Math.PI/180;
export const COLOURS={byttes:0xffa23f,sjekkes:0x8fd0ff};
// Housings are see-through, so what sits inside them shows.
const GLASS=new Set(["Hus","Krone","Membranklemme","Endekappe","Frontdeksel","Eksosdeksel","Ventilrør"]);
const nameOf=mesh=>{for(let node=mesh;node;node=node.parent){const name=node.userData?.body||node.userData?.name;if(name)return name}return mesh.name};

export function createExploder(T,canvas,{url,parts:list,view,onPick,still=false}){
  const V=(a=[0,0,0])=>new T.Vector3(a[0],a[1],a[2]);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(FOV,1,.01,20);
  {
    const room=new T.Scene(),pmrem=new T.PMREMGenerator(renderer);room.background=new T.Color(0x24485a);
    for(const [colour,strength,x,y,z,size] of [[0xffffff,3,0,6,1,7],[0xbfe2f2,1.6,-6,1,3,5],[0xffe6cc,1.1,6,0,2,4],[0x9fc4d8,.8,0,0,-6,8]]){
      const wall=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({color:new T.Color(colour).multiplyScalar(strength),side:T.DoubleSide}));
      wall.position.set(x,y,z);wall.lookAt(0,0,0);room.add(wall);
    }
    scene.environment=pmrem.fromScene(room,.03).texture;scene.environmentIntensity=.75;pmrem.dispose();
    room.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  }
  const light=new T.DirectionalLight(0xffffff,1.5);light.position.set(1,2,3);
  scene.add(light,new T.HemisphereLight(0xd8efff,0x0b2b3a,.5));

  const known=new Map(list.map(item=>[item.part,item])),parts=new Map();
  let state={apart:1,filter:"alt",selected:"",seat:false},shown=1,frame=0,last=0,width=1,height=1,disposed=false,loaded=false,turnAz=0,turnEl=0;
  const goal={to:V(),d:1},now={to:V(),d:1,az:0,el:0};
  let first=true;

  async function load(){
    const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
    const response=await fetch(url);
    if(!response.ok)throw new Error(`Fant ikke modellen (${response.status})`);
    const gltf=await loader.parseAsync(await response.arrayBuffer(),"");
    if(disposed)return;
    gltf.scene.updateMatrixWorld(true);
    const meshes=[];gltf.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
    for(const mesh of meshes){
      const name=nameOf(mesh),item=known.get(name);
      const material=mesh.material.clone();material.side=T.DoubleSide;
      // The two seats seen close up look like rubber; only the wear is coloured.
      if(item?.seat){material.color.setHex({"Spor i sete":0xff7a5c,"Sete nytt merke":0x8d9aa3}[name]??0x3c464d);material.metalness=0;material.roughness=.7}
      else if(item?.cat==="byttes"||item?.cat==="sjekkes"){material.color.setHex(COLOURS[item.cat]);material.metalness=.15;material.roughness=.45}
      else if(item){material.color.setHex(material.metalness>.5?0xc4ced5:0x2c363e)}
      material.emissive=new T.Color(0xffffff);material.emissiveIntensity=0;
      const box=new T.Box3().expandByObject(mesh),group=new T.Group();
      scene.add(group);group.attach(mesh);mesh.material=material;mesh.userData.part=name;
      parts.set(name,{name,group,mesh,material,box,off:V(item?.off),seat:Boolean(item?.seat)});
    }
    loaded=true;resize();
  }
  // Faces the service guide lights red are nodes without a text of their own, and are not shown here.
  const visible=part=>known.has(part.name)&&(state.seat?part.seat:!part.seat);
  const inFilter=part=>{
    const cat=known.get(part.name)?.cat;
    return state.filter==="alt"||(state.filter==="byttes"?cat==="byttes":cat!=="byttes");
  };
  const boxOf=(part,apart)=>part.box.clone().translate(part.off.clone().multiplyScalar(part.seat?0:apart));
  function aim(){
    const picked=parts.get(state.selected),one=picked&&visible(picked);
    // A single part is seen a bit more from the side, so that flat rings and discs do not turn into lines.
    const az=(state.seat?0:view.az+(one?34:0))*DEG,el=(state.seat?0:view.el)*DEG;
    const boxes=[...parts.values()].filter(part=>one?part===picked:visible(part)).map(part=>boxOf(part,state.apart));
    if(!boxes.length)return;
    boxes.reduce((all,box)=>all.union(box),new T.Box3()).getCenter(goal.to);
    const look=V([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)]),right=V([Math.cos(az),0,-Math.sin(az)]),up=look.clone().cross(right);
    // Far enough for every corner of every part to be inside the picture.
    const margin=one?1.7:1.06,across=TAN*width/height;
    let d=0;
    for(const box of boxes)for(let i=0;i<8;i++){
      const corner=V([i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z]).sub(goal.to),deep=corner.dot(look);
      d=Math.max(d,Math.abs(corner.dot(right))*margin/across+deep,Math.abs(corner.dot(up))*margin/TAN+deep);
    }
    // One part keeps some of its surroundings, so the reader sees where it sits.
    goal.d=Math.max(one?.24:.14,d);
    now.az=az;now.el=el;
  }
  function paint(){
    for(const part of parts.values()){
      part.group.visible=visible(part);
      part.group.position.copy(part.off).multiplyScalar(part.seat?0:shown);
      const picked=state.selected===part.name,off=!inFilter(part),faint=state.selected&&!picked&&!state.seat;
      const opacity=off?.07:faint?.22:GLASS.has(part.name)&&!picked?.42:1;
      const material=part.material,see=opacity<1;
      if(material.transparent!==see){material.transparent=see;material.needsUpdate=true}
      material.opacity=opacity;material.depthWrite=!see||opacity>.35;
      material.emissiveIntensity=picked?.16:0;
      part.mesh.renderOrder=see?2:1;
    }
  }
  function render(){
    const az=now.az+turnAz,el=Math.max(-1.45,Math.min(1.45,now.el+turnEl));
    camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(now.d).add(now.to);
    camera.lookAt(now.to);
    renderer.render(scene,camera);
  }
  function tick(time){
    frame=0;
    const delta=last?Math.min(.05,(time-last)/1000):.016;last=time;
    const k=still||first?1:1-Math.exp(-delta*7);first=false;
    shown+=(state.apart-shown)*k;now.to.lerp(goal.to,k);now.d+=(goal.d-now.d)*k;
    paint();render();
    if(Math.abs(state.apart-shown)>1e-3||now.to.distanceTo(goal.to)>2e-4||Math.abs(now.d-goal.d)>5e-4)queue();else last=0;
  }
  const queue=()=>{if(!frame&&loaded&&!disposed)frame=requestAnimationFrame(tick)};
  function set(next){
    const turned=next.selected!==undefined&&next.selected!==state.selected||next.seat!==undefined&&next.seat!==state.seat;
    state={...state,...next};
    if(turned){turnAz=turnEl=0}
    if(loaded){aim();queue()}
  }
  function resize(){
    width=canvas.clientWidth||1;height=canvas.clientHeight||1;
    renderer.setPixelRatio(Math.min(2,globalThis.devicePixelRatio||1));renderer.setSize(width,height,false);
    camera.aspect=width/height;camera.updateProjectionMatrix();
    if(loaded){aim();queue()}
  }
  const ray=new T.Raycaster(),point=new T.Vector2();
  /** The part under a point on the screen; a housing only when nothing is behind it. */
  function pick(x,y){
    const r=canvas.getBoundingClientRect();
    point.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1);
    ray.setFromCamera(point,camera);
    const hits=ray.intersectObjects([...parts.values()].filter(part=>visible(part)&&inFilter(part)).map(part=>part.mesh),false);
    const hit=hits.find(found=>!GLASS.has(found.object.userData.part))||hits[0];
    if(hit)onPick(hit.object.userData.part);
  }
  return {
    ready:load(),set,resize,pick,
    turn(dx,dy){turnAz-=dx*.008;turnEl+=dy*.006;queue()},
    dispose(){
      disposed=true;cancelAnimationFrame(frame);
      for(const part of parts.values()){part.mesh.geometry.dispose();part.material.dispose()}
      scene.environment?.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
