import {fetchText} from "../utils.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=b68394ca5e82e0aa74a5269d86de2ee2b3a847df";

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
