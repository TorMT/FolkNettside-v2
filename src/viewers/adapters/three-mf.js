import {parse3MF} from "../../model/parsers/three-mf.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";
import {renderModelWorkbench} from "../model-workbench.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
