import {fetchText} from "../utils.js?v=328cef2159d1cfcf86c4f41b865630e956c9d1b4";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=328cef2159d1cfcf86c4f41b865630e956c9d1b4";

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
