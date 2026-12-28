import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {extension,fetchBoundedBuffer,previewContentURL} from "../utils.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name,lang:"no"});
  return {cleanup,info:(extension(name)==="drl"?"Borefil":"Gerber-lag")+" · ."+extension(name)};
}
