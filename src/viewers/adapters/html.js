import {fetchText} from "../utils.js?v=ffb2f18bbfc87a46dcacf45f6e6e14bbf44c12d7";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=ffb2f18bbfc87a46dcacf45f6e6e14bbf44c12d7";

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
