import {parse3MF} from "../../model/parsers/three-mf.js?v=0ddde3685ffa255ca9cd30ceddabbf0b6012306f";
import {renderModelWorkbench} from "../model-workbench.js?v=0ddde3685ffa255ca9cd30ceddabbf0b6012306f";
export async function render(container,resource){
  const response=await fetch(resource.path);if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const model=await parse3MF(await response.arrayBuffer(),resource.label||resource.name);
  return renderModelWorkbench(container,model);
}
