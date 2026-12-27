import {fetchText} from "../utils.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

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
