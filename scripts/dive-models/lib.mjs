// Small kit for the dive-equipment models: rounded primitives, swept sections and a GLB writer.
// Metres, Y up, the diver looks towards +Z. Needs three, @gltf-transform/{core,extensions,functions}
// and meshoptimizer on the module path (they are build tools, not part of the site).
import * as THREE from "three";
import {mergeGeometries,mergeVertices} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {Document,NodeIO} from "@gltf-transform/core";
import {EXTMeshoptCompression,KHRMeshQuantization} from "@gltf-transform/extensions";
import {dedup,meshopt} from "@gltf-transform/functions";
import {MeshoptEncoder} from "meshoptimizer";

export {THREE};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const TAU=Math.PI*2;

/** Positions and index only, so that any two pieces can be merged. */
export function clean(geometry){
  const plain=new THREE.BufferGeometry();
  plain.setAttribute("position",geometry.getAttribute("position").clone());
  if(geometry.index)plain.setIndex(geometry.index.clone());
  return mergeVertices(plain,1e-6);
}
export const join=(...list)=>mergeGeometries(list.flat(Infinity).map(clean),false);

/** Moves a geometry: at(g,{p:[x,y,z],r:[x,y,z],s:[x,y,z]}), scale then rotation then position. */
export function at(geometry,{p=[0,0,0],r=[0,0,0],s=[1,1,1]}={}){
  const g=clean(geometry);
  g.applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s)));
  if(s[0]*s[1]*s[2]<0)flip(g);
  return g;
}
function flip(g){
  const a=g.index.array;
  for(let i=0;i<a.length;i+=3){const t=a[i+1];a[i+1]=a[i+2];a[i+2]=t}
}
/** Turns a shape built along +Y so that it points along the given direction. */
export function aim(geometry,direction,position=[0,0,0]){
  const g=clean(geometry);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(...direction).normalize()));
  g.translate(...position);
  return g;
}

/** Rounds every corner of an [r,y] outline. */
export function fillet(points,radius,steps=4){
  const out=[];
  points.forEach((p,i)=>{
    const a=points[i-1],b=points[i+1],here=new THREE.Vector2(...p);
    if(!a||!b){out.push(here);return}
    const from=new THREE.Vector2(...a).sub(here),to=new THREE.Vector2(...b).sub(here);
    const d=Math.min(radius,from.length()*.45,to.length()*.45);
    const start=here.clone().addScaledVector(from.normalize(),d),end=here.clone().addScaledVector(to.normalize(),d);
    for(let k=0;k<=steps;k++){
      const t=k/steps;
      out.push(start.clone().multiplyScalar((1-t)**2).addScaledVector(here,2*t*(1-t)).addScaledVector(end,t*t));
    }
  });
  return out;
}
/** Solid of revolution around +Y from an [r,y] outline running from bottom to top. */
export const lathe=(points,{round=.0015,seg=48}={})=>clean(new THREE.LatheGeometry(fillet(points,round),seg));
/** Rounded cylinder around +Y, centred. */
export function cyl(radius,height,{round=.0015,seg=32,top=radius}={}){
  const h=height/2;
  return lathe([[0,-h],[radius,-h],[top,h],[0,h]],{round,seg});
}
export const torus=(radius,tube,{seg=48,side=10,arc=TAU}={})=>
  clean(new THREE.TorusGeometry(radius,tube,side,seg,arc));
export const ball=(radius,seg=20)=>clean(new THREE.SphereGeometry(radius,seg,Math.round(seg*.7)));
export const rbox=(w,h,d,r=Math.min(w,h,d)*.3,seg=3)=>clean(new RoundedBoxGeometry(w,h,d,seg,r));

export const curve=(points,closed=false)=>
  new THREE.CatmullRomCurve3(points.map(p=>Array.isArray(p)?V(...p):p),closed,"centripetal");
/** A hose or cord along a smooth line, closed at both ends. */
export function tube(points,radius,{seg=64,side=12,closed=false}={}){
  const path=points instanceof THREE.Curve?points:curve(points,closed);
  const list=[clean(new THREE.TubeGeometry(path,seg,radius,side,closed))];
  if(!closed)for(const t of [0,1])list.push(at(ball(radius,side),{p:path.getPointAt(t).toArray()}));
  return join(list);
}
/** Coil spring around +Y. */
export function spring(radius,wire,length,turns,{side=8}={}){
  const points=[];
  for(let i=0;i<=turns*14;i++){
    const t=i/(turns*14),a=t*turns*TAU;
    points.push([Math.cos(a)*radius,(t-.5)*length,Math.sin(a)*radius]);
  }
  return tube(points,wire,{seg:turns*20,side});
}

/** Sweeps closed [u,v] loops along a line. frame(t,tangent) gives the u axis; v is tangent x u.
 *  loop(t) may change the section along the way. */
