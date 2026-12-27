import {parse3MF} from "../../model/parsers/three-mf.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {renderModelWorkbench} from "../model-workbench.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
