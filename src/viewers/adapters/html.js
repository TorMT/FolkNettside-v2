import {fetchText} from "../utils.js?v=610ecc09c28a93ec9e43b1733959c0bf413e91c8";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=610ecc09c28a93ec9e43b1733959c0bf413e91c8";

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
