import {parse3MF} from "../../model/parsers/three-mf.js?v=aa3f59a0c92fa5b6dd1a378ddf4f407bb08bd3cf";
import {renderModelWorkbench} from "../model-workbench.js?v=aa3f59a0c92fa5b6dd1a378ddf4f407bb08bd3cf";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
