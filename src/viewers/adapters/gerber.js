import {mountGerberViewer} from "../../engineering/gerber-viewer.js?v=b7e9ebc23000ca1dc88d4e203f8c6747377527d3";
import {fetchBoundedBuffer,previewContentURL} from "../utils.js?v=b7e9ebc23000ca1dc88d4e203f8c6747377527d3";
// Single Gerber or Excellon file from the library: shown in the Gerber viewer (layer view of that one file).
export async function render(container,resource){
  const buffer=await fetchBoundedBuffer(previewContentURL(resource),{maxBytes:30_000_000});
  const name=String(resource.name||resource.path||"layer.gbr").split(/[?#]/,1)[0].split(/[\\/]/).pop();
  const file=new File([buffer],name);
  const cleanup=mountGerberViewer(container,{files:[file],title:resource.label||name});
  return cleanup;
}
