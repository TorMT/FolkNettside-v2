import {fetchText} from "../utils.js?v=cccc803fdf2b274a7dad3d68007761fafdd32177";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=cccc803fdf2b274a7dad3d68007761fafdd32177";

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
