import {fetchText} from "../utils.js?v=86f8c52779f99236819a5fc60aa09a44211a233b";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=86f8c52779f99236819a5fc60aa09a44211a233b";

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
