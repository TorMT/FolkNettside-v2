import {parse3MF} from "../../model/parsers/three-mf.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {renderModelWorkbench} from "../model-workbench.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
