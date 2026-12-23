import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=38ba93b15c7f685feb8110b973434f5449644888";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=38ba93b15c7f685feb8110b973434f5449644888";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name});
  return cleanup;
}
