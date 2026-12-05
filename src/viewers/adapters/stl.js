import {parseSTL} from "../../model/parsers/stl.js?v=13e4e6b17736dbf86e25052cb796f22ea5160318";
import {renderModelWorkbench} from "../model-workbench.js?v=13e4e6b17736dbf86e25052cb796f22ea5160318";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
