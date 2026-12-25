import {parseSTL} from "../../model/parsers/stl.js?v=b46fab6d837ddbc90093198d39ac56d5655ea650";
import {renderModelWorkbench} from "../model-workbench.js?v=b46fab6d837ddbc90093198d39ac56d5655ea650";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
