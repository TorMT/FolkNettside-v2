import {fetchText} from "../utils.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=ec32913da418ec9165942448f548648e677b90a4";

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
