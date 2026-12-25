import {parse3MF} from "../../model/parsers/three-mf.js?v=b4f76d9fd6daa2f5c6fcca650639ca3e0e888293";
import {renderModelWorkbench} from "../model-workbench.js?v=b4f76d9fd6daa2f5c6fcca650639ca3e0e888293";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
