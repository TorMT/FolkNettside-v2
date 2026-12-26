import {parseSTL} from "../../model/parsers/stl.js?v=aca31e87803ef277839b47837ab4424c08278944";
import {renderModelWorkbench} from "../model-workbench.js?v=aca31e87803ef277839b47837ab4424c08278944";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
