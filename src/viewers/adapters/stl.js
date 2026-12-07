import {parseSTL} from "../../model/parsers/stl.js?v=9146c235100508ea0f185774482ca38d2e180a00";
import {renderModelWorkbench} from "../model-workbench.js?v=9146c235100508ea0f185774482ca38d2e180a00";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
