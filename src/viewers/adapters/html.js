import {fetchText} from "../utils.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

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
