import {parse3MF} from "../../model/parsers/three-mf.js?v=fe880fc9931b46c7c047d6471d94838b381189c7";
import {renderModelWorkbench} from "../model-workbench.js?v=fe880fc9931b46c7c047d6471d94838b381189c7";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
