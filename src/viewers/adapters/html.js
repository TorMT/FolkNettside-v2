import {fetchText} from "../utils.js?v=4469898b29f663c710f3109f358abde490c95161";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=4469898b29f663c710f3109f358abde490c95161";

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
