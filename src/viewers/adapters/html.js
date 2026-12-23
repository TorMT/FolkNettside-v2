import {fetchText} from "../utils.js?v=55b60ea9ec4e5e8ebb83f965270599959c1cf0b8";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=55b60ea9ec4e5e8ebb83f965270599959c1cf0b8";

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
