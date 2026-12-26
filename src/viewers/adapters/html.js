import {fetchText} from "../utils.js?v=0f72fd757d7071649bc13fafc1f37e9228d350d3";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=0f72fd757d7071649bc13fafc1f37e9228d350d3";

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
