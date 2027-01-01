// A glass cylinder in 3D, filled in layers: what was left in it, then oxygen, then air.
// The page shows a drawing of the same layers until this is ready, and when WebGL is missing.
import {reducedMotion} from "./dive-part.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {loadThree} from "./dykker3d.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const FULL=300;
// The cylinder and its valve are the parts of the BCD model, so the two pages show the same cylinder.
const MODEL="./assets/models/dykking-vest.glb",VALVE=["Flaskekran","Kranratt","DIN-ratt","Flaskefot"];
// Height of the whole cylinder with valve in the scene, and how much wider than the model it is drawn.
const FOOT=-1.5,TALL=3.3,WIDE=1.25;

async function loadCylinder(T){
  const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
  const response=await fetch(MODEL);
  if(!response.ok)throw new Error(`Fant ikke modellen (${response.status})`);
  const {scene}=await loader.parseAsync(await response.arrayBuffer(),"");
  scene.updateMatrixWorld(true);
  const meshes={};
  scene.traverse(o=>{if(o.isMesh)meshes[String(o.userData?.name||o.name).replace(/_/g," ")]=o});
  const points=mesh=>{const at=mesh.geometry.attributes.position;return Array.from({length:at.count},(_,i)=>new T.Vector3().fromBufferAttribute(at,i).applyMatrix4(mesh.matrixWorld))};
  const flask=points(meshes.Flaske),valve=points(meshes.Flaskekran);
  const box=new T.Box3().setFromPoints(flask),axis=box.getCenter(new T.Vector3());
  const k=TALL/(new T.Box3().setFromPoints(valve).max.y-box.min.y),up=y=>FOOT+(y-box.min.y)*k;
  // The outline of the glass, taken from the rings of the model: radius for each height.
  const rings=new Map();
  for(const p of flask){const y=Math.round(up(p.y)*50)/50,r=Math.hypot(p.x-axis.x,p.z-axis.z)*k*WIDE;rings.set(y,Math.max(r,rings.get(y)??0))}
  const profile=[...rings].sort((a,b)=>a[0]-b[0]).map(([y,r])=>[r,y]);
  profile.unshift([0,profile[0][1]]);
  const fittings=VALVE.filter(name=>meshes[name]).map(name=>{
    const geometry=meshes[name].geometry.clone(),wide=name==="Flaskefot"?WIDE:1;
    const all=points(meshes[name]).flatMap(p=>[(p.x-axis.x)*k*wide,up(p.y),(p.z-axis.z)*k*wide]);
    geometry.setAttribute("position",new T.Float32BufferAttribute(all,3));geometry.computeVertexNormals();
    return {geometry,material:meshes[name].material};
  });
  return {profile,fittings};
}

