import {parse3MF} from "../../model/parsers/three-mf.js?v=13e4e6b17736dbf86e25052cb796f22ea5160318";
import {renderModelWorkbench} from "../model-workbench.js?v=13e4e6b17736dbf86e25052cb796f22ea5160318";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
