import {parseSTL} from "../../model/parsers/stl.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
import {renderModelWorkbench} from "../model-workbench.js?v=5ff41de6f891ce65fea22ff38c215cbccee9e0de";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
