import {parse3MF} from "../../model/parsers/three-mf.js?v=9c0fe17cf3faef4519a4b5154b89bd6cfcd8d5b7";
import {renderModelWorkbench} from "../model-workbench.js?v=9c0fe17cf3faef4519a4b5154b89bd6cfcd8d5b7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
