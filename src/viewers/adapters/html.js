import {fetchText} from "../utils.js?v=e68c6432a529fd987bbc7b8d015eb703e5002123";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=e68c6432a529fd987bbc7b8d015eb703e5002123";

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