export function sweep(path,loop,frame,{seg=64,closed=false}={}){
  const position=[],index=[];
  const rings=closed?seg:seg+1;
  let n=0;
  for(let i=0;i<rings;i++){
    const t=i/seg,p=path.getPointAt(t%1),tangent=path.getTangentAt(t%1);
    const u=frame(t,tangent,p).clone();
    u.addScaledVector(tangent,-u.dot(tangent)).normalize();
    const v=V().crossVectors(tangent,u).normalize();
    const section=typeof loop==="function"?loop(t):loop;
    n=section.length;
    for(const [a,b] of section){
      const q=p.clone().addScaledVector(u,a).addScaledVector(v,b);
      position.push(q.x,q.y,q.z);
    }
  }
  for(let i=0;i<(closed?seg:seg);i++){
    const next=closed?(i+1)%seg:i+1;
    for(let j=0;j<n;j++){
      const a=i*n+j,b=i*n+(j+1)%n,c=next*n+j,d=next*n+(j+1)%n;
      index.push(a,b,c,b,d,c);
    }
  }
  if(!closed){
    for(const [ring,back] of [[0,true],[seg,false]]){
      const centre=V();
      for(let j=0;j<n;j++)centre.add(V(...position.slice((ring*n+j)*3,(ring*n+j)*3+3)));
      centre.divideScalar(n);
      const c=position.length/3;position.push(centre.x,centre.y,centre.z);
      for(let j=0;j<n;j++){
        const a=ring*n+j,b=ring*n+(j+1)%n;
        back?index.push(c,b,a):index.push(c,a,b);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(position,3));g.setIndex(index);
  return clean(g);
}
/** Rounded rectangle section, width along u and thickness along v. */
export function section(width,thickness,round=Math.min(width,thickness)*.45,steps=4){
  const out=[],w=width/2-round,h=thickness/2-round;
  [[w,h,0],[-w,h,1],[-w,-h,2],[w,-h,3]].forEach(([x,y,q])=>{
    for(let k=0;k<=steps;k++){const a=(q+k/steps)*Math.PI/2;out.push([x+Math.cos(a)*round,y+Math.sin(a)*round])}
  });
  return out;
}
/** Extrudes an outline along +Z with a rounded edge; depth includes the bevel, centred on z=0. */
export function slab(shape,depth,bevel,{seg=24,steps=3}={}){
  const g=new THREE.ExtrudeGeometry(shape,{depth:Math.max(1e-5,depth-2*bevel),bevelEnabled:true,
    bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:steps,curveSegments:seg});
  g.translate(0,0,-(depth-2*bevel)/2);
  return clean(g);
}
/** Bends a finished piece with a function on each point. */
export function warp(geometry,fn){
  const g=clean(geometry),p=g.getAttribute("position"),q=V();
  for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);fn(q);p.setXYZ(i,q.x,q.y,q.z)}
  return g;
}

/** Gives a piece the bounding box of another with two invisible triangles, so that the viewer moves
 *  the two by the same amount when it pulls the model apart. */
export function follow(geometry,other){
  const box=new THREE.Box3();
  for(const g of [geometry,other]){const c=clean(g);c.computeBoundingBox();box.union(c.boundingBox)}
  const ends=[box.min,box.max].map(p=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute([...p.toArray(),...p.toArray(),...p.toArray()],3));
    g.setIndex([0,1,2]);
    return g;
  });
  return mergeGeometries([clean(geometry),...ends],false);
}
export const look={
  fabric:{color:"#26343e",roughness:.85},rubber:{color:"#1d252b",roughness:.75},
  plastic:{color:"#20272c",roughness:.55},shell:{color:"#35434d",roughness:.45},
  metal:{color:"#aeb9c0",metalness:.6,roughness:.35},dark:{color:"#56636c",metalness:.6,roughness:.4},
  brass:{color:"#c2a262",metalness:.6,roughness:.38},accent:{color:"#ff9f43",roughness:.5},
  white:{color:"#e8eef0",roughness:.6},glass:{color:"#9fd6e6",roughness:.35,opacity:.22}
};

/** parts: [[name,geometry or list,material],…] in the order the engine will number them. */
export async function write(path,parts){
  await MeshoptEncoder.ready;
  const doc=new Document(),buffer=doc.createBuffer(),scene=doc.createScene(),materials=new Map();
  const names=new Set();
  let triangles=0;
  for(const [name,geometry,style] of parts){
    if(names.has(name))throw new Error(`To deler heter ${name}`);
    names.add(name);
    const g=Array.isArray(geometry)?join(geometry):geometry,id=JSON.stringify(style);
    if(!materials.has(id)){
      const c=new THREE.Color(style.color),alpha=style.opacity??1;
      materials.set(id,doc.createMaterial().setBaseColorFactor([c.r,c.g,c.b,alpha])
        .setMetallicFactor(style.metalness??0).setRoughnessFactor(style.roughness??.5)
        .setAlphaMode(alpha<1?"BLEND":"OPAQUE").setDoubleSided(true));
    }
    const count=g.getAttribute("position").count;
    const position=doc.createAccessor().setType("VEC3").setArray(new Float32Array(g.getAttribute("position").array)).setBuffer(buffer);
    const Index=count>65535?Uint32Array:Uint16Array;
    const index=doc.createAccessor().setType("SCALAR").setArray(new Index(g.index.array)).setBuffer(buffer);
    triangles+=g.index.count/3;
    const primitive=doc.createPrimitive().setAttribute("POSITION",position).setIndices(index).setMaterial(materials.get(id));
    // GLTFLoader turns spaces in node names into "_"; the viewer reads the exact name from extras.body.
    scene.addChild(doc.createNode(name).setExtras({body:name}).setMesh(doc.createMesh(name).addPrimitive(primitive)));
  }
  await doc.transform(dedup(),meshopt({encoder:MeshoptEncoder,level:"medium"}));
  const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization])
    .registerDependencies({"meshopt.encoder":MeshoptEncoder});
  await io.write(path,doc);
  const {statSync}=await import("node:fs");
  console.log(path.split("/").pop(),(statSync(path).size/1024).toFixed(0)+" kB",triangles+" trekanter",parts.length+" deler");
}
export {arrange} from "./arrange.mjs";
