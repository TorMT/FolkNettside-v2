import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {outside} from "../scripts/dive-models/kropp.mjs";

const T=await import("../src/vendor/three/three-full.min.js");
const DRINGS=["D-ring H","D-ring V","D-ring hofte","Skrittstropp","Spenne"];
const MODELS={
  enkel:["Flaske","Kran","Kranratt","Bakplate","Harness",...DRINGS,"Vinge","Vingeslange","Inflator","Adapter",
    "Flaskestropp oppe","Flaskestropp nede","Spenne oppe","Spenne nede","Førstetrinn","DIN-skrue","O-ring","Støvhette",
    "Slange lang","Andretrinn","Slange kort","Reserve","Strikk","Slange HP","Manometer","Slange vinge","Slange drakt",
    "Draktkobling","Karabin manometer","Karabin lang"]
};
const file=name=>new URL(`../assets/models/dykking-${name}.glb`,import.meta.url);

async function load(name){
  const bytes=readFileSync(file(name)),loader=new T.GLTFLoader();
  loader.setMeshoptDecoder(T.MeshoptDecoder);
  const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),"");
  const parts=new Map();
  for(const mesh of gltf.scene.children){
    const position=mesh.geometry.getAttribute("position"),uv=mesh.geometry.getAttribute("uv");
    const points=Array.from({length:position.count},(_,i)=>new T.Vector3().fromBufferAttribute(position,i));
    const box=new T.Box3().setFromPoints(points);
    mesh.material.side=T.DoubleSide;
    parts.set(mesh.userData.body,{mesh,points,uv,box,extra:mesh.userData,centre:box.getCenter(new T.Vector3())});
  }
  return {parts,size:bytes.length};
}
const vec=a=>new T.Vector3(...a);
const nearest=(part,p)=>Math.min(...part.points.map(q=>q.distanceTo(p)));
/** Rays along -Z through (x, y): does the part cover that spot? */
const covers=(part,x,y)=>new T.Raycaster(new T.Vector3(x,y,1),new T.Vector3(0,0,-1)).intersectObject(part.mesh).length>0;
/** The centres of the rings of a hose, from the first stage to the end. */
function line(part){
  const rings=new Map();
  part.points.forEach((p,i)=>{
    const u=Math.round(part.uv.getX(i)*4000);
    if(u===0||u===4000)return;
    if(!rings.has(u))rings.set(u,[]);
    rings.get(u).push(p);
  });
  return [...rings].sort((a,b)=>a[0]-b[0]).map(([,list])=>list.reduce((s,p)=>s.add(p),new T.Vector3()).divideScalar(list.length));
}
/** hose: [first stage, port, part it ends in] */
function checkHose(parts,name,stage,port,target){
  const hose=parts.get(name),first=parts.get(stage);
  assert.ok(hose.uv,`${name}: uv`);
  const index=hose.mesh.geometry.index.array;
  let last=0;
  for(let i=0;i<index.length;i+=3){
    const u=Math.min(hose.uv.getX(index[i]),hose.uv.getX(index[i+1]),hose.uv.getX(index[i+2]));
    assert.ok(u>=last-1e-4,`${name}: trianglene ligger i rekkefølge fra 1. trinn`);last=u;
  }
  const [start,end]=hose.extra.ender.map(vec),at=vec(first.extra.porter[port]);
  assert.ok(start.distanceTo(at)<.004,`${name} starter i ${port}: ${start.distanceTo(at)}`);
  assert.ok(nearest(first,at)<.01,`${port} sitter på ${stage}`);
  assert.ok(nearest(hose,start)<.014,`${name}: røret begynner i porten`);
  assert.ok(nearest(parts.get(target),end)<.02,`${name} ender i ${target}: ${nearest(parts.get(target),end)}`);
  // The hose lies on the diver, not through them.
  for(const p of line(hose))assert.ok(outside(p)>-.002,`${name} går inn i kroppen i ${p.toArray().map(n=>n.toFixed(3))}`);
}
/** The DIN thread of a first stage is inside the outlet of its valve. */
function checkDin(parts,screw,valve,stage,oring){
  const v=parts.get(valve),din=parts.get(screw);
  const face=Math.max(...v.points.map(p=>p.z));
  const rim=new T.Box3().setFromPoints(v.points.filter(p=>p.z>face-.0006)).getCenter(new T.Vector3());
  assert.ok(Math.hypot(din.centre.x-rim.x,din.centre.y-rim.y)<.001,`${screw} står midt i utløpet`);
  assert.ok(din.box.min.z<face-.015,`${screw} går inn i ${valve}`);
  for(const p of din.points)if(p.z<face-.001)assert.ok(Math.hypot(p.x-rim.x,p.y-rim.y)<.0132,`${screw} passer i hullet`);
  const s=parts.get(stage);
  assert.ok(s.box.min.z<din.box.max.z+.002&&s.box.min.z>face,`${stage} sitter inntil skruen`);
  if(oring){const o=parts.get(oring);assert.ok(o.box.max.z<face&&o.box.min.z>din.box.min.z-.002,`${oring} ytterst på gjengetappen`)}
}
/** Two 11 mm holes, 279 mm apart, with something of each bolt part through them. */
function checkHoles(parts,bolts){
  const plate=parts.get("Bakplate"),wing=parts.get("Vinge");
  for(const [y,bolt] of [[-.012,bolts[0]],[-.291,bolts[1]]]){
    for(const [dx,dy] of [[0,0],[.0045,0],[-.0045,0],[0,.0045],[0,-.0045]]){
      assert.ok(!covers(plate,dx,y+dy),`hull i bakplata ved ${y}`);
      assert.ok(!covers(wing,dx,y+dy),`hull i vingen ved ${y}`);
    }
    for(const [dx,dy] of [[.008,0],[-.008,0],[0,.008],[0,-.008]])assert.ok(covers(plate,dx,y+dy),`11 mm hull, ikke større, ved ${y}`);
    const b=parts.get(bolt);
    assert.ok(covers(b,0,y),`${bolt} står i hullet`);
    assert.ok(b.box.max.z>plate.box.min.z+.008&&b.box.min.z<-.012,`${bolt} går gjennom plate og vinge`);
  }
}
/** A band lies round the cylinder. */
function checkBand(parts,band,tank,radius=.0855){
  const t=parts.get(tank),around=parts.get(band).points.map(p=>Math.hypot(p.x-t.centre.x,p.z-t.centre.z));
  assert.ok(Math.min(...around)>radius-.001,`${band} går ikke inn i ${tank}`);
  const touching=parts.get(band).points.filter(p=>Math.hypot(p.x-t.centre.x,p.z-t.centre.z)<radius+.007&&p.z<t.centre.z);
  assert.ok(touching.some(p=>p.x>t.centre.x+.06)&&touching.some(p=>p.x<t.centre.x-.06),`${band} ligger rundt ${tank}`);
}

