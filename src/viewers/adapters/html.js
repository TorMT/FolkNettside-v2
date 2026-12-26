import {fetchText} from "../utils.js?v=61db6b4e44080475c81d111fb53f283497f3edf9";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=61db6b4e44080475c81d111fb53f283497f3edf9";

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
