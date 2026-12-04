import {parseSTL} from "../../model/parsers/stl.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
import {renderModelWorkbench} from "../model-workbench.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
