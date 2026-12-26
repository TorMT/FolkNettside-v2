import {fetchText} from "../utils.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";

export async function render(container,resource){
  const source=await fetchText(publicCodePreviewURL(resource));
  const frame=document.createElement("iframe");
  frame.className="html-preview";
  frame.sandbox="allow-scripts";
  frame.referrerPolicy="no-referrer";
  frame.srcdoc=source;
  frame.title=resource.label || resource.name;
  container.replaceChildren(frame);
  return {info:"HTML i isolert visning"};
}
