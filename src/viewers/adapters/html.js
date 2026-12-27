import {fetchText} from "../utils.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=6c2829a8a8d18bd7e9474fc768995277cfbada28";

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
