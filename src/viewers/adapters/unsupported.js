import {escapeHTML,extension} from "../utils.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
export async function render(container,resource){
  const ext=extension(resource.path||resource.url||resource.name||"");
  const path=resource.url||resource.path;
  container.innerHTML=`<section class="viewer-conversion-required state">
    <strong>${escapeHTML(ext?ext.toUpperCase():"Ukjent filtype")}</strong>
    <p>Denne filtypen kan ikke forhåndsvises i nettleseren.</p>
    ${path?`<a class="btn" href="${escapeHTML(path)}" download>Last ned originalfilen</a>`:""}
    <p class="muted">Åpne filen i et program som støtter formatet.</p>
  </section>`;
  return {info:`Ingen forhåndsvisning · ${ext||"ukjent type"}`};
}
