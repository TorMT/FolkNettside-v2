import {escapeHTML,previewContentURL} from "../utils.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
export async function render(container,resource){
  const path=previewContentURL(resource);
  if(!path)throw new Error("Audio file has no source URL");
  container.innerHTML=`<section class="media-viewer audio-viewer">
    <strong>${escapeHTML(resource.label||resource.name||"Audio")}</strong>
    <audio controls preload="metadata" src="${escapeHTML(path)}"></audio>
    <p class="media-viewer-note" role="status">Nettlesere støtter ulike lydformater.</p>
    <a href="${escapeHTML(path)}" download>Lagre lydfilen</a>
  </section>`;
  const audio=container.querySelector("audio");
  audio.addEventListener("error",()=>container.querySelector(".media-viewer-note").textContent=
    "Nettleseren kan ikke spille dette lydformatet. Last ned originalfilen.");
  return {info:"Lyd",
    cleanup(){audio.pause();audio.removeAttribute("src");audio.load()}};
}
