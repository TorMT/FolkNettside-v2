import {parse3MF} from "../../model/parsers/three-mf.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";
import {renderModelWorkbench} from "../model-workbench.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
