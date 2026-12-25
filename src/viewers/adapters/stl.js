import {parseSTL} from "../../model/parsers/stl.js?v=6be5bd5b22d4d535a3cc1e168579ae5d112dfe3d";
import {renderModelWorkbench} from "../model-workbench.js?v=6be5bd5b22d4d535a3cc1e168579ae5d112dfe3d";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
