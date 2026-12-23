import {fetchText} from "../utils.js?v=984a4493e484d7a989946d697ce97d235c5731ea";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=984a4493e484d7a989946d697ce97d235c5731ea";

export async function render(container,resource){
  const source=await fetchText(publicCodePreviewURL(resource));
  const frame=document.createElement("iframe");
  frame.className="html-preview";
  frame.sandbox="allow-scripts";
  frame.referrerPolicy="no-referrer";
  frame.srcdoc=source;
  frame.title=resource.label || resource.name;
  container.replaceChildren(frame);
  return {info:"Sandboxed HTML preview"};
}
