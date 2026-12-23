import {fetchText} from "../utils.js?v=3bcaad48295b764d82c8c609de92a78bbd7bd139";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=3bcaad48295b764d82c8c609de92a78bbd7bd139";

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
