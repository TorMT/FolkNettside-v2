import {fetchText} from "../utils.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=2f1f1febb69f72d91fda7d3c299f453114ecf76b";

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
