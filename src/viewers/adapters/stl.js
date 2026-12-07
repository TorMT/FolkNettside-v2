import {parseSTL} from "../../model/parsers/stl.js?v=d934e625c1254a1dac2549eebcbc55fccb3639e7";
import {renderModelWorkbench} from "../model-workbench.js?v=d934e625c1254a1dac2549eebcbc55fccb3639e7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
