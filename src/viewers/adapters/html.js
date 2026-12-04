import {fetchText} from "../utils.js?v=1c71485918b3cda06a6d9b067fed9f30fb6664e7";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=1c71485918b3cda06a6d9b067fed9f30fb6664e7";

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
