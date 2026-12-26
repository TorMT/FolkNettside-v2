import {parseSTL} from "../../model/parsers/stl.js?v=e57535714457ed1556d6ca784afb8391c54f3628";
import {renderModelWorkbench} from "../model-workbench.js?v=e57535714457ed1556d6ca784afb8391c54f3628";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
