import {fetchText} from "../utils.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=fe04759497af6221cc61a98950f3233e97dbb4a8";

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
