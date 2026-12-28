import {parse3MF} from "../../model/parsers/three-mf.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {renderModelWorkbench} from "../model-workbench.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
