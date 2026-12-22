import {fetchText} from "../utils.js?v=dd5804d29491bf5d0e559f2872dcbb41f4502ae0";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=dd5804d29491bf5d0e559f2872dcbb41f4502ae0";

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
