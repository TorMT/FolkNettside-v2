// The DPV-Linje build model as a document, read straight from the GLB for Node tests.
import {readFileSync} from "node:fs";

const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const times=(a,b)=>{const m=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];return m};
export function dpvDocument(){
  const b=readFileSync(new URL("../../assets/builds/dpv-linje/model.glb",import.meta.url));
  const jsonLength=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jsonLength)),start=28+jsonLength;
  const read=i=>{
    const a=j.accessors[i],view=j.bufferViews[a.bufferView],n=a.type==="VEC3"?3:1;
    const [size,get]={5126:[4,o=>b.readFloatLE(o)],5125:[4,o=>b.readUInt32LE(o)],5123:[2,o=>b.readUInt16LE(o)],
      5122:[2,o=>b.readInt16LE(o)]}[a.componentType];
    const stride=view.byteStride||n*size,offset=start+(view.byteOffset||0)+(a.byteOffset||0);
    const scale=a.normalized&&a.componentType===5122?1/32767:1;
    return Array.from({length:a.count*n},(_,k)=>get(offset+Math.floor(k/n)*stride+(k%n)*size)*scale);
  };
  const bodies=new Map();
  const walk=(index,parent,body)=>{
    const node=j.nodes[index];
    const t=node.translation||[0,0,0],s=node.scale||[1,1,1];
    const world=times(parent,node.matrix||[s[0],0,0,0,0,s[1],0,0,0,0,s[2],0,t[0],t[1],t[2],1]);
    const name=node.extras?.body||body;
    if(node.mesh!==undefined)for(const primitive of j.meshes[node.mesh].primitives){
      if(!bodies.has(name))bodies.set(name,{positions:[],indices:[]});
      const out=bodies.get(name),offset=out.positions.length/3,p=read(primitive.attributes.POSITION);
      for(let i=0;i<p.length;i+=3)for(let d=0;d<3;d++)
        out.positions.push(world[d]*p[i]+world[4+d]*p[i+1]+world[8+d]*p[i+2]+world[12+d]);
      for(const v of read(primitive.indices))out.indices.push(offset+v);
    }
    for(const child of node.children||[])walk(child,world,name);
  };
  for(const root of j.scenes[0].nodes)walk(root,identity,null);
  return {name:"DPV",unit:"millimeter",unitScaleToMeters:.001,
    components:[...bodies].map(([id,geometry])=>({id,sourceObjectId:id,name:id,geometry}))};
}
