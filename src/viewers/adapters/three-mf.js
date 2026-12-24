import {parse3MF} from "../../model/parsers/three-mf.js?v=5f4148d1e927806ff2fbed82fc768be59104ec10";
import {renderModelWorkbench} from "../model-workbench.js?v=5f4148d1e927806ff2fbed82fc768be59104ec10";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
