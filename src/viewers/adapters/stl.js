import {parseSTL} from "../../model/parsers/stl.js?v=5841ba2a9f44d6bb54addfce828519ff74da0b96";
import {renderModelWorkbench} from "../model-workbench.js?v=5841ba2a9f44d6bb54addfce828519ff74da0b96";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
