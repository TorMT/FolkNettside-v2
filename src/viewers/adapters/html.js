import {fetchText} from "../utils.js?v=ca14cd07bb063d6cd3ea9de493bd6af23cd5a1ec";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=ca14cd07bb063d6cd3ea9de493bd6af23cd5a1ec";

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
