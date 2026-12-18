import {fetchText} from "../utils.js?v=9c0fe17cf3faef4519a4b5154b89bd6cfcd8d5b7";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=9c0fe17cf3faef4519a4b5154b89bd6cfcd8d5b7";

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
