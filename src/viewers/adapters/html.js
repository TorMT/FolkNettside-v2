import {fetchText} from "../utils.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=4913c46f29ccf266bf7eb9b5e530fff5764e4678";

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
