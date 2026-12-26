import {fetchText} from "../utils.js?v=5bf68d5cae274d23b481bd585e0f648d713d21a7";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=5bf68d5cae274d23b481bd585e0f648d713d21a7";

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
