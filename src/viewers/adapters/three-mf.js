import {parse3MF} from "../../model/parsers/three-mf.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
import {renderModelWorkbench} from "../model-workbench.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
