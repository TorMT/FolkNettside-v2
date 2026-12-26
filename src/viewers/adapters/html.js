import {fetchText} from "../utils.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=db63f5cc3d97cbf5ed61d8a09d6b07ada2cbb3ea";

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
