import {parse3MF} from "../../model/parsers/three-mf.js?v=26aac752a8980b550002c8b2546956192624adba";
import {renderModelWorkbench} from "../model-workbench.js?v=26aac752a8980b550002c8b2546956192624adba";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
