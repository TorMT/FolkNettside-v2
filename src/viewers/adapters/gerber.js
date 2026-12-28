import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {extension,fetchBoundedBuffer,previewContentURL} from "../utils.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name,lang:"no"});
  return {cleanup,info:(extension(name)==="drl"?"Borefil":"Gerber-lag")+" · ."+extension(name)};
}
