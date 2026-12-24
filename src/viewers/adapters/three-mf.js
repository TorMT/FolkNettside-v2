import {parse3MF} from "../../model/parsers/three-mf.js?v=1e7f13d7c61eb83f68f35dce764d97be5ba11937";
import {renderModelWorkbench} from "../model-workbench.js?v=1e7f13d7c61eb83f68f35dce764d97be5ba11937";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
