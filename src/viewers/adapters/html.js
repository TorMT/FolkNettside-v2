import {fetchText} from "../utils.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";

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
