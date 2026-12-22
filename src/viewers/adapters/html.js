import {fetchText} from "../utils.js?v=70afb49d93ebc20f69537a9b7af8698ed42bacca";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=70afb49d93ebc20f69537a9b7af8698ed42bacca";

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
