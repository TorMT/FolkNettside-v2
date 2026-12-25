import {parse3MF} from "../../model/parsers/three-mf.js?v=a26719cdc7ff37aa14b345a774b85811013b189e";
import {renderModelWorkbench} from "../model-workbench.js?v=a26719cdc7ff37aa14b345a774b85811013b189e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
