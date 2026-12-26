import {fetchText} from "../utils.js?v=53616971b1960c1e6ff7679e38e54f69140e939a";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=53616971b1960c1e6ff7679e38e54f69140e939a";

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
