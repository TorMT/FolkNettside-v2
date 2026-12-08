import {parse3MF} from "../../model/parsers/three-mf.js?v=aa50d2f63b98e47dac34e470e525d3038aae589e";
import {renderModelWorkbench} from "../model-workbench.js?v=aa50d2f63b98e47dac34e470e525d3038aae589e";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
