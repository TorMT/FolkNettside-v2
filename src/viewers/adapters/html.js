import {fetchText} from "../utils.js?v=2de50623495ccb059754474b55a24fd868197ddf";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=2de50623495ccb059754474b55a24fd868197ddf";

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
