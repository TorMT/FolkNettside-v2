import {parse3MF} from "../../model/parsers/three-mf.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {renderModelWorkbench} from "../model-workbench.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
