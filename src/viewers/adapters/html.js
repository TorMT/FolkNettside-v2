import {fetchText} from "../utils.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=71310071537ab16ed64798d79eac7598647afd19";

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
