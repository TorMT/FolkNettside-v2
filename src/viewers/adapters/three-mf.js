import {parse3MF} from "../../model/parsers/three-mf.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {renderModelWorkbench} from "../model-workbench.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
