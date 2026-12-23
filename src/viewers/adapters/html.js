import {fetchText} from "../utils.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=c6496bd0c69c7da586d6ead90b710f38013bc1d5";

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
