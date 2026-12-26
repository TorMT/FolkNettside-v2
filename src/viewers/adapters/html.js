import {fetchText} from "../utils.js?v=aca31e87803ef277839b47837ab4424c08278944";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=aca31e87803ef277839b47837ab4424c08278944";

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
