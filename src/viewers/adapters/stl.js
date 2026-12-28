import {parseSTL} from "../../model/parsers/stl.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {renderModelWorkbench} from "../model-workbench.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
