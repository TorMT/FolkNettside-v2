import {parseSTL} from "../../model/parsers/stl.js?v=15ff45ea217f45537b182451c3a263971802f14c";
import {renderModelWorkbench} from "../model-workbench.js?v=15ff45ea217f45537b182451c3a263971802f14c";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
