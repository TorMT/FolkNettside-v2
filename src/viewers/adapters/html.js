import {fetchText} from "../utils.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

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
