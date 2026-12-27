import {parse3MF} from "../../model/parsers/three-mf.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {renderModelWorkbench} from "../model-workbench.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
