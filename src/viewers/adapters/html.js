import {fetchText} from "../utils.js?v=d934e625c1254a1dac2549eebcbc55fccb3639e7";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d934e625c1254a1dac2549eebcbc55fccb3639e7";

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
