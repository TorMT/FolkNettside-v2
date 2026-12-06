import {parseSTL} from "../../model/parsers/stl.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";
import {renderModelWorkbench} from "../model-workbench.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
