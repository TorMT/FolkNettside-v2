import {fetchText} from "../utils.js?v=0f36fe7b2646f7ebdf3755c0caffab0d6e1dd914";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=0f36fe7b2646f7ebdf3755c0caffab0d6e1dd914";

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
