import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {extension,fetchBoundedBuffer,previewContentURL} from "../utils.js?v=ec32913da418ec9165942448f548648e677b90a4";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name,lang:"no"});
  return {cleanup,info:(extension(name)==="drl"?"Borefil":"Gerber-lag")+" · ."+extension(name)};
}
