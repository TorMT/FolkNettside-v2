import {fetchText} from "../utils.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=0aa33ca1115eb8a868630745187e73baf9b93a4c";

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
