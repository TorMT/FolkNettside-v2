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

/**
 * A practice manikin, head and trunk only, lying on its back with the head toward +X and its back on y=0.
 * `set(press, rise, tilt)` pushes the chest down, lets it swell and tips the head back, each 0 to 1.
 */
export function createManikin(T,sea){
  const group=new T.Group(),own=[];
  const material=colour=>{const m=sea.patch(new T.MeshStandardMaterial({color:colour,roughness:.55,metalness:0}),.1,false);own.push(m);return m};
  const skin=material("#e9cda6"),seam=material("#9a7656"),shirt=material("#c99f72");
  const add=(geometry,mat,x,y,z,sx=1,sy=1,sz=1,parent=group)=>{
    const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);own.push(geometry);return mesh;
  };
  const trunk=new T.Group();group.add(trunk);
  add(new T.SphereGeometry(1,32,20),shirt,.02,.095,0,.27,.105,.17,trunk);
  add(new T.SphereGeometry(1,32,20),shirt,.13,.095,0,.15,.1,.22,trunk);
  // Cut off at the waist, so it is plainly not a person.
  add(new T.CylinderGeometry(.11,.11,.05,28).rotateZ(Math.PI/2),seam,-.235,.092,0,1,.82,1.25,trunk);
  add(new T.SphereGeometry(.026,16,12),seam,.08,.2,0,1,.25,1,trunk);
  add(new T.CylinderGeometry(.05,.055,.1,20).rotateZ(Math.PI/2),skin,.3,.1,0);
  // The head turns on the neck, so that the chin can be lifted.
  const pivot=new T.Group();pivot.position.set(.36,.03,0);group.add(pivot);
  const head=(geometry,mat,x,y,z,sx,sy,sz)=>add(geometry,mat,x-.36,y-.03,z,sx,sy,sz,pivot);
  head(new T.SphereGeometry(1,32,24),skin,.43,.115,0,.12,.105,.095);
  head(new T.SphereGeometry(.022,14,10),skin,.43,.225,0,1.6,1.25,.8);
  head(new T.SphereGeometry(.03,14,10),skin,.36,.178,0,1,.8,1.2);
  head(new T.SphereGeometry(.024,14,10),seam,.39,.212,0,.55,.35,1.1);
  for(const side of [-1,1])head(new T.SphereGeometry(.012,12,8),seam,.472,.212,side*.033,.5,.3,1.3);
  return {group,
    set(press,rise,tilt=0){trunk.scale.y=1-press*.22+rise*.12;pivot.rotation.z=-.35*tilt},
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
