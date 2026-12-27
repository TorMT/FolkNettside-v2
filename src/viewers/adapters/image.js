import {escapeHTML,previewContentURL} from "../utils.js?v=ed786ffa081f3c1369bf3d4a7793d32e4309e57e";
export async function render(container,resource){
  const path=previewContentURL(resource);
  if(!path)throw new Error("Bildet mangler adresse.");
  container.innerHTML=`<div class="media-viewer image-viewer">
    <div class="media-viewer-actions">
      <button type="button" data-image-fit aria-pressed="true">Tilpass vinduet</button>
      <button type="button" data-image-native>100%</button>
      <button type="button" data-image-rotate>Roter 90°</button>
      <a href="${escapeHTML(path)}" download>Lagre bildet</a>
    </div>
    <div class="image-viewer-stage"><img alt="${escapeHTML(resource.label||resource.name||"Bilde")}" src="${escapeHTML(path)}"></div>
    <p class="media-viewer-note" role="status"></p>
  </div>`;
  const image=container.querySelector("img"),status=container.querySelector(".media-viewer-note");
  const fit=container.querySelector("[data-image-fit]");
  let rotation=0;
  image.addEventListener("load",()=>{
    status.textContent=`${image.naturalWidth} × ${image.naturalHeight} px`;
  });
  image.addEventListener("error",()=>{status.textContent="Nettleseren kan ikke vise bildet. Bruk «Åpne originalen» eller «Lagre bildet»."});
  // A picture turned sideways must be shrunk, or it sticks out of the frame.
  const turn=()=>{
    const stage=image.parentElement,sideways=rotation%180!==0;
    const scale=sideways&&!image.classList.contains("is-native")&&image.clientWidth?
      Math.min(1,stage.clientHeight/image.clientWidth,stage.clientWidth/image.clientHeight):1;
    image.style.transform=rotation?`rotate(${rotation}deg)`+(scale<1?` scale(${scale})`:""):"";
  };
  fit.addEventListener("click",()=>{
    image.classList.remove("is-native");fit.setAttribute("aria-pressed","true");turn();
  });
  container.querySelector("[data-image-native]").addEventListener("click",()=>{
    image.classList.add("is-native");fit.setAttribute("aria-pressed","false");turn();
  });
  container.querySelector("[data-image-rotate]").addEventListener("click",()=>{
    rotation=(rotation+90)%360;turn();
  });
  return {info:"Bilde",actions:{
    fit(){image.classList.remove("is-native");turn()},
    resetZoom(){image.classList.remove("is-native");image.style.transform="";rotation=0}
  }};
}
