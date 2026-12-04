import {fetchText} from "../utils.js?v=742fe5f1a7cf6f09fd1dfc544f14f8c61b76fb1d";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=742fe5f1a7cf6f09fd1dfc544f14f8c61b76fb1d";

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
