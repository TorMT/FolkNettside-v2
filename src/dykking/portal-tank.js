// A glass cylinder in 3D, filled in layers: what was left in it, then oxygen, then air.
// The page shows a drawing of the same layers until this is ready, and when WebGL is missing.
import {reducedMotion} from "./dive-part.js";
import {loadThree} from "./dykker3d.js";

const FULL=300,LOW=-1.5,HIGH=1.02;
// Radius and height of the inside of the cylinder, from the foot to the neck.
const PROFILE=[[0,-1.5],[.42,-1.5],[.52,-1.43],[.55,-1.3],[.55,.9],[.52,1.08],[.43,1.24],[.28,1.36],[.14,1.42],[.13,1.56]];
const radiusAt=y=>{
  for(let i=1;i<PROFILE.length;i++)if(y<=PROFILE[i][1]&&PROFILE[i][1]>PROFILE[i-1][1]){
    const [r0,y0]=PROFILE[i-1],[r1,y1]=PROFILE[i];return r0+(r1-r0)*(y-y0)/(y1-y0);
  }
  return .13;
};
const heightOf=bar=>LOW+Math.max(0,Math.min(FULL,bar))/FULL*(HIGH-LOW+.34);

/** Returns {set(layers),stop()}. layers: [{bar,colour}] from the bottom up, the same number every time. */
export function mountTank(canvas,{ready=()=>{}}={}){
  const calm=reducedMotion();
  let stopped=false,wanted=[],set=null,dispose=()=>{};
  loadThree().then(T=>{
    if(stopped)return;
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    renderer.localClippingEnabled=true;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
    const world=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.1,40),model=new T.Group(),own=[];
    const keep=item=>{own.push(item);return item};
    world.add(new T.HemisphereLight(0xd9f4ff,0x0a2a3b,1.7),model);
    for(const [colour,power,x,y,z] of [[0xffffff,2.2,2.5,3,4],[0x9fd4ee,2.6,-4,1,-2]]){const light=new T.DirectionalLight(colour,power);light.position.set(x,y,z);world.add(light)}
    const lathe=grow=>keep(new T.LatheGeometry(PROFILE.map(([r,y])=>new T.Vector2(r*grow,y)),48));
    const material=options=>keep(new T.MeshStandardMaterial(options));
    const add=(geometry,mat,y=0,order=0)=>{const mesh=new T.Mesh(geometry,mat);mesh.position.y=y;mesh.renderOrder=order;model.add(mesh);return mesh};

    add(lathe(1.045),material({color:0xcfefff,transparent:true,opacity:.16,roughness:.12,metalness:.4,side:T.DoubleSide,depthWrite:false}),0,3);
    const metal=material({color:0xd7e2e8,roughness:.32,metalness:.75});
    add(keep(new T.CylinderGeometry(.17,.17,.2,32)),metal,1.62);
    add(keep(new T.CylinderGeometry(.09,.09,.16,24)),metal,1.79);
    add(keep(new T.CylinderGeometry(.11,.11,.3,24)),material({color:0x111c22,roughness:.6}),1.64).rotation.z=Math.PI/2;
    model.children.at(-1).position.x=.26;
    add(keep(new T.TorusGeometry(.56,.035,12,64)),material({color:0x0b1f2b,roughness:.7}),-1.3).rotation.x=Math.PI/2;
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
          const {a,d,phase}=mesh.userData,t=(time*(busy?.55:.16)+phase)%1,y=LOW+(surface-LOW)*t,r=Math.min(d,radiusAt(y)*.85);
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
