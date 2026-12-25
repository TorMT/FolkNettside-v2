import {parse3MF} from "../../model/parsers/three-mf.js?v=8098a318c7b4ec3e044e633db9a5f9f2c616fef1";
import {renderModelWorkbench} from "../model-workbench.js?v=8098a318c7b4ec3e044e633db9a5f9f2c616fef1";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
