import {fetchText} from "../utils.js?v=8e7cefdba57b75e4294e27d428b729c7cce91429";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=8e7cefdba57b75e4294e27d428b729c7cce91429";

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
