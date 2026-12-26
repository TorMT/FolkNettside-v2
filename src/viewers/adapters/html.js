import {fetchText} from "../utils.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=15316aaee0b5368d8d0361832a0eba92893b45db";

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
