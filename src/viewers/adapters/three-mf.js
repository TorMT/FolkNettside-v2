import {parse3MF} from "../../model/parsers/three-mf.js?v=5bf68d5cae274d23b481bd585e0f648d713d21a7";
import {renderModelWorkbench} from "../model-workbench.js?v=5bf68d5cae274d23b481bd585e0f648d713d21a7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
