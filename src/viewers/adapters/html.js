import {fetchText} from "../utils.js?v=aa3f59a0c92fa5b6dd1a378ddf4f407bb08bd3cf";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=aa3f59a0c92fa5b6dd1a378ddf4f407bb08bd3cf";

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
