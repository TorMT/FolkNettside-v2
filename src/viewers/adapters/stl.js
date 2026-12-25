import {parseSTL} from "../../model/parsers/stl.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";
import {renderModelWorkbench} from "../model-workbench.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=parseSTL(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
