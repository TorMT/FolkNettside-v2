import {fetchText} from "../utils.js?v=8098a318c7b4ec3e044e633db9a5f9f2c616fef1";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=8098a318c7b4ec3e044e633db9a5f9f2c616fef1";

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
