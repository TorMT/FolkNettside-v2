import {parse3MF} from "../../model/parsers/three-mf.js?v=38ba93b15c7f685feb8110b973434f5449644888";
import {renderModelWorkbench} from "../model-workbench.js?v=38ba93b15c7f685feb8110b973434f5449644888";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
