import {parse3MF} from "../../model/parsers/three-mf.js?v=c857da2f84fb258fd7cbe6790879d2ddc7255659";
import {renderModelWorkbench} from "../model-workbench.js?v=c857da2f84fb258fd7cbe6790879d2ddc7255659";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
