import {parseSTL} from "../../model/parsers/stl.js?v=5ec7b9cb61cb3b8a27a441cfe4b5a2d84a6aaae1";
import {renderModelWorkbench} from "../model-workbench.js?v=5ec7b9cb61cb3b8a27a441cfe4b5a2d84a6aaae1";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
