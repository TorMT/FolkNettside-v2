import {parse3MF} from "../../model/parsers/three-mf.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
import {renderModelWorkbench} from "../model-workbench.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
