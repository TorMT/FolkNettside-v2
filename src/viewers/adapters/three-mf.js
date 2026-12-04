import {parse3MF} from "../../model/parsers/three-mf.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
import {renderModelWorkbench} from "../model-workbench.js?v=9cadb07441d0974c42c1135c5cad1ae5827e01de";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
