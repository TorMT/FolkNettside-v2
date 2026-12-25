import {fetchText} from "../utils.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d78ae6f1c6cd4f46e5d75e23e7ef49b6d94e4245";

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
