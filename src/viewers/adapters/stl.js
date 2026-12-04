import {parseSTL} from "../../model/parsers/stl.js?v=3e147793dcabb0e5bdb68f223a78d773acd08a76";
import {renderModelWorkbench} from "../model-workbench.js?v=3e147793dcabb0e5bdb68f223a78d773acd08a76";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
