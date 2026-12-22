import {fetchText} from "../utils.js?v=2a3c42056948020572ee2552440732a640b58d0f";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=2a3c42056948020572ee2552440732a640b58d0f";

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
