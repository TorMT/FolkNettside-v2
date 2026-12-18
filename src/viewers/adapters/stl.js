import {parseSTL} from "../../model/parsers/stl.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";
import {renderModelWorkbench} from "../model-workbench.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
