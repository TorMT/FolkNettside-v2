// The two hull meshes of the Munin preview, read straight from the GLB for Node tests.
import {readFileSync} from "node:fs";
import {MUNIN_PARTS} from "../../src/engineering/munin-parts.js";

export function muninHullDocument(){
  const b=readFileSync(new URL("../../assets/models/munin-mobile-preview.glb",import.meta.url));
  const jsonLength=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jsonLength)),start=28+jsonLength;
  const read=i=>{
    const a=j.accessors[i],view=j.bufferViews[a.bufferView],n=a.type==="VEC3"?3:1;
    const size={5126:4,5125:4,5123:2}[a.componentType],stride=view.byteStride||n*size;
    const offset=start+(view.byteOffset||0)+(a.byteOffset||0);
    const get={5126:o=>b.readFloatLE(o),5125:o=>b.readUInt32LE(o),5123:o=>b.readUInt16LE(o)}[a.componentType];
    return Array.from({length:a.count*n},(_,k)=>get(offset+Math.floor(k/n)*stride+(k%n)*size));
  };
  const components=MUNIN_PARTS.filter(part=>part.semantic.role==="hull").map(part=>{
    const node=j.nodes.find(item=>item.name===part.node),positions=[],indices=[];
    for(const primitive of j.meshes[node.mesh].primitives){
      const offset=positions.length/3,m=node.matrix;
      const p=read(primitive.attributes.POSITION);
      for(let i=0;i<p.length;i+=3){
        const [x,y,z]=[p[i],p[i+1],p[i+2]];
        positions.push(...(m?[0,1,2].map(d=>m[d]*x+m[4+d]*y+m[8+d]*z+m[12+d]):[x,y,z]));
      }
      for(const v of read(primitive.indices))indices.push(offset+v);
    }
    return {id:"gltf-"+part.node,name:part.label,geometry:{positions,indices},metadata:{hydro:true}};
  });
  return {name:"Munin",unit:"meter",unitScaleToMeters:1,components};
}
