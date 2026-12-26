import {parseSTL} from "../../model/parsers/stl.js?v=4fbfa683efc84aaf85a814ffbf46df9584fee0bd";
import {renderModelWorkbench} from "../model-workbench.js?v=4fbfa683efc84aaf85a814ffbf46df9584fee0bd";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
