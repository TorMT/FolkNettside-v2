import {parse3MF} from "../../model/parsers/three-mf.js?v=85e3de97100fb10d9f2bd31b548e3e61b4224ea0";
import {renderModelWorkbench} from "../model-workbench.js?v=85e3de97100fb10d9f2bd31b548e3e61b4224ea0";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
