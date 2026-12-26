import {parseSTL} from "../../model/parsers/stl.js?v=8668fe6b5b1ca62165e2bdead556f5e6cb34cf97";
import {renderModelWorkbench} from "../model-workbench.js?v=8668fe6b5b1ca62165e2bdead556f5e6cb34cf97";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
