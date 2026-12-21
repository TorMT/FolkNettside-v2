import {parse3MF} from "../../model/parsers/three-mf.js?v=8e7cefdba57b75e4294e27d428b729c7cce91429";
import {renderModelWorkbench} from "../model-workbench.js?v=8e7cefdba57b75e4294e27d428b729c7cce91429";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
