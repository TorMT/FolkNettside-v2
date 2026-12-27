// Things the rescue drills need beside the divers: the quay, poses on two feet or on the knees, and the
// part of the gear that lights up.
const AMBER="#ffb35c";

/** A wooden quay with posts. The top of the planks is at `top`, from x0 to x1 and z0 to z1. */
export function createQuay(T,sea,{x0,x1,top,z0=-1.2,z1=1.2}){
  const group=new T.Group(),own=[];
  const wood=["#8d6c49","#7d5d3f","#97764f"].map(c=>sea.patch(new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0}),.15));
  const add=(geometry,material,x,y,z)=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);group.add(mesh);own.push(geometry);return mesh};
  const count=Math.max(1,Math.round((x1-x0)/.22)),wide=(x1-x0)/count;
  for(let i=0;i<count;i++)add(new T.BoxGeometry(wide-.012,.07,z1-z0),wood[(i*7)%3],x0+(i+.5)*wide,top-.035,(z0+z1)/2);
  for(const z of [z0+.08,z1-.08])add(new T.BoxGeometry(x1-x0,.14,.1),wood[1],(x0+x1)/2,top-.14,z);
  for(let x=x0+.12;x<x1;x+=1.1)for(const z of [z0+.08,z1-.08])add(new T.CylinderGeometry(.08,.09,top+2.9,12),wood[1],x,(top-2.9)/2-.07,z);
  return {group,dispose(){own.forEach(g=>g.dispose());wood.forEach(m=>m.dispose())}};
}

/** A leg in the model frame. Directions are [forward, up] in the world for a diver tipped `pitch` degrees head up. */
function leg(pitch,side,thigh,shank,wide=0,toe=[1,0],sole=[0,-1]){
  const p=pitch*Math.PI/180,hip=[side*.08,0,-.03];
  const to=([f,u])=>[0,-f*Math.sin(p)+u*Math.cos(p),f*Math.cos(p)+u*Math.sin(p)];
  const knee=hip.map((v,i)=>v+to(thigh)[i]*.43),ankle=knee.map((v,i)=>v+to(shank)[i]*.42);
  knee[0]+=side*wide;ankle[0]+=side*wide;
  return [...knee,...ankle,...to(toe),...to(sole),0];
}
/** Both legs, standing on the feet, or on the knees with the shins back along the ground and the soles up. */
export function legsFor(pitch,kneel=0){
  return [1,-1].map(side=>{
    const stand=leg(pitch,side,[0,-1],[0,-1],.04),down=leg(pitch,side,[.22,-.97],[-1,0],.06,[-1,0],[0,1]);
    return stand.map((v,i)=>v+(down[i]-v)*kneel);
  });
}

/**
 * The legs of someone who does not move them: trailing behind when lying flat, hanging when `up` is 1,
 * with the knees a little bent and one leg looser than the other.
 */
export function limpLegs(pitch,up){
  const mix=(a,b)=>a.map((v,i)=>v+(b[i]-v)*up);
  return [1,-1].map(side=>{
    const loose=side>0?0:.2;
    return leg(pitch,side,mix([-1,-.04],[.28+loose,-.96]),mix([-1,.05],[-.2-loose,-.98]),.07,mix([-1,0],[.5,-.85]),mix([0,1],[-.85,-.5]));
  });
}

const DOLL=new URL("../../assets/models/dykking-hlr.glb",import.meta.url).href;
/** How far the breastbone goes down in a compression, and where the heel of the hand rests on it. */
export const DEPTH=.055;
const CHEST=[.1,.2,0];

/**
 * A practice manikin, head and trunk only, lying on its back with the head toward +X and its back on y=0.
 * `set(press, rise, tilt)` pushes the chest down, lets it swell and tips the head back, each 0 to 1.
 * `grip` is the two hands of the compressions, hidden until wanted; `wrists` is where the arms go into them.
 */
