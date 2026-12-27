import {fetchText} from "../utils.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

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
