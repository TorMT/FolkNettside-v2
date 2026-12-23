import {parseSTL} from "../../model/parsers/stl.js?v=984a4493e484d7a989946d697ce97d235c5731ea";
import {renderModelWorkbench} from "../model-workbench.js?v=984a4493e484d7a989946d697ce97d235c5731ea";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
