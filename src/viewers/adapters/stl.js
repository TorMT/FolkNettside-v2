import {parseSTL} from "../../model/parsers/stl.js?v=e29375340e918c365e04ced1772dfbc14aff9797";
import {renderModelWorkbench} from "../model-workbench.js?v=e29375340e918c365e04ced1772dfbc14aff9797";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
