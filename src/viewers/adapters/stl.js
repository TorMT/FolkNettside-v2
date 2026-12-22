import {parseSTL} from "../../model/parsers/stl.js?v=dd5804d29491bf5d0e559f2872dcbb41f4502ae0";
import {renderModelWorkbench} from "../model-workbench.js?v=dd5804d29491bf5d0e559f2872dcbb41f4502ae0";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
