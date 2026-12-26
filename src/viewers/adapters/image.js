import {escapeHTML,previewContentURL} from "../utils.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a";
export async function render(container,resource){
  const path=previewContentURL(resource);
  if(!path)throw new Error("Image file has no source URL");
  container.innerHTML=`<div class="media-viewer image-viewer">
    <div class="media-viewer-actions">
      <button type="button" data-image-fit aria-pressed="true">Tilpass vinduet</button>
      <button type="button" data-image-native>100%</button>
      <button type="button" data-image-rotate>Roter 90°</button>
      <a href="${escapeHTML(path)}" download>Lagre bildet</a>
    </div>
    <div class="image-viewer-stage"><img alt="${escapeHTML(resource.label||resource.name||"Image")}" src="${escapeHTML(path)}"></div>
    <p class="media-viewer-note" role="status"></p>
  </div>`;
  const image=container.querySelector("img"),status=container.querySelector(".media-viewer-note");
  const fit=container.querySelector("[data-image-fit]");
  let rotation=0;
  image.addEventListener("load",()=>{
    status.textContent=`${image.naturalWidth} × ${image.naturalHeight} px`;
  });
  image.addEventListener("error",()=>{status.textContent="Nettleseren kan ikke vise bildet. Bruk «Åpne originalen» eller «Lagre bildet»."});
  fit.addEventListener("click",()=>{
    image.classList.remove("is-native");fit.setAttribute("aria-pressed","true");
  });
  container.querySelector("[data-image-native]").addEventListener("click",()=>{
    image.classList.add("is-native");fit.setAttribute("aria-pressed","false");
  });
  container.querySelector("[data-image-rotate]").addEventListener("click",()=>{
    rotation=(rotation+90)%360;image.style.transform=`rotate(${rotation}deg)`;
  });
  return {info:"Bilde",actions:{
    fit(){image.classList.remove("is-native")},
    resetZoom(){image.classList.remove("is-native");image.style.transform="";rotation=0}
  }};
}
