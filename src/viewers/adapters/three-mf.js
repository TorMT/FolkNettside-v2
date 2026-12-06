import {parse3MF} from "../../model/parsers/three-mf.js?v=a48bc7a2c774859283206499576a910019699717";
import {renderModelWorkbench} from "../model-workbench.js?v=a48bc7a2c774859283206499576a910019699717";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
