import {parse3MF} from "../../model/parsers/three-mf.js?v=3fec015a98d55432c3fab30ae9dd3f7265e386ca";
import {renderModelWorkbench} from "../model-workbench.js?v=3fec015a98d55432c3fab30ae9dd3f7265e386ca";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
