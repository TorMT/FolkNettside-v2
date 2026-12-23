import {parse3MF} from "../../model/parsers/three-mf.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {renderModelWorkbench} from "../model-workbench.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
