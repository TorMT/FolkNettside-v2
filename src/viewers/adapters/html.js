import {fetchText} from "../utils.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=591c295688a8f6ffa7c2ab6b50c2cf52531dcadb";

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
