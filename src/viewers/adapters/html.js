import {fetchText} from "../utils.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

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
