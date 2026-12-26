import {fetchText} from "../utils.js?v=8668fe6b5b1ca62165e2bdead556f5e6cb34cf97";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=8668fe6b5b1ca62165e2bdead556f5e6cb34cf97";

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
