import {parseSTL} from "../../model/parsers/stl.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {renderModelWorkbench} from "../model-workbench.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
