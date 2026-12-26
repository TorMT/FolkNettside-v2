import {parse3MF} from "../../model/parsers/three-mf.js?v=5462d28c2f9431d2e413a0ef7429e77c61d6239e";
import {renderModelWorkbench} from "../model-workbench.js?v=5462d28c2f9431d2e413a0ef7429e77c61d6239e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
