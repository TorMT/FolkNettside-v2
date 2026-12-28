import {fetchText} from "../utils.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=4765c12418da706e530dab12d03c74bd8ec75cae";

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
