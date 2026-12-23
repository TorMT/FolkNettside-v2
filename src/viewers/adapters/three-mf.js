import {parse3MF} from "../../model/parsers/three-mf.js?v=8207e43554bb527000049acebd1a1178796884ad";
import {renderModelWorkbench} from "../model-workbench.js?v=8207e43554bb527000049acebd1a1178796884ad";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
