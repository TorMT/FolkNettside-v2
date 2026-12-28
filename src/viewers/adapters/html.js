import {fetchText} from "../utils.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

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
