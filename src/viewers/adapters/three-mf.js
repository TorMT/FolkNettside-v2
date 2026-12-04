import {parse3MF} from "../../model/parsers/three-mf.js?v=742fe5f1a7cf6f09fd1dfc544f14f8c61b76fb1d";
import {renderModelWorkbench} from "../model-workbench.js?v=742fe5f1a7cf6f09fd1dfc544f14f8c61b76fb1d";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
