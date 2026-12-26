import {parseSTL} from "../../model/parsers/stl.js?v=6f6839f57758a9629067a904905d2bdb865f7436";
import {renderModelWorkbench} from "../model-workbench.js?v=6f6839f57758a9629067a904905d2bdb865f7436";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
