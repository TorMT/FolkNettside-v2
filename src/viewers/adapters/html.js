import {fetchText} from "../utils.js?v=4fbfa683efc84aaf85a814ffbf46df9584fee0bd";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=4fbfa683efc84aaf85a814ffbf46df9584fee0bd";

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
