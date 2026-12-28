import {parseCADBuffer} from "../../model/parsers/cad-runtime.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {renderModelWorkbench} from "../model-workbench.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {extension} from "../utils.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
export async function render(container,resource){
 const source=resource.path||resource.url;
 const kind=extension(source||resource.name);
 const label=resource.label||resource.name||"CAD model";
 container.innerHTML='<div class="viewer-loading">Laster CAD-leseren for STEP, IGES og BREP …</div>';
 const resp=await fetch(source);
 if(!resp.ok)throw Error("Kunne ikke hente CAD-filen (HTTP "+resp.status+").");
 const declared=Number(resp.headers.get("content-length"));
 if(Number.isFinite(declared)&&declared>25*1024*1024)
   throw Error("CAD-filen er større enn 25 MB og kan ikke vises her.");
 const bytes=await resp.arrayBuffer();
 const model=await parseCADBuffer(bytes,label,{format:kind});
 const viewer=await renderModelWorkbench(container,model);
 return {...viewer,info:kind.toUpperCase()+" · forenklet til mesh · "+model.source.triangles+
   " trekanter · deler: "+model.components.filter(c=>c.geometry).length+" (ikke eksakt geometri)"};
}
