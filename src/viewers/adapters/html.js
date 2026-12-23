import {fetchText} from "../utils.js?v=6268acf7d12725127e83959d8544eef8785e4efc";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=6268acf7d12725127e83959d8544eef8785e4efc";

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
