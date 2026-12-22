import {parse3MF} from "../../model/parsers/three-mf.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
import {renderModelWorkbench} from "../model-workbench.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
