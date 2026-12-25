import {parse3MF} from "../../model/parsers/three-mf.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {renderModelWorkbench} from "../model-workbench.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
