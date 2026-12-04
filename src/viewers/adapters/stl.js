import {parseSTL} from "../../model/parsers/stl.js?v=1c71485918b3cda06a6d9b067fed9f30fb6664e7";
import {renderModelWorkbench} from "../model-workbench.js?v=1c71485918b3cda06a6d9b067fed9f30fb6664e7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
