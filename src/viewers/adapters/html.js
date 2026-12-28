import {fetchText} from "../utils.js?v=26aac752a8980b550002c8b2546956192624adba";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=26aac752a8980b550002c8b2546956192624adba";

export async function render(container,resource){
  const source=await fetchText(publicCodePreviewURL(resource));
  const frame=document.createElement("iframe");
  frame.className="html-preview";
  frame.sandbox="allow-scripts";
  frame.referrerPolicy="no-referrer";
  frame.srcdoc=source;
  frame.title=resource.label || resource.name;
  container.replaceChildren(frame);
  return {info:"HTML i isolert visning"};
}
