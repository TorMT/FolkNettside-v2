import {parseSTL} from "../../model/parsers/stl.js?v=70afb49d93ebc20f69537a9b7af8698ed42bacca";
import {renderModelWorkbench} from "../model-workbench.js?v=70afb49d93ebc20f69537a9b7af8698ed42bacca";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
