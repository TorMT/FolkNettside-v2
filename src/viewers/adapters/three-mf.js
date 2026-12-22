import {parse3MF} from "../../model/parsers/three-mf.js?v=9a6349c4b3946ca75ad0c7ef62d3827d8af20d44";
import {renderModelWorkbench} from "../model-workbench.js?v=9a6349c4b3946ca75ad0c7ef62d3827d8af20d44";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
