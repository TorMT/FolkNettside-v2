import {fetchText} from "../utils.js?v=3b87b8f530fbd32dcecac63ac06048b02c69703f";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=3b87b8f530fbd32dcecac63ac06048b02c69703f";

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
