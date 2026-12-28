import {escapeHTML,previewContentURL} from "../utils.js?v=26aac752a8980b550002c8b2546956192624adba";
export async function render(container,resource){
  const path=previewContentURL(resource);
  if(!path)throw new Error("Lydfilen mangler adresse.");
  container.innerHTML=`<section class="media-viewer audio-viewer">
    <strong>${escapeHTML(resource.label||resource.name||"Lyd")}</strong>
    <audio controls preload="metadata" src="${escapeHTML(path)}"></audio>
    <p class="media-viewer-note" role="status">Nettlesere støtter ulike lydformater.</p>
    <a class="btn" href="${escapeHTML(path)}" download>Lagre lydfilen</a>
  </section>`;
  const audio=container.querySelector("audio");
  audio.addEventListener("error",()=>container.querySelector(".media-viewer-note").textContent=
    "Nettleseren kan ikke spille dette lydformatet. Last ned originalfilen.");
  return {info:"Lyd",
    cleanup(){audio.pause();audio.removeAttribute("src");audio.load()}};
}
