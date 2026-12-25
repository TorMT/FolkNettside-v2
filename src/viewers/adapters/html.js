import {fetchText} from "../utils.js?v=0fb4e43e0577b3a75371523e5b657761d2baea88";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=0fb4e43e0577b3a75371523e5b657761d2baea88";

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
