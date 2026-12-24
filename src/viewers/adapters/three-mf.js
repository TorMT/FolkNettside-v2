import {parse3MF} from "../../model/parsers/three-mf.js?v=6a41d152a5073e42d0eee2cee3498e576a395dca";
import {renderModelWorkbench} from "../model-workbench.js?v=6a41d152a5073e42d0eee2cee3498e576a395dca";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
