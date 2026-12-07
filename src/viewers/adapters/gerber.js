import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name});
  return cleanup;
}
