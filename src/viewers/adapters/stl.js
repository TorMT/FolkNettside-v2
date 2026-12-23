import {parseSTL} from "../../model/parsers/stl.js?v=3bcaad48295b764d82c8c609de92a78bbd7bd139";
import {renderModelWorkbench} from "../model-workbench.js?v=3bcaad48295b764d82c8c609de92a78bbd7bd139";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
