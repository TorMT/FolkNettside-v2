import {fetchText} from "../utils.js?v=b4f76d9fd6daa2f5c6fcca650639ca3e0e888293";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=b4f76d9fd6daa2f5c6fcca650639ca3e0e888293";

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
