import {fetchText} from "../utils.js?v=e29375340e918c365e04ced1772dfbc14aff9797";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=e29375340e918c365e04ced1772dfbc14aff9797";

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
