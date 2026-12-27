import {parse3MF} from "../../model/parsers/three-mf.js?v=44845c488c66c92812d605f91a08ed24782c46cd";
import {renderModelWorkbench} from "../model-workbench.js?v=44845c488c66c92812d605f91a08ed24782c46cd";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
