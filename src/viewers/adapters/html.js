import {fetchText} from "../utils.js?v=5f4148d1e927806ff2fbed82fc768be59104ec10";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=5f4148d1e927806ff2fbed82fc768be59104ec10";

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
