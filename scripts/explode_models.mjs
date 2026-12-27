// The models the exploded views are made for, read from the files in the repo without a browser, and the parts of
// each in the coordinates the two views use. Shared by scripts/check_explode.mjs and tests/explode-ci.test.mjs.
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {inflateRawSync} from "node:zlib";
import {projectScene} from "../src/projects/scene-config.js";
import {assemblyPlan,buildMoves,offsetAt,matchParts,toScene} from "../src/projects/scene-assembly.js";
import {explodeOffsets} from "../src/model/explode-layout.js";
import {placeAt} from "../src/model/explode-plan.js";
import {unpackPlan} from "../src/model/explode-client.js";

const root=new URL("../",import.meta.url);
const file=path=>new URL(path.replace(/^\.\//,""),root);
const json=path=>JSON.parse(readFileSync(file(path),"utf8"));

const TYPES={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const WIDTH={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};

/** Every mesh of a GLB in the file's world coordinates: [{name,body,positions,index}]. */
export function readGLB(buffer){
  const view=new DataView(buffer.buffer,buffer.byteOffset,buffer.byteLength);
  const length=view.getUint32(12,true),gltf=JSON.parse(buffer.subarray(20,20+length).toString("utf8"));
  if((gltf.extensionsRequired||[]).includes("EXT_meshopt_compression"))throw new Error("Komprimert GLB støttes ikke her");
  const binary=20+length+8;
  const read=id=>{
    const a=gltf.accessors[id],v=gltf.bufferViews[a.bufferView],Type=TYPES[a.componentType],width=WIDTH[a.type];
    const stride=v.byteStride||width*Type.BYTES_PER_ELEMENT,start=binary+(v.byteOffset||0)+(a.byteOffset||0);
    const out=a.componentType===5126?new Float64Array(a.count*width):a.normalized?new Float64Array(a.count*width):new Uint32Array(a.count*width);
    const signed=a.componentType===5120||a.componentType===5122;
    const values=signed&&!a.normalized?new Float64Array(a.count*width):out;
    const scale=a.normalized?({5120:127,5121:255,5122:32767,5123:65535})[a.componentType]:1;
    for(let i=0;i<a.count;i++){
      const bytes=buffer.buffer.slice(buffer.byteOffset+start+i*stride,buffer.byteOffset+start+i*stride+width*Type.BYTES_PER_ELEMENT);
      const row=new Type(bytes);
      for(let k=0;k<width;k++)values[i*width+k]=a.normalized?Math.max(-1,row[k]/scale):row[k];
    }
    return values;
  };
  const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  const times=(a,b)=>{const out=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return out};
  const local=node=>{
    if(node.matrix)return node.matrix;
    const [x,y,z,w]=node.rotation||[0,0,0,1],s=node.scale||[1,1,1],t=node.translation||[0,0,0];
    return [(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,
      2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,
      2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1];
  };
  const found=[];
  const walk=(id,parent,body,parentName)=>{
    const node=gltf.nodes[id],m=times(parent,local(node));
    body=node.extras?.body||body;
    if(node.mesh!==undefined)for(const primitive of gltf.meshes[node.mesh].primitives){
      if((primitive.mode??4)!==4)continue;
      const source=read(primitive.attributes.POSITION),positions=new Float32Array(source.length);
      for(let i=0;i<source.length;i+=3)for(let k=0;k<3;k++)positions[i+k]=m[k]*source[i]+m[4+k]*source[i+1]+m[8+k]*source[i+2]+m[12+k];
      const index=primitive.indices===undefined?undefined:Uint32Array.from(read(primitive.indices));
      found.push({name:body||node.name||gltf.meshes[node.mesh].name||parentName||"del",positions,index});
    }
    for(const child of node.children||[])walk(child,m,body,node.name||parentName);
  };
  for(const id of gltf.scenes[gltf.scene||0].nodes)walk(id,identity,"","");
  return found;
}

/** The fixture of the CAD viewer: plain 3MF meshes. */
function read3MF(path){
  // The only 3MF example is stored uncompressed or deflated in a plain zip.
  const zip=readFileSync(file(path));
  let at=0;
  while(zip.readUInt32LE(at)===0x04034b50){
    const method=zip.readUInt16LE(at+8),size=zip.readUInt32LE(at+18),names=zip.readUInt16LE(at+26),extra=zip.readUInt16LE(at+28);
    const name=zip.toString("utf8",at+30,at+30+names),data=zip.subarray(at+30+names+extra,at+30+names+extra+size);
    if(name.endsWith(".model")){
      const text=(method?inflateRawSync(data):data).toString("utf8");
      return [...text.matchAll(/<object [^>]*name="([^"]*)"[\s\S]*?<\/object>/g)].map(([object,label])=>({name:label,
        positions:Float32Array.from([...object.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)].flatMap(v=>v.slice(1).map(Number))),
        index:Uint32Array.from([...object.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)].flatMap(v=>v.slice(1).map(Number)))}))
        // An assembly object holds no mesh of its own.
        .filter(mesh=>mesh.positions.length);
    }
    at+=30+names+extra+size;
  }
  return [];
}

