import {parse3MF} from "../../model/parsers/three-mf.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {renderModelWorkbench} from "../model-workbench.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
