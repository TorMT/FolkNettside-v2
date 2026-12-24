import {fetchText} from "../utils.js?v=1337683c591d364c0756c8ca7de2e72f5a4b4d05";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=1337683c591d364c0756c8ca7de2e72f5a4b4d05";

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
