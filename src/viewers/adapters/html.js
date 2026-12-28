import {fetchText} from "../utils.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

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
