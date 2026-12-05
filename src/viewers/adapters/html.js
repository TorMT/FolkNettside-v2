import {fetchText} from "../utils.js?v=0ddde3685ffa255ca9cd30ceddabbf0b6012306f";
import {publicCodePreviewURL} from "../ntnu-public-code.js?v=0ddde3685ffa255ca9cd30ceddabbf0b6012306f";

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
