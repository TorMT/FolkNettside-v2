import {parseSTL} from "../../model/parsers/stl.js?v=7cd85943fc0f42d3ed24e1898ef89acd1ad42648";
import {renderModelWorkbench} from "../model-workbench.js?v=7cd85943fc0f42d3ed24e1898ef89acd1ad42648";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