export function createManikin(T,sea){
  const group=new T.Group(),own=[];
  // The head turns on the neck, so that the chin can be lifted.
  const pivot=new T.Group();pivot.position.set(.36,.03,0);group.add(pivot);
  const grip=new T.Group();grip.position.set(...CHEST);grip.visible=false;group.add(grip);
  const wrists={H:[-.031,.127,-.054],V:[.033,.173,-.057]};
  let chest=null,want=[0,0],shown="";
  /* The chest is pushed down round the breastbone; the normals lean with the slope of the hollow. */
  function deform(){
    const [press,rise]=want,key=`${press.toFixed(3)} ${rise.toFixed(3)}`;
    if(!chest||key===shown)return;
    shown=key;
    const {position,normal,home}=chest;
    for(let i=0;i<position.count;i++){
      const x=home.p[i*3],y=home.p[i*3+1],z=home.p[i*3+2],nx=home.n[i*3],ny=home.n[i*3+1],nz=home.n[i*3+2];
      const front=Math.max(0,Math.min(1,(y-.07)/.1)),dx=x-CHEST[0];
      const down=-DEPTH*press*front*Math.exp(-dx*dx/.0085-z*z/.012),up=.014*rise*front*Math.exp(-((dx+.02)**2)/.02-z*z/.025);
      const slopeX=down*(-2*dx/.0085)+up*(-2*(dx+.02)/.02),slopeZ=down*(-2*z/.012)+up*(-2*z/.025);
      const a=nx-ny*slopeX,c=nz-ny*slopeZ,length=Math.hypot(a,ny,c)||1;
      position.setXYZ(i,x,y+down+up,z);normal.setXYZ(i,a/length,ny/length,c/length);
    }
    position.needsUpdate=normal.needsUpdate=true;
  }
  const loader=new T.GLTFLoader();loader.setMeshoptDecoder(T.MeshoptDecoder);
  const ready=fetch(DOLL).then(r=>{if(!r.ok)throw new Error(`Fant ikke modellen (${r.status})`);return r.arrayBuffer()})
    .then(buffer=>loader.parseAsync(buffer,"")).then(gltf=>{
      gltf.scene.updateMatrixWorld(true);
      const found=[];gltf.scene.traverse(o=>{if(o.isMesh)found.push(o)});
      for(const mesh of found){
        const name=mesh.userData?.body||mesh.parent?.userData?.body||mesh.name;
        // Plain numbers in metres, so the chest can be moved.
        const geometry=new T.BufferGeometry(),turn=new T.Matrix3().getNormalMatrix(mesh.matrixWorld),v=new T.Vector3();
        for(const key of ["position","normal"]){
          const from=mesh.geometry.attributes[key],to=new Float32Array(from.count*3);
          for(let i=0;i<from.count;i++){
            v.fromBufferAttribute(from,i);
            if(key==="position")v.applyMatrix4(mesh.matrixWorld);else v.applyMatrix3(turn).normalize();
            to.set([v.x,v.y,v.z],i*3);
          }
          geometry.setAttribute(key,new T.BufferAttribute(to,3));
        }
        geometry.setIndex(mesh.geometry.index);
        const material=sea.patch(mesh.material,.1,false),copy=new T.Mesh(geometry,material);
        own.push(geometry,material,mesh.geometry);
        if(name.startsWith("Grep")){copy.userData.body=name;grip.add(copy)}
        else if(["Hode","Lepper","Vipper"].includes(name)){copy.position.set(-.36,-.03,0);pivot.add(copy)}
        else{
          group.add(copy);
          if(name==="Overkropp"){
            const {position,normal}=geometry.attributes;
            chest={position,normal,home:{p:position.array.slice(),n:normal.array.slice()}};
            geometry.computeBoundingSphere();
          }
        }
      }
      deform();
    });
  // Whoever waits for the model hears that it failed; a scene that never waits is left without a manikin.
  ready.catch(()=>{});
  return {group,grip,wrists,ready,
    set(press,rise,tilt=0){want=[press,rise];deform();grip.position.y=CHEST[1]-press*DEPTH;pivot.rotation.z=-.35*tilt},
    dispose(){own.forEach(o=>o.dispose())},
  };
}

