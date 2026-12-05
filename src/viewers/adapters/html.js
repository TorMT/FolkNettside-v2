import {fetchText} from "../utils.js?v=1d8e0feef64120080e622d933e2dc9d65e7fb7de";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=1d8e0feef64120080e622d933e2dc9d65e7fb7de";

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
