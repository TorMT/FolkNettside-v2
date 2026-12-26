import {fetchText} from "../utils.js?v=7bda34799bc3bbf533a3fe3cf02f6203369b2e36";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=7bda34799bc3bbf533a3fe3cf02f6203369b2e36";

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
