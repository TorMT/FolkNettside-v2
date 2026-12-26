import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=86f8c52779f99236819a5fc60aa09a44211a233b";
import {extension,fetchBoundedBuffer,previewContentURL} from "../utils.js?v=86f8c52779f99236819a5fc60aa09a44211a233b";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name,lang:"no"});
  return {cleanup,info:(extension(name)==="drl"?"Borefil":"Gerber-lag")+" · ."+extension(name)};
}
