import {parseSTL} from "../../model/parsers/stl.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
import {renderModelWorkbench} from "../model-workbench.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
