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
    "Draktkobling","Karabin manometer","Karabin lang"],
  dobbel:["Flaske H","Flaske V","Bånd oppe","Bånd nede","Bolt oppe","Bolt nede","Vingemutter oppe","Vingemutter nede",
    "Manifold","Kran H","Kran V","Isolasjonskran","Bakplate","Harness",...DRINGS,"Vinge","Vingeslange","Inflator",
    "Førstetrinn H","Førstetrinn V","DIN-skrue H","DIN-skrue V","O-ring H","O-ring V","Slange lang","Andretrinn",
    "Slange kort","Reserve","Strikk","Slange HP","Manometer","Slange vinge","Slange drakt","Draktkobling",
    "Karabin manometer","Karabin lang"],
  sidemount:["Flaske H","Flaske V","Kran H","Kran V","Bånd H","Bånd V","Karabin H","Karabin V","Halssnor H","Halssnor V",
    "Sele","Ryggplate","Bakstykke","Strikk rygg","Vinge","Inflator","Førstetrinn H","Førstetrinn V","Slange lang",
    "Andretrinn","Slange kort","Reserve","Strikk","Slange HP H","Slange HP V","Manometer H","Manometer V",
    "Slange vinge","Slange drakt"]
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
  // The suit hose of the sidemount ends at the valve of the suit, which is not part of the model.
  if(target)assert.ok(nearest(parts.get(target),end)<.02,`${name} ender i ${target}: ${nearest(parts.get(target),end)}`);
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
  assert.ok(x("Kranratt")<-.04,"kranrattet peker mot høyre hånd");
  for(const name of ["D-ring V","D-ring hofte","Manometer","Inflator","Vingeslange","Slange HP","Slange vinge"])assert.ok(x(name)>0,name);
  const port=name=>parts.get("Førstetrinn").extra.porter[name][0];
  assert.ok(port("LPh1")<0&&port("LPh2")<0&&port("HPh")<0&&port("LPv1")>0&&port("LPv2")>0&&port("HPv")>0);
  // The regulator in the mouth gets its hose from the right.
  const end=parts.get("Slange lang").extra.ender[1];
  assert.ok(end[0]<parts.get("Andretrinn").centre.x-.04);
});

test("dobbel: the parts fit each other",{skip:!existsSync(file("dobbel"))},async()=>{
  const {parts}=await load("dobbel");
  for(const side of ["H","V"]){
    checkDin(parts,`DIN-skrue ${side}`,`Kran ${side}`,`Førstetrinn ${side}`,`O-ring ${side}`);
    for(const band of ["Bånd oppe","Bånd nede"])checkTwinBand(parts,band,`Flaske ${side}`);
    const m=parts.get("Manifold"),kran=parts.get(`Kran ${side}`);
    assert.ok(Math.min(...m.points.map(p=>nearest(kran,p)))<.006,`manifolden går inn i kran ${side}`);
  }
  checkHoles(parts,["Bolt oppe","Bolt nede"]);
  for(const at of ["oppe","nede"]){
    const nut=parts.get(`Vingemutter ${at}`),bolt=parts.get(`Bolt ${at}`);
    assert.ok(Math.hypot(nut.centre.x-bolt.centre.x,nut.centre.y-bolt.centre.y)<.003&&nut.box.min.z<bolt.box.max.z);
  }
  assert.ok(Math.abs(parts.get("Bolt oppe").centre.y-parts.get("Bolt nede").centre.y-.279)<.001);
  checkHose(parts,"Slange lang","Førstetrinn H","LPh1","Andretrinn");
  checkHose(parts,"Slange vinge","Førstetrinn H","LPh2","Inflator");
  checkHose(parts,"Slange kort","Førstetrinn V","LPv1","Reserve");
  checkHose(parts,"Slange drakt","Førstetrinn V","LPv2","Draktkobling");
  checkHose(parts,"Slange HP","Førstetrinn V","HPv","Manometer");
  checkWingHose(parts);
  checkLongHose(parts,-.06);
  assert.ok(parts.get("Flaske H").centre.x<0&&parts.get("Førstetrinn H").centre.x<0&&parts.get("Kran H").centre.x<0);
});
function checkTwinBand(parts,band,tank){
  const t=parts.get(tank),points=parts.get(band).points;
  const around=points.map(p=>Math.hypot(p.x-t.centre.x,p.z-t.centre.z));
  assert.ok(Math.min(...around)>.0845,`${band} går ikke inn i ${tank}`);
  assert.ok(around.filter(d=>d<.091).length>40,`${band} ligger rundt ${tank}`);
}
/** Down behind the wing on the right, over the chest to the left, behind the neck, into the mouth. */
function checkLongHose(parts,behind){
  const path=line(parts.get("Slange lang")),length=parts.get("Slange lang").extra.lengde;
  assert.ok(length>1.9&&length<2.3,`lang slange er ${length} m`);
  const steps=[p=>p.x<-.17&&p.y<-.15&&p.z<behind,p=>p.x<-.12&&p.y<-.3&&p.z>.1,p=>Math.abs(p.x)<.04&&p.z>.23,
    p=>p.x>.09&&p.y>-.05,p=>Math.abs(p.x)<.03&&p.z<.06&&p.y>.06,p=>p.x<-.09&&p.z>.15&&p.y>.1];
  let i=0;
  for(const p of path)if(i<steps.length&&steps[i](p))i++;
  assert.equal(i,steps.length,`slangeføringen stopper etter punkt ${i}`);
}

