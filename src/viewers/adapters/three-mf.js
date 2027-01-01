import {parse3MF} from "../../model/parsers/three-mf.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {renderModelWorkbench} from "../model-workbench.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
