import {fetchText} from "../utils.js?v=51d596fae2ff89d4d98427585b5a0c93fb98e333";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=51d596fae2ff89d4d98427585b5a0c93fb98e333";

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
