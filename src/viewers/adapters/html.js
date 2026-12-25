import {fetchText} from "../utils.js?v=a26719cdc7ff37aa14b345a774b85811013b189e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=a26719cdc7ff37aa14b345a774b85811013b189e";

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
