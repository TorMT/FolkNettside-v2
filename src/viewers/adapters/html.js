import {fetchText} from "../utils.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=aa656c4c60aca085feb37cd9549a1f08b7b788af";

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
