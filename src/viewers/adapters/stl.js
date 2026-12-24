import {parseSTL} from "../../model/parsers/stl.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";
import {renderModelWorkbench} from "../model-workbench.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
