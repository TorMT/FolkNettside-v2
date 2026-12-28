import {parseSTL} from "../../model/parsers/stl.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {renderModelWorkbench} from "../model-workbench.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
