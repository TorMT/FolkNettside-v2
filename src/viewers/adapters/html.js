import {fetchText} from "../utils.js?v=aa50d2f63b98e47dac34e470e525d3038aae589e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=aa50d2f63b98e47dac34e470e525d3038aae589e";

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
