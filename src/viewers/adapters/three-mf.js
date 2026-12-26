import {parse3MF} from "../../model/parsers/three-mf.js?v=0f72fd757d7071649bc13fafc1f37e9228d350d3";
import {renderModelWorkbench} from "../model-workbench.js?v=0f72fd757d7071649bc13fafc1f37e9228d350d3";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