/** The ribbed hose starts in the wing and ends in the inflator. */
function checkWingHose(parts,hose="Vingeslange"){
  const gap=other=>Math.min(...parts.get(hose).points.map(p=>nearest(parts.get(other),p)));
  assert.ok(gap("Vinge")<.008,"vingeslangen sitter i vingen");
  assert.ok(gap("Inflator")<.008,"vingeslangen sitter i inflatoren");
}

for(const [name,names] of Object.entries(MODELS))test(`${name}: names and size`,{skip:!existsSync(file(name))},async()=>{
  const {parts,size}=await load(name);
  assert.deepEqual([...parts.keys()].sort(),[...names].sort());
  assert.ok(size<900*1024,`${size} byte`);
  for(const part of parts.values()){
    assert.equal(part.mesh.position.length(),0);
    assert.ok(part.points.length>20);
  }
});

test("enkel: the parts fit each other",async()=>{
  const {parts}=await load("enkel");
  checkDin(parts,"DIN-skrue","Kran","Førstetrinn","O-ring");
  checkHoles(parts,["Adapter","Adapter"]);
  for(const band of ["Flaskestropp oppe","Flaskestropp nede"])checkBand(parts,band,"Flaske");
  checkHose(parts,"Slange lang","Førstetrinn","LPh1","Andretrinn");
  checkHose(parts,"Slange kort","Førstetrinn","LPh2","Reserve");
  checkHose(parts,"Slange vinge","Førstetrinn","LPv1","Inflator");
  checkHose(parts,"Slange drakt","Førstetrinn","LPv2","Draktkobling");
  checkHose(parts,"Slange HP","Førstetrinn","HPv","Manometer");
  checkWingHose(parts);
});

test("right and left are the diver's",async()=>{
  const {parts}=await load("enkel"),x=name=>parts.get(name).centre.x;
  assert.ok(x("D-ring H")<0);
  for(const name of ["D-ring V","D-ring hofte","Manometer","Inflator","Vingeslange","Kranratt","Slange HP","Slange vinge"])assert.ok(x(name)>0,name);
  const port=name=>parts.get("Førstetrinn").extra.porter[name][0];
  assert.ok(port("LPh1")<0&&port("LPh2")<0&&port("HPh")<0&&port("LPv1")>0&&port("LPv2")>0&&port("HPv")>0);
  // The regulator in the mouth gets its hose from the right.
  const end=parts.get("Slange lang").extra.ender[1];
  assert.ok(end[0]<parts.get("Andretrinn").centre.x-.04);
});
