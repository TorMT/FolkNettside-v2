import {fetchText} from "../utils.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0";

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
