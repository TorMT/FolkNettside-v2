import {parse3MF} from "../../model/parsers/three-mf.js?v=0fb4e43e0577b3a75371523e5b657761d2baea88";
import {renderModelWorkbench} from "../model-workbench.js?v=0fb4e43e0577b3a75371523e5b657761d2baea88";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
