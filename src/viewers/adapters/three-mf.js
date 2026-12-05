import {parse3MF} from "../../model/parsers/three-mf.js?v=1d8e0feef64120080e622d933e2dc9d65e7fb7de";
import {renderModelWorkbench} from "../model-workbench.js?v=1d8e0feef64120080e622d933e2dc9d65e7fb7de";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
