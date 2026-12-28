import {parse3MF} from "../../model/parsers/three-mf.js?v=2de50623495ccb059754474b55a24fd868197ddf";
import {renderModelWorkbench} from "../model-workbench.js?v=2de50623495ccb059754474b55a24fd868197ddf";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
