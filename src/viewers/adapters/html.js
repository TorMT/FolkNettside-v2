import {fetchText} from "../utils.js?v=d3af02e2b9d726a189cae02a7cf8ecfae0f1c200";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d3af02e2b9d726a189cae02a7cf8ecfae0f1c200";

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