/** An oxygen cylinder, white, with a hose to a clear mask at `face`. All in the frame of the group. */
export function createOxygen(T,sea,at,face){
  const group=new T.Group(),own=[];
  const material=(colour,more={})=>{const m=sea.patch(new T.MeshStandardMaterial({color:colour,roughness:.4,metalness:.2,...more}),.1,false);own.push(m);return m};
  const green=material("#eef2f3"),mint=material("#7fe0a8"),steel=material("#c6d2d8",{metalness:.6});
  const clear=new T.MeshBasicMaterial({color:"#cfeeff",transparent:true,opacity:.45,depthWrite:false});own.push(clear);
  const add=(geometry,mat,p)=>{const mesh=new T.Mesh(geometry,mat);mesh.position.copy(p);group.add(mesh);own.push(geometry);return mesh};
  const up=y=>at.clone().add(new T.Vector3(0,y,0));
  add(new T.CylinderGeometry(.075,.075,.4,24),green,up(.2));
  add(new T.SphereGeometry(.075,24,12,0,Math.PI*2,0,Math.PI/2),mint,up(.4));
  add(new T.CylinderGeometry(.022,.022,.08,12),steel,up(.5));
  add(new T.SphereGeometry(.034,16,10),mint,up(.55));
  const line=new T.CatmullRomCurve3([up(.55),up(.62).lerp(face,.3),face.clone().add(new T.Vector3(.04,.2,-.06)),face.clone().add(new T.Vector3(0,.06,0))]);
  add(new T.TubeGeometry(line,48,.011,8),mint,new T.Vector3());
  const cup=add(new T.SphereGeometry(.06,24,14,0,Math.PI*2,0,Math.PI/2),clear,face.clone().add(new T.Vector3(0,-.004,0)));
  cup.renderOrder=4;
  return {group,dispose(){own.forEach(o=>o.dispose())}};
}

/**
 * Lets named meshes of a diver glow. `parts` is {name: [mesh names or objects]}; `set` takes {name: 0..1}.
 * The materials are cloned first, since some are shared between parts.
 */
export function createLights(T,diver,parts){
  const lights={};
  for(const [name,list] of Object.entries(parts)){
    lights[name]=[];
    for(const item of list){
      const roots=typeof item==="string"?diver.meshes[item]||[]:[item];
      for(const root of roots)root.traverse(o=>{
        if(!o.isMesh||o.material.transparent)return;
        o.material=o.material.clone();
        lights[name].push(o.material);
      });
    }
  }
  const tint=new T.Color(AMBER);
  return {set(amounts,clock){
    const pulse=.8+Math.sin(clock*3.2)*.2;
    for(const [name,list] of Object.entries(lights)){
      const k=(amounts[name]||0)*pulse;
      for(const material of list){material.emissive.copy(tint).multiplyScalar(k*.75)}
    }
  }};
}

/** Rings drawn over everything, facing the camera: for the small things a glow does not show. */
export function createRings(T,count,radius=.085){
  const geometry=new T.TorusGeometry(radius,radius*.09,8,48),group=new T.Group();
  const material=new T.MeshBasicMaterial({color:AMBER,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const rings=[...Array(count)].map(()=>{const mesh=new T.Mesh(geometry,material);mesh.renderOrder=8;group.add(mesh);return mesh});
  return {group,
    set(points,amount,camera,clock){
      group.visible=amount>.02;material.opacity=amount;
      rings.forEach((mesh,i)=>{mesh.position.copy(points[i]);mesh.quaternion.copy(camera.quaternion);mesh.scale.setScalar(1+Math.sin(clock*3.2)*.07)});
    },
    dispose(){geometry.dispose();material.dispose()},
  };
}

/** Hides or shows everything a diver carries, for the helper on land. */
const GEAR=/^(Vinge|Ryggplate|Flaske|Flaskeband|Forstetrinn|Inflator|Inflatorknapp|Inflatorslange|Computer|Computerskjerm|Computerreim|Innventil|Utventil|Stropper|Spenner|Vektlommer|Vekthandtak|Maske|Maskeskjort|Maskespenner|Maskeglass|Finne.*)$/;
export function showGear(diver,on,pattern=GEAR){
  for(const [name,list] of Object.entries(diver.meshes))if(pattern.test(name))for(const mesh of list)mesh.visible=on;
}
