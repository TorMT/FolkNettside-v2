import {parseSTL} from "../../model/parsers/stl.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {renderModelWorkbench} from "../model-workbench.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
