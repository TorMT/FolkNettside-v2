import {parseSTL} from "../../model/parsers/stl.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {renderModelWorkbench} from "../model-workbench.js?v=71310071537ab16ed64798d79eac7598647afd19";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
