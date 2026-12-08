import {parse3MF} from "../../model/parsers/three-mf.js?v=3624ae5de70324253cc9241c5edabeb465e319c9";
import {renderModelWorkbench} from "../model-workbench.js?v=3624ae5de70324253cc9241c5edabeb465e319c9";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
