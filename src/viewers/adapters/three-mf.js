import {parse3MF} from "../../model/parsers/three-mf.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";
import {renderModelWorkbench} from "../model-workbench.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
