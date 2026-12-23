import {parse3MF} from "../../model/parsers/three-mf.js?v=4bce905c1bce196ae622483aee5911bd4e5387a8";
import {renderModelWorkbench} from "../model-workbench.js?v=4bce905c1bce196ae622483aee5911bd4e5387a8";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
