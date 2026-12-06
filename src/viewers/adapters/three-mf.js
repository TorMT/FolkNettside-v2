import {parse3MF} from "../../model/parsers/three-mf.js?v=99b4c8c8ae6efa06457053b87ddc392a028bd442";
import {renderModelWorkbench} from "../model-workbench.js?v=99b4c8c8ae6efa06457053b87ddc392a028bd442";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
