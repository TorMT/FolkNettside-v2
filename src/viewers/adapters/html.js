import {fetchText} from "../utils.js?v=3fec015a98d55432c3fab30ae9dd3f7265e386ca";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=3fec015a98d55432c3fab30ae9dd3f7265e386ca";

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
