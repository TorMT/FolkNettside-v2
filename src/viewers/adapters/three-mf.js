import {parse3MF} from "../../model/parsers/three-mf.js?v=328cef2159d1cfcf86c4f41b865630e956c9d1b4";
import {renderModelWorkbench} from "../model-workbench.js?v=328cef2159d1cfcf86c4f41b865630e956c9d1b4";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
