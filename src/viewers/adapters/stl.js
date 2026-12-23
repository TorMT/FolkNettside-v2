import {parseSTL} from "../../model/parsers/stl.js?v=4bce905c1bce196ae622483aee5911bd4e5387a8";
import {renderModelWorkbench} from "../model-workbench.js?v=4bce905c1bce196ae622483aee5911bd4e5387a8";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
