import {fetchText} from "../utils.js?v=7cd85943fc0f42d3ed24e1898ef89acd1ad42648";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=7cd85943fc0f42d3ed24e1898ef89acd1ad42648";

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
