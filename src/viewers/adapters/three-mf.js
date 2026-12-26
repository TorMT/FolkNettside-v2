import {parse3MF} from "../../model/parsers/three-mf.js?v=4469898b29f663c710f3109f358abde490c95161";
import {renderModelWorkbench} from "../model-workbench.js?v=4469898b29f663c710f3109f358abde490c95161";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
