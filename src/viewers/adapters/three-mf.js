import {parse3MF} from "../../model/parsers/three-mf.js?v=cccc803fdf2b274a7dad3d68007761fafdd32177";
import {renderModelWorkbench} from "../model-workbench.js?v=cccc803fdf2b274a7dad3d68007761fafdd32177";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