/** Returns {set(layers),stop()}. layers: [{bar,colour}] from the bottom up, the same number every time. */
export function mountTank(canvas,{ready=()=>{}}={}){
  const calm=reducedMotion();
  let stopped=false,wanted=[],set=null,dispose=()=>{};
  loadThree().then(async T=>{
    if(stopped)return;
    const {profile,fittings}=await loadCylinder(T);
    if(stopped)return;
    const widest=Math.max(...profile.map(([r])=>r)),shoulder=profile.findLast(([r])=>r>widest*.9)[1];
    const low=profile[0][1],heightOf=bar=>low+Math.max(0,Math.min(FULL,bar))/FULL*(shoulder+.12-low);
    const radiusAt=y=>{
      for(let i=1;i<profile.length;i++)if(y<=profile[i][1]&&profile[i][1]>profile[i-1][1]){
        const [r0,y0]=profile[i-1],[r1,y1]=profile[i];return r0+(r1-r0)*(y-y0)/(y1-y0);
      }
      return profile.at(-1)[0];
    };
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    renderer.localClippingEnabled=true;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
    const world=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.1,40),model=new T.Group(),own=[];
    const keep=item=>{own.push(item);return item};
    world.add(new T.HemisphereLight(0xd9f4ff,0x0a2a3b,1.7),model);
    for(const [colour,power,x,y,z] of [[0xffffff,2.2,2.5,3,4],[0x9fd4ee,2.6,-4,1,-2]]){const light=new T.DirectionalLight(colour,power);light.position.set(x,y,z);world.add(light)}
    const lathe=grow=>keep(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*grow,y)),48));
    const material=options=>keep(new T.MeshStandardMaterial(options));
    const add=(geometry,mat,y=0,order=0)=>{const mesh=new T.Mesh(geometry,mat);mesh.position.y=y;mesh.renderOrder=order;model.add(mesh);return mesh};

    add(lathe(1.045),material({color:0xcfefff,transparent:true,opacity:.16,roughness:.12,metalness:.4,side:T.DoubleSide,depthWrite:false}),0,3);
    for(const {geometry,material:own_} of fittings){keep(own_);own_.metalness=Math.min(own_.metalness,.75);add(keep(geometry),own_)}
    // Marks every 50 bar.
    const mark=material({color:0xffffff,transparent:true,opacity:.5});
    for(let bar=50;bar<FULL;bar+=50)add(keep(new T.TorusGeometry(radiusAt(heightOf(bar))*1.05,.006,8,64,Math.PI/3)),mark,heightOf(bar),4).rotation.set(Math.PI/2,0,Math.PI/3);

    const layers=[],bubble=keep(new T.SphereGeometry(1,10,8)),shine=material({color:0xffffff,emissive:0xffffff,emissiveIntensity:.35,transparent:true,opacity:.6});
    const layer=colour=>{
      const bottom=new T.Plane(new T.Vector3(0,1,0),0),top=new T.Plane(new T.Vector3(0,-1,0),0);
      const body=add(lathe(.985),material({color:colour,emissive:colour,emissiveIntensity:.18,roughness:.5,transparent:true,opacity:.82,side:T.DoubleSide,clippingPlanes:[bottom,top]}),0,1);
      const lid=add(keep(new T.CircleGeometry(1,48)),material({color:colour,emissive:colour,emissiveIntensity:.55,side:T.DoubleSide}),0,2);
      lid.rotation.x=-Math.PI/2;
      return {bottom,top,body,lid,colour};
    };
    const bubbles=Array.from({length:26},(_,i)=>{const mesh=add(bubble,shine,0,2);mesh.userData={a:i*2.4,d:.12+(i*.137)%.34,phase:(i*.618)%1};return mesh});
    let shown=[],yaw=-.5,spin=null,frame=0,last=0,time=0,visible=true,busy=0;
    const draw=now=>{
      frame=0;
      const delta=last?Math.min(.05,(now-last)/1000):0;last=now;time+=delta;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w&&h){
        const size=renderer.getSize(new T.Vector2());
        if(size.x!==w||size.y!==h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
        const distance=Math.max(8.6,4.6/camera.aspect);
        camera.position.set(0,.9,distance);camera.lookAt(0,.05,0);
        // One layer at a time fills or drains, from the bottom up, like a real fill.
        let step=calm?1e4:delta*140;
        busy=0;
        shown=wanted.map((item,i)=>{
          const from=shown[i]??0,move=Math.max(-step,Math.min(step,item.bar-from));
          step-=Math.abs(move);if(move){busy=i+1}
          return from+move;
        });
        let below=0;
        layers.forEach((item,i)=>{
          const from=heightOf(below),to=heightOf(below+=shown[i]),on=shown[i]>.05;
          item.body.visible=item.lid.visible=on;
          item.bottom.constant=-from;item.top.constant=to;
          item.lid.position.y=to;item.lid.scale.setScalar(radiusAt(to)*.98);
        });
        const surface=heightOf(below);
        for(const mesh of bubbles){
          const {a,d,phase}=mesh.userData,t=(time*(busy?.55:.16)+phase)%1,y=low+(surface-low)*t,r=Math.min(d,radiusAt(y)*.85);
          mesh.visible=below>1&&!calm;mesh.position.set(Math.cos(a)*r,y,Math.sin(a)*r);mesh.scale.setScalar(.012+(busy?.022:.008)*t);
        }
        if(!spin&&!calm)yaw+=delta*.16;
        model.rotation.y=yaw;
        renderer.render(world,camera);
      }
      queue();
    };
    const queue=()=>{if(!frame&&visible&&!stopped&&!document.hidden&&(!calm||busy))frame=requestAnimationFrame(draw)};
    const wake=()=>{last=0;frame||=requestAnimationFrame(draw)};
    set=()=>{while(layers.length<wanted.length)layers.push(layer(new T.Color(wanted[layers.length].colour)));wake()};
    const watcher=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;if(visible)wake()});
    watcher.observe(canvas);
    const sizes=new ResizeObserver(wake);sizes.observe(canvas);
    document.addEventListener("visibilitychange",wake);
    const down=event=>{spin=event.clientX;canvas.setPointerCapture?.(event.pointerId)};
    const move=event=>{if(spin===null)return;yaw+=(event.clientX-spin)*.01;spin=event.clientX;wake()};
    const up=()=>{spin=null};
    canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);
    for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,up);
    dispose=()=>{
      cancelAnimationFrame(frame);watcher.disconnect();sizes.disconnect();document.removeEventListener("visibilitychange",wake);
      for(const item of own)item.dispose();renderer.dispose();renderer.forceContextLoss();
    };
    set();ready();
  }).catch(error=>{if(!stopped)console.warn("3D scene unavailable",error)});
  return {
    set(layers){wanted=layers;set?.()},
    stop(){stopped=true;dispose()}
  };
}
