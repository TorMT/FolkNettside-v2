import {parse3MF} from "../../model/parsers/three-mf.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {renderModelWorkbench} from "../model-workbench.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
