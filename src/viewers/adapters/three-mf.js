import {parse3MF} from "../../model/parsers/three-mf.js?v=1337683c591d364c0756c8ca7de2e72f5a4b4d05";
import {renderModelWorkbench} from "../model-workbench.js?v=1337683c591d364c0756c8ca7de2e72f5a4b4d05";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
