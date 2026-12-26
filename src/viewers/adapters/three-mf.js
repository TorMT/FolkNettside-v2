import {parse3MF} from "../../model/parsers/three-mf.js?v=7bda34799bc3bbf533a3fe3cf02f6203369b2e36";
import {renderModelWorkbench} from "../model-workbench.js?v=7bda34799bc3bbf533a3fe3cf02f6203369b2e36";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
