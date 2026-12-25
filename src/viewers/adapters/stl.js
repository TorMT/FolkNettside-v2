import {parseSTL} from "../../model/parsers/stl.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";
import {renderModelWorkbench} from "../model-workbench.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
