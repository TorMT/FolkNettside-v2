import {fetchText} from "../utils.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=1a73e904d26d864eac57cc3a4d9d838027633a23";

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
