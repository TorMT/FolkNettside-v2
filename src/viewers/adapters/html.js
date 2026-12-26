import {fetchText} from "../utils.js?v=c857da2f84fb258fd7cbe6790879d2ddc7255659";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=c857da2f84fb258fd7cbe6790879d2ddc7255659";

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
