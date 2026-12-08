import {fetchText} from "../utils.js?v=6c5581c76d3abeec08e47fda73a72785edb4f527";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=6c5581c76d3abeec08e47fda73a72785edb4f527";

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
