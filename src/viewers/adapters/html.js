import {fetchText} from "../utils.js?v=44845c488c66c92812d605f91a08ed24782c46cd";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=44845c488c66c92812d605f91a08ed24782c46cd";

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
