import {fetchText} from "../utils.js?v=15ff45ea217f45537b182451c3a263971802f14c";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=15ff45ea217f45537b182451c3a263971802f14c";

export async function render(container,resource){
  const source=await fetchText(publicCodePreviewURL(resource));
  const frame=document.createElement("iframe");
  frame.className="html-preview";
  frame.sandbox="allow-scripts";
  frame.referrerPolicy="no-referrer";
  frame.srcdoc=source;
  frame.title=resource.label || resource.name;
  container.replaceChildren(frame);
  return {info:"HTML i isolert visning"};
}
