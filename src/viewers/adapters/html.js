import {fetchText} from "../utils.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed";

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
