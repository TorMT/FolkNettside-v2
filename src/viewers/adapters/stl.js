import {parseSTL} from "../../model/parsers/stl.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
import {renderModelWorkbench} from "../model-workbench.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
