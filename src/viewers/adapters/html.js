import {fetchText} from "../utils.js?v=8207e43554bb527000049acebd1a1178796884ad";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=8207e43554bb527000049acebd1a1178796884ad";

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
