import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name});
  return cleanup;
}
