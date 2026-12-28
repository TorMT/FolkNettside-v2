import {extension,escapeHTML} from "../utils.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
export const formatGuidance=ext=>{
 const e=String(ext).toLowerCase();
 if(["step","stp","iges","igs","sat","x_t","x_b","sldprt","sldasm","ipt","iam","catpart","catproduct","fbm","blend","skp","dwg","dxf"].includes(e))
   return "CAD-filer må eksporteres fra CAD-programmet før de kan vises i 3D. Eksporter til STL eller 3MF, og kontroller geometrien før du bruker den i Hydro.";
 if(["doc","xls","ppt","odt","ods","odp","pages","numbers","key"].includes(e))
   return "Dette dokumentformatet kan ikke vises her. Eksporter til PDF, DOCX, XLSX eller PPTX. Makroer kjøres ikke.";
 if(["heic","heif"].includes(e))
   return "Ikke alle nettlesere kan vise HEIC/HEIF. Eksporter bildet som JPEG eller PNG.";
 return "Filen må konverteres før den kan vises i nettleseren.";
};
export async function render(container,resource){
 const ext=extension(resource.path||resource.url||resource.name||""),path=resource.url||resource.path;
 container.innerHTML=`<section class="viewer-conversion-required state">
   <strong>${escapeHTML(ext.toUpperCase()||"Fil")} · må konverteres</strong>
   <p>${escapeHTML(formatGuidance(ext))}</p>
   ${path?`<a class="btn" href="${escapeHTML(path)}" download>Last ned originalfilen</a>`:""}
 </section>`;
 return {info:`${ext.toUpperCase()} · må konverteres`};
}
