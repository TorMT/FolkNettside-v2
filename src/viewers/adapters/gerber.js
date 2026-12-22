import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=9a6349c4b3946ca75ad0c7ef62d3827d8af20d44";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=9a6349c4b3946ca75ad0c7ef62d3827d8af20d44";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name});
  return cleanup;
}
