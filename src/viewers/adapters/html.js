import {fetchText} from "../utils.js?v=5ec7b9cb61cb3b8a27a441cfe4b5a2d84a6aaae1";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=5ec7b9cb61cb3b8a27a441cfe4b5a2d84a6aaae1";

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
