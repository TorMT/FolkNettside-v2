import {fetchText} from "../utils.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=5365975d3dfc47e5c980ee5efebb5cbdea812f96";

export async function render(container,resource){
  const source=await fetchText(publicCodePreviewURL(resource));
  const frame=document.createElement("iframe");
  frame.className="html-preview";
  frame.sandbox="allow-scripts";
  frame.referrerPolicy="no-referrer";
  frame.srcdoc=source;
  frame.title=resource.label || resource.name;
  container.replaceChildren(frame);
  return {info:"Sandboxed HTML preview"};
}
