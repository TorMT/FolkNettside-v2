import {parse3MF} from "../../model/parsers/three-mf.js?v=51d596fae2ff89d4d98427585b5a0c93fb98e333";
import {renderModelWorkbench} from "../model-workbench.js?v=51d596fae2ff89d4d98427585b5a0c93fb98e333";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
