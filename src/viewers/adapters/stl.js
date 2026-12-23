import {parseSTL} from "../../model/parsers/stl.js?v=6268acf7d12725127e83959d8544eef8785e4efc";
import {renderModelWorkbench} from "../model-workbench.js?v=6268acf7d12725127e83959d8544eef8785e4efc";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
