import {parseSTL} from "../../model/parsers/stl.js?v=9c0fe17cf3faef4519a4b5154b89bd6cfcd8d5b7";
import {renderModelWorkbench} from "../model-workbench.js?v=9c0fe17cf3faef4519a4b5154b89bd6cfcd8d5b7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
