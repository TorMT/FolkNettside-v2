import {fetchText} from "../utils.js?v=6f6839f57758a9629067a904905d2bdb865f7436";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=6f6839f57758a9629067a904905d2bdb865f7436";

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
