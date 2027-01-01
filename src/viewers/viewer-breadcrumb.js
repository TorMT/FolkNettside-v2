import {readableSection} from "../courses/ntnu-catalog.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {escapeHTML} from "./utils.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

/** Links are derived exclusively from an already loaded/validated course. */
export function viewerBreadcrumbHTML(resource={}){
  const semester=Number(resource.semester);
  const code=String(resource.courseCode||"");
  const valid=Number.isInteger(semester)&&semester>=1&&semester<=20&&
    Boolean(code)&&code.length<=210&&!/[\\/%?#\u0000-\u001f]/.test(code);
  const section=readableSection(resource.section||"");
  const index=Number(resource.sectionIndex);
  const base=valid?`#/courses/${semester}/${encodeURIComponent(code)}`:null;
  const link=(href,label)=>`<a href="${escapeHTML(href)}">${escapeHTML(label)}</a>`;
  const items=[link("#/courses","Studier")];
  if(valid){
    items.push(link(`#/courses/${semester}`,`Semester ${semester}`));
    items.push(link(base,resource.courseTitle||code));
    if(section){
      if(Number.isInteger(index)&&index>=0&&index<=999)
        items.push(link(base+`/section/${index}`,section));
      else items.push(`<span>${escapeHTML(section)}</span>`);
    }
  }
  return `<nav class="viewer-breadcrumb" aria-label="Brødsmulesti">${items.join('<span aria-hidden="true"> / </span>')}</nav>`;
}
