import {parse3MF} from "../../model/parsers/three-mf.js?v=6c5581c76d3abeec08e47fda73a72785edb4f527";
import {renderModelWorkbench} from "../model-workbench.js?v=6c5581c76d3abeec08e47fda73a72785edb4f527";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
