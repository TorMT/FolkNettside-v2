import {parse3MF} from "../../model/parsers/three-mf.js?v=18b481fffcd33d39b9f8d6d89ac5cdc564d356c5";
import {renderModelWorkbench} from "../model-workbench.js?v=18b481fffcd33d39b9f8d6d89ac5cdc564d356c5";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
