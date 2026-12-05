import {parse3MF} from "../../model/parsers/three-mf.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
import {renderModelWorkbench} from "../model-workbench.js?v=b251c1b19753bdc63cdacd9bb8d8c7236a816cb3";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
