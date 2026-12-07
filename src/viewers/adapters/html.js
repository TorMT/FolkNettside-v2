import {fetchText} from "../utils.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=e0b49d2e2f040c6ab73b2f73cf88d94d4f093e9c";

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
