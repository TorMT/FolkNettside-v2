import {parseSTL} from "../../model/parsers/stl.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {renderModelWorkbench} from "../model-workbench.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
