import {parse3MF} from "../../model/parsers/three-mf.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {renderModelWorkbench} from "../model-workbench.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
