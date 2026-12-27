import {escapeHTML,extension} from "../utils.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75";
export async function render(container,resource){
  const ext=extension(resource.path||resource.url||resource.name||"");
  const path=resource.url||resource.path;
  container.innerHTML=`<section class="viewer-conversion-required">
    <h2>${escapeHTML(ext?ext.toUpperCase():"Ukjent filtype")}</h2>
    <p>Denne filtypen kan ikke forhåndsvises i nettleseren.</p>
    ${path?`<a class="btn" href="${escapeHTML(path)}" download>Last ned originalfilen</a>`:""}
    <p class="muted">Åpne filen i et program som støtter formatet.</p>
  </section>`;
  return {info:`Ingen forhåndsvisning · ${ext||"ukjent type"}`};
}
