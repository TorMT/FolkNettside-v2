import {parse3MF} from "../../model/parsers/three-mf.js?v=ca14cd07bb063d6cd3ea9de493bd6af23cd5a1ec";
import {renderModelWorkbench} from "../model-workbench.js?v=ca14cd07bb063d6cd3ea9de493bd6af23cd5a1ec";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
