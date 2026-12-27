import {parseSTL} from "../../model/parsers/stl.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {renderModelWorkbench} from "../model-workbench.js?v=ec32913da418ec9165942448f548648e677b90a4";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
