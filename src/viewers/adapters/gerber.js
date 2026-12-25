import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name});
  return cleanup;
}
