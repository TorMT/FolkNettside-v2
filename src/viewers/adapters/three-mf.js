import {parse3MF} from "../../model/parsers/three-mf.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";
import {renderModelWorkbench} from "../model-workbench.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
