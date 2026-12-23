import {parse3MF} from "../../model/parsers/three-mf.js?v=ffb2f18bbfc87a46dcacf45f6e6e14bbf44c12d7";
import {renderModelWorkbench} from "../model-workbench.js?v=ffb2f18bbfc87a46dcacf45f6e6e14bbf44c12d7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
