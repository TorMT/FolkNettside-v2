import {fetchText} from "../utils.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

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
