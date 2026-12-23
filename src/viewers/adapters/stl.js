import {parseSTL} from "../../model/parsers/stl.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {renderModelWorkbench} from "../model-workbench.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
