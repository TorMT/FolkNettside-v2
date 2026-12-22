import {parse3MF} from "../../model/parsers/three-mf.js?v=64e2d4639f371aba70a82905a8aa5ca75dbe42e4";
import {renderModelWorkbench} from "../model-workbench.js?v=64e2d4639f371aba70a82905a8aa5ca75dbe42e4";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
