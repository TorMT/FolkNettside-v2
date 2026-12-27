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

/** A leg in the model frame for a thigh and a shin pointing along [forward, up] of an upright diver. */
function leg(pitch,side,hipRest,thigh,shank,wide=0){
  const p=pitch*Math.PI/180;
  // World forward and up written in the model frame of a diver tipped `pitch` degrees head up.
  const to=([f,u])=>[0,-f*Math.sin(p)+u*-Math.cos(p),f*Math.cos(p)+u*Math.sin(p)];
  const knee=hipRest.map((v,i)=>v+to(thigh)[i]*.43),ankle=knee.map((v,i)=>v+to(shank)[i]*.42);
  knee[0]+=side*wide;ankle[0]+=side*wide;
  const toe=to([1,0]),sole=to([0,-1]);
  return [...knee,...ankle,...toe,...sole,0];
}
/** Both legs, standing on the feet, or on the knees with the shins back along the ground. */
export function legsFor(pitch,kneel=0){
  return [1,-1].map(side=>{
    const hip=[side*.08,0,-.03];
    const stand=leg(pitch,side,hip,[0,-1],[0,-1],.04),down=leg(pitch,side,hip,[.22,-.97],[-1,0],.06);
    if(kneel>=.5){down[6]=0;const p=pitch*Math.PI/180;
      // The toes point back and the soles up.
      down.splice(6,6,0,Math.sin(p),-Math.cos(p),0,-Math.cos(p),-Math.sin(p))}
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
    return leg(pitch,side,[side*.08,0,-.03],mix([-1,-.04],[.28+loose,-.96]),mix([-1,.05],[-.2-loose,-.98]),.07);
  });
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
