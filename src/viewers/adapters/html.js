import {fetchText} from "../utils.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";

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
