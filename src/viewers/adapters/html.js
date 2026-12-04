import {fetchText} from "../utils.js?v=39a0014f5f1532dfaab18f2a6d1adb60892d1d4e";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=39a0014f5f1532dfaab18f2a6d1adb60892d1d4e";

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
