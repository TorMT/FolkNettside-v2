import {parse3MF} from "../../model/parsers/three-mf.js?v=4fbfa683efc84aaf85a814ffbf46df9584fee0bd";
import {renderModelWorkbench} from "../model-workbench.js?v=4fbfa683efc84aaf85a814ffbf46df9584fee0bd";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
