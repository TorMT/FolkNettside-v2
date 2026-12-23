import {parse3MF} from "../../model/parsers/three-mf.js?v=55b60ea9ec4e5e8ebb83f965270599959c1cf0b8";
import {renderModelWorkbench} from "../model-workbench.js?v=55b60ea9ec4e5e8ebb83f965270599959c1cf0b8";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
