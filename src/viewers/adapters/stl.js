import {parseSTL} from "../../model/parsers/stl.js?v=91d610b1bfa04f19c53fde1478bc762db0e367de";
import {renderModelWorkbench} from "../model-workbench.js?v=91d610b1bfa04f19c53fde1478bc762db0e367de";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
