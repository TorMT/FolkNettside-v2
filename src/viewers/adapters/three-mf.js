import {parse3MF} from "../../model/parsers/three-mf.js?v=700902d1c5475585f35189e558eb3572748cbafc";
import {renderModelWorkbench} from "../model-workbench.js?v=700902d1c5475585f35189e558eb3572748cbafc";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
