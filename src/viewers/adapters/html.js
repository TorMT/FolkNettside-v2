import {fetchText} from "../utils.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=27cc5c567c0c6d924c6c762296e84d37e34f403b";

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