/** Every model that is shown with a project, built in a build, or opened in an engineering example. */
export function modelList(){
  const projects=json("data/projects.json"),list=new Map();
  const add=(path,use,more={})=>{
    const key=path.replace(/^\.\//,"");
    if(!existsSync(file(key)))return;
    const item=list.get(key)||{path:key,id:key.replace(/^assets\//,"").replace(/\/model\.glb$|\.glb$|\.3mf$/,""),uses:[],scene:null,details:""};
    item.uses.push(use);Object.assign(item,more);list.set(key,item);
  };
  for(const project of projects.projects||projects){
    const scene=projectScene(project);
    if(scene)add(scene.model,"prosjekt "+project.slug,{scene,details:scene.details.replace(/^\.\//,"")});
  }
  for(const name of readdirSync(file("assets/builds"),{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>e.name).sort())
    add("assets/builds/"+name+"/model.glb","build",{details:"assets/builds/"+name+"/build.json"});
  for(const path of ["assets/models/dykkecomputer-revb3.glb","assets/models/dpv-reva2.glb","assets/models/munin-mobile-preview.glb","examples/models/assembly-demo.3mf"])
    add(path,"engineering");
  return [...list.values()];
}

/** The parts of a model file as they are: {name,positions,index}. */
export function loadMeshes(model){
  return model.path.endsWith(".3mf")?read3MF(model.path):readGLB(readFileSync(file(model.path)));
}

/** Meshes with one name as one part. */
export function mergeByName(meshes){
  const map=new Map();
  for(const mesh of meshes){
    if(!map.has(mesh.name))map.set(mesh.name,[]);
    map.get(mesh.name).push(mesh);
  }
  return [...map].map(([name,list])=>{
    let points=0,corners=0;
    for(const m of list){points+=m.positions.length;corners+=m.index?m.index.length:m.positions.length/3}
    const positions=new Float32Array(points),index=new Uint32Array(corners);
    let p=0,c=0;
    for(const m of list){
      positions.set(m.positions,p);
      const n=m.index?m.index.length:m.positions.length/3;
      for(let i=0;i<n;i++)index[c++]=p/3+(m.index?m.index[i]:i);
      p+=m.positions.length;
    }
    return {id:name,name,positions,index};
  });
}

const boundsOf=positions=>{
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<positions.length;i+=3)for(let k=0;k<3;k++){min[k]=Math.min(min[k],positions[i+k]);max[k]=Math.max(max[k],positions[i+k])}
  return {min,max};
};

/** The model as the project scene has it (y up, longest side 2, scene-engine.js) and where scene-assembly puts it. */
export function sceneLayout(model){
  const scene=model.scene||{up:"z",hide:[],context:[],assembly:[]};
  const details=model.details&&existsSync(file(model.details))?json(model.details):null;
  const up=details?.up||scene.up,info=new Map((details?.bodies||[]).map(body=>[body.name,body]));
  const meshes=loadMeshes(model).filter(mesh=>!scene.hide.includes(mesh.name));
  const turned=meshes.map(mesh=>{
    const positions=new Float32Array(mesh.positions.length);
    for(let i=0;i<positions.length;i+=3){
      const p=toScene([mesh.positions[i],mesh.positions[i+1],mesh.positions[i+2]],up);
      positions[i]=p[0];positions[i+1]=p[1];positions[i+2]=p[2];
    }
    return {...mesh,positions};
  });
  const all={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
  for(const mesh of turned){const b=boundsOf(mesh.positions);for(let k=0;k<3;k++){all.min[k]=Math.min(all.min[k],b.min[k]);all.max[k]=Math.max(all.max[k],b.max[k])}}
  const centre=[0,1,2].map(k=>(all.min[k]+all.max[k])/2),scale=2/Math.max(...[0,1,2].map(k=>all.max[k]-all.min[k]));
  for(const {positions} of turned)for(let i=0;i<positions.length;i++)positions[i]=(positions[i]-centre[i%3])*scale;
  const parts=mergeByName(turned).map(part=>({...part,label:info.get(part.name)?.label||""}));
  // The scene plans by mesh, and meshes that share a name move as one.
  const boxes=turned.map(mesh=>({name:mesh.name,label:info.get(mesh.name)?.label||"",...boundsOf(mesh.positions)}));
  const context=new Set(matchParts(boxes,scene.context||[]));
  const own=boxes.map((_,i)=>i).filter(i=>!context.has(i));
  const length3=values=>toScene(values,up).map(value=>value*scale);
  const plan=assemblyPlan(own.map(i=>boxes[i]),{moves:buildMoves(details,up),
    overrides:(scene.assembly||[]).map(item=>({...item,move:length3(item.move)}))});
  const legs=new Map(own.map((i,at)=>[boxes[i].name,plan[at]]));
  return {parts,place:(id,value,out)=>offsetAt(legs.get(id)||[],value,out),
    breaks:[...legs.values()].flat().flatMap(leg=>[leg.a,leg.b])};
}

/** The model as the CAD viewer takes it apart (model-scene.js): the whole slider, 0 to 2. */
export function cadLayout(model){
  const seen=new Map();
  const parts=loadMeshes(model).map(mesh=>{
    const n=(seen.get(mesh.name)||0)+1;seen.set(mesh.name,n);
    return {...mesh,id:n>1?mesh.name+" #"+n:mesh.name};
  });
  const boxes=parts.map(part=>boundsOf(part.positions));
  const low=[0,1,2].map(k=>Math.min(...boxes.map(b=>b.min[k]))),high=[0,1,2].map(k=>Math.max(...boxes.map(b=>b.max[k])));
  const span=Math.hypot(...[0,1,2].map(k=>high[k]-low[k]));
  const offsets=explodeOffsets(boxes.map(b=>[0,1,2].map(k=>(b.min[k]+b.max[k])/2)),2,{span});
  const at=new Map(parts.map((part,i)=>[part.id,offsets[i]]));
  return {parts,place:(id,value,out)=>{const d=at.get(id);for(let k=0;k<3;k++)out[k]=d[k]*value;return out},breaks:[]};
}

/** Where the plan made for a model is stored: beside it. */
export const storedPlanPath=model=>/\/model\.glb$/.test(model.path)?model.path.replace(/model\.glb$/,"explode.json"):model.path.replace(/\.glb$/,".explode.json");

/** The model in its file's coordinates with the plan made by scripts/plan_explode.mjs; null when there is none. */
export function plannedLayout(model){
  const path=storedPlanPath(model);
  if(!model.path.endsWith(".glb")||!existsSync(file(path)))return null;
  const plan=unpackPlan(json(path)),hide=model.scene?.hide||[];
  const parts=mergeByName(loadMeshes(model).filter(mesh=>!hide.includes(mesh.name)));
  const have=new Set(parts.map(part=>part.id));
  return {parts,place:(id,value,out)=>placeAt(plan,id,value,out),breaks:Object.values(plan.legs).flat().flatMap(leg=>[leg.from,leg.to]),
    // Names the plan and the model do not agree on: a part without legs would stand still unnoticed.
    // Parts that stay are not stored, so only names in the plan that the model lacks tell of a mismatch.
    unknown:Object.keys(plan.legs).filter(id=>!have.has(id)),
    stuck:plan.stuck||[]};
}
