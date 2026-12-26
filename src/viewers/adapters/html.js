import {fetchText} from "../utils.js?v=5462d28c2f9431d2e413a0ef7429e77c61d6239e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=5462d28c2f9431d2e413a0ef7429e77c61d6239e";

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
