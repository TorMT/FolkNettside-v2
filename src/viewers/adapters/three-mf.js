import {parse3MF} from "../../model/parsers/three-mf.js?v=39a0014f5f1532dfaab18f2a6d1adb60892d1d4e";
import {renderModelWorkbench} from "../model-workbench.js?v=39a0014f5f1532dfaab18f2a6d1adb60892d1d4e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
