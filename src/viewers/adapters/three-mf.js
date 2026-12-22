import {parse3MF} from "../../model/parsers/three-mf.js?v=2c54e0be9144ca56f8c6f8a070854553875cc81d";
import {renderModelWorkbench} from "../model-workbench.js?v=2c54e0be9144ca56f8c6f8a070854553875cc81d";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
