import {parseSTL} from "../../model/parsers/stl.js?v=610ecc09c28a93ec9e43b1733959c0bf413e91c8";
import {renderModelWorkbench} from "../model-workbench.js?v=610ecc09c28a93ec9e43b1733959c0bf413e91c8";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
