import {parse3MF} from "../../model/parsers/three-mf.js?v=2a3c42056948020572ee2552440732a640b58d0f";
import {renderModelWorkbench} from "../model-workbench.js?v=2a3c42056948020572ee2552440732a640b58d0f";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
