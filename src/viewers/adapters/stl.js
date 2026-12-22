import {parseSTL} from "../../model/parsers/stl.js?v=b7e9ebc23000ca1dc88d4e203f8c6747377527d3";
import {renderModelWorkbench} from "../model-workbench.js?v=b7e9ebc23000ca1dc88d4e203f8c6747377527d3";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
