import {parse3MF} from "../../model/parsers/three-mf.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {renderModelWorkbench} from "../model-workbench.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
