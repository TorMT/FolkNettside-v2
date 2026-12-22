import {fetchText} from "../utils.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=07292e2ef316d00c1b89d63b6ff7251b6478f9df";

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
