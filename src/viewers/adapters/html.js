import {fetchText} from "../utils.js?v=dd695ea87f5322ece4a167bd1132c85ae2a16057";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=dd695ea87f5322ece4a167bd1132c85ae2a16057";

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
