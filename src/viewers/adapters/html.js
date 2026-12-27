import {fetchText} from "../utils.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";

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
