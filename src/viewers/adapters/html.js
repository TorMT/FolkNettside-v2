import {fetchText} from "../utils.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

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
