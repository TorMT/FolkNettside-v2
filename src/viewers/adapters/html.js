import {fetchText} from "../utils.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=44278cfd6255ae16dbf3ca762652a03cd636c646";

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
