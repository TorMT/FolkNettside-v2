import {parse3MF} from "../../model/parsers/three-mf.js?v=0f36fe7b2646f7ebdf3755c0caffab0d6e1dd914";
import {renderModelWorkbench} from "../model-workbench.js?v=0f36fe7b2646f7ebdf3755c0caffab0d6e1dd914";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
