import {fetchText} from "../utils.js?v=85e3de97100fb10d9f2bd31b548e3e61b4224ea0";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=85e3de97100fb10d9f2bd31b548e3e61b4224ea0";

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
