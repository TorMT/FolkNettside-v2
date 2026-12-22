import {fetchText} from "../utils.js?v=b7e9ebc23000ca1dc88d4e203f8c6747377527d3";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=b7e9ebc23000ca1dc88d4e203f8c6747377527d3";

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
