import {parse3MF} from "../../model/parsers/three-mf.js?v=496b9484bc76692524702aa820bd6754e73c33a5";
import {renderModelWorkbench} from "../model-workbench.js?v=496b9484bc76692524702aa820bd6754e73c33a5";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
