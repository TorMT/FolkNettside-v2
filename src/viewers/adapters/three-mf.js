import {parse3MF} from "../../model/parsers/three-mf.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";
import {renderModelWorkbench} from "../model-workbench.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
