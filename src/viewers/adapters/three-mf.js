import {parse3MF} from "../../model/parsers/three-mf.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {renderModelWorkbench} from "../model-workbench.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
