import {parse3MF} from "../../model/parsers/three-mf.js?v=e68c6432a529fd987bbc7b8d015eb703e5002123";
import {renderModelWorkbench} from "../model-workbench.js?v=e68c6432a529fd987bbc7b8d015eb703e5002123";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
