import {parse3MF} from "../../model/parsers/three-mf.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";
import {renderModelWorkbench} from "../model-workbench.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
