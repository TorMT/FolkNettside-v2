import {parseSTL} from "../../model/parsers/stl.js?v=1ffd9b2b2bf1d5e501789dfd4b5a3e83b419120e";
import {renderModelWorkbench} from "../model-workbench.js?v=1ffd9b2b2bf1d5e501789dfd4b5a3e83b419120e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
