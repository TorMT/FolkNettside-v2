import {parseSTL} from "../../model/parsers/stl.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {renderModelWorkbench} from "../model-workbench.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
