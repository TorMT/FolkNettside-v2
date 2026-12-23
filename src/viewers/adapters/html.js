import {fetchText} from "../utils.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d4fa10d7d1b18479226add17ec8eb60ca0c8fe9b";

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