test("sidemount: the parts fit each other",{skip:!existsSync(file("sidemount"))},async()=>{
  const {parts}=await load("sidemount");
  const gap=(a,b)=>Math.min(...parts.get(a).points.map(p=>nearest(parts.get(b),p)));
  for(const [side,k] of [["H",-1],["V",1]]){
    for(const name of ["Flaske","Kran","Bånd","Karabin","Halssnor","Førstetrinn","Manometer","Slange HP"])
      assert.ok(parts.get(`${name} ${side}`).centre.x*k>0,`${name} ${side} er på riktig side`);
    // The DIN thread is part of the first stage and reaches into the outlet.
    const kran=parts.get(`Kran ${side}`),stage=parts.get(`Førstetrinn ${side}`);
    const face=Math.max(...kran.points.map(p=>p.z));
    const rim=new T.Box3().setFromPoints(kran.points.filter(p=>p.z>face-.0006)).getCenter(new T.Vector3());
    const inside=stage.points.filter(p=>p.z<face-.001);
    assert.ok(stage.box.min.z<face-.015&&inside.length>20,`Førstetrinn ${side} går inn i kranen`);
    for(const p of inside)assert.ok(Math.hypot(p.x-rim.x,p.y-rim.y)<.0132,`gjengen på ${side} passer i hullet`);
    checkBand(parts,`Bånd ${side}`,`Flaske ${side}`);
    assert.ok(gap(`Karabin ${side}`,`Bånd ${side}`)<.012,`karabin ${side} sitter i båndet`);
    assert.ok(gap(`Karabin ${side}`,"Bakstykke")<.008,`karabin ${side} sitter i ringen ved hofta`);
    assert.ok(gap(`Halssnor ${side}`,"Sele")<.008,`halssnor ${side} når ringen på brystet`);
    assert.ok(gap(`Halssnor ${side}`,`Kran ${side}`)<.008,`halssnor ${side} ligger rundt halsen`);
    assert.ok(gap("Strikk rygg",`Kran ${side}`)<.01,`strikken går over kran ${side}`);
  }
  assert.ok(gap("Strikk rygg","Ryggplate")<.008);
  checkHose(parts,"Slange lang","Førstetrinn H","LPv1","Andretrinn");
  checkHose(parts,"Slange kort","Førstetrinn V","LPh1","Reserve");
  checkHose(parts,"Slange vinge","Førstetrinn V","LPv1","Inflator");
  checkHose(parts,"Slange drakt","Førstetrinn V","LPh2",null);
  checkHose(parts,"Slange HP H","Førstetrinn H","HPv","Manometer H");
  checkHose(parts,"Slange HP V","Førstetrinn V","HPh","Manometer V");
  assert.ok(gap("Inflator","Vinge")<.008,"inflatorslangen sitter i vingen");
  checkLongHose(parts,.2);
  const short=parts.get("Slange kort").extra.lengde;
  assert.ok(short>.7&&short<.95,`halsslangen er ${short} m`);
  for(const side of ["H","V"])assert.ok(parts.get(`Slange HP ${side}`).extra.lengde<.25);
});
