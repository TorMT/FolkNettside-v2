import {readFileSync} from "node:fs";

/** The checked-in calculation hull as engineering geometry (x forward, y port, z up). */
export function readHull(path=new URL("../../data/engineering/gunnerus-hull.glb",import.meta.url)){
  const file=readFileSync(path),jsonLength=file.readUInt32LE(12);
  const json=JSON.parse(file.subarray(20,20+jsonLength)),bin=file.subarray(28+jsonLength);
  const [points,corners]=json.accessors,offset=json.bufferViews[1].byteOffset;
  const positions=[],indices=[];
  for(let i=0;i<points.count;i++){
    const [x,y,z]=[0,4,8].map(k=>bin.readFloatLE(i*12+k));
    positions.push(x,-z,y);
  }
  for(let i=0;i<corners.count;i++)indices.push(bin.readUInt16LE(offset+2*i));
  return {positions,indices,asset:json.asset};
}
