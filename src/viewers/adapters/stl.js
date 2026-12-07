import {parseSTL} from "../../model/parsers/stl.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {renderModelWorkbench} from "../model-workbench.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
