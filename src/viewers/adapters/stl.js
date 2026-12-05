import {parseSTL} from "../../model/parsers/stl.js?v=aa3f59a0c92fa5b6dd1a378ddf4f407bb08bd3cf";
import {renderModelWorkbench} from "../model-workbench.js?v=aa3f59a0c92fa5b6dd1a378ddf4f407bb08bd3cf";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
