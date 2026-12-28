import {parse3MF} from "../../model/parsers/three-mf.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {renderModelWorkbench} from "../model-workbench.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
