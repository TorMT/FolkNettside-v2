import {fetchText} from "../utils.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=5391f0f1d6bd72f3041dd8c41e17b3cac7871abb";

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
