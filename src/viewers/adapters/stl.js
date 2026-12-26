import {parseSTL} from "../../model/parsers/stl.js?v=86f8c52779f99236819a5fc60aa09a44211a233b";
import {renderModelWorkbench} from "../model-workbench.js?v=86f8c52779f99236819a5fc60aa09a44211a233b";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
