import {parseSTL} from "../../model/parsers/stl.js?v=dd695ea87f5322ece4a167bd1132c85ae2a16057";
import {renderModelWorkbench} from "../model-workbench.js?v=dd695ea87f5322ece4a167bd1132c85ae2a16057";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
