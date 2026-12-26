import {parseSTL} from "../../model/parsers/stl.js?v=b1777c12a4823fdb3995601441498f1b2acf4246";
import {renderModelWorkbench} from "../model-workbench.js?v=b1777c12a4823fdb3995601441498f1b2acf4246";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
