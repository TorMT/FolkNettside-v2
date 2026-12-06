import {fetchText} from "../utils.js?v=1ffd9b2b2bf1d5e501789dfd4b5a3e83b419120e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=1ffd9b2b2bf1d5e501789dfd4b5a3e83b419120e";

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
