import {fetchText} from "../utils.js?v=6be5bd5b22d4d535a3cc1e168579ae5d112dfe3d";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=6be5bd5b22d4d535a3cc1e168579ae5d112dfe3d";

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
