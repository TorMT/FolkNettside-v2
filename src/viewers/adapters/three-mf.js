import {parse3MF} from "../../model/parsers/three-mf.js?v=61db6b4e44080475c81d111fb53f283497f3edf9";
import {renderModelWorkbench} from "../model-workbench.js?v=61db6b4e44080475c81d111fb53f283497f3edf9";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
