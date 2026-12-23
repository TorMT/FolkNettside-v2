import {parse3MF} from "../../model/parsers/three-mf.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";
import {renderModelWorkbench} from "../model-workbench.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
