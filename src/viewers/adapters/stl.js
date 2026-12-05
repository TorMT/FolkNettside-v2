import {parseSTL} from "../../model/parsers/stl.js?v=689279c613e96535dc41f4ff07b129b6ab92f49b";
import {renderModelWorkbench} from "../model-workbench.js?v=689279c613e96535dc41f4ff07b129b6ab92f49b";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
