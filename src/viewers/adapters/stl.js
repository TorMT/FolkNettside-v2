import {parseSTL} from "../../model/parsers/stl.js?v=d3af02e2b9d726a189cae02a7cf8ecfae0f1c200";
import {renderModelWorkbench} from "../model-workbench.js?v=d3af02e2b9d726a189cae02a7cf8ecfae0f1c200";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
