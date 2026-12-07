import {parseSTL} from "../../model/parsers/stl.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {renderModelWorkbench} from "../model-workbench.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
