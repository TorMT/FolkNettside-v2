import {parseSTL} from "../../model/parsers/stl.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {renderModelWorkbench} from "../model-workbench.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
