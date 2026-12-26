import {fetchText} from "../utils.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=163eb268571a32dc376f15582409c4ccf3c58b59";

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
