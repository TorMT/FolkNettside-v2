import {fetchText} from "../utils.js?v=99b4c8c8ae6efa06457053b87ddc392a028bd442";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=99b4c8c8ae6efa06457053b87ddc392a028bd442";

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
